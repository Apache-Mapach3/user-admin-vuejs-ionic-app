import type { UserUseCases } from '../ports/in/use-cases';
import type { UserGateway, UserFilter } from '../../domain/ports/out/UserGateway';
import type { AuthGateway } from '../../domain/ports/out/AuthGateway';
import type { Session } from '../../domain/model/Session';
import type {
  LoginCommand,
  CreateUserCommand,
  UpdateUserCommand,
  DeleteUserCommand,
  RegisterCommand,
  RequestPasswordResetCommand,
  ConfirmPasswordResetCommand,
} from '../dto/commands/user-commands';
import type { GetUserQuery, ListUsersQuery, UserDateReportQuery, UserStatusReportQuery } from '../dto/queries/user-queries';
import type { UserStatusReport, UserDateReport, SessionResponse } from '../dto/responses/user-responses';
import { User } from '../../domain/model/User';
import { UserEmail, UserId, UserName, UserPassword } from '../../domain/valueobjects/user-values';
import { USER_STATUSES } from '../../domain/constants/user';
import { DomainError } from '../../domain/exceptions/errors';
import { toUserResponse } from '../mapper/UserMapper';

const parseDate = (value: string | undefined, message: string) => {
  if (!value) return undefined;
  const time = Date.parse(value);
  if (Number.isNaN(time)) throw new DomainError(message);
  return time;
};

const toSessionResponse = (session: Session): SessionResponse => ({
  userId: session.userId,
  role: session.role,
  expiresAt: session.expiresAt,
});

export class UserApplicationService implements UserUseCases {
  private session: Session | null = null;

  constructor(private readonly gateway: UserGateway, private readonly auth: AuthGateway) {}

  async login(command: LoginCommand) {
    const email = new UserEmail(command.email).value;
    if (!command.password.trim()) throw new DomainError('Ingresa tu contraseña.');
    const session = await this.auth.signIn(email, command.password);
    this.session = session;
    return toSessionResponse(session);
  }

  currentSession() {
    return this.session ? toSessionResponse(this.session) : null;
  }

  async restoreSession() {
    const session = await this.auth.restoreSession();
    this.session = session;
    return session ? toSessionResponse(session) : null;
  }

  clearSession() { this.session = null; }

  logout() {
    this.session = null;
    void this.auth.signOut().catch(() => undefined);
  }

  async create(c: CreateUserCommand) {
    // La función de borde valida al llamador y decide si aplica el rol y el estado;
    // para un revisor siempre quedan MEMBER / PENDING.
    const user = new User(crypto.randomUUID(), c.name, c.email, c.role, c.status ?? 'PENDING');
    return toUserResponse(await this.gateway.create(user, new UserPassword(c.password).value));
  }

  async list(query: ListUsersQuery = {}) {
    const filter: UserFilter = {
      search: query.search?.trim() || undefined,
      status: query.status,
      createdFrom: query.createdFrom,
      createdTo: query.createdTo,
    };
    const users = (await this.gateway.list(filter)).map(toUserResponse);
    const search = query.search?.trim().toLowerCase();
    return users.filter(user =>
      (!search || `${user.name} ${user.email} ${user.id}`.toLowerCase().includes(search))
      && (!query.status || user.status === query.status));
  }

  async get(q: GetUserQuery) { return toUserResponse(await this.gateway.get(new UserId(q.id).value)); }

  async update(c: UpdateUserCommand) {
    const user = new User(c.id, c.name, c.email, c.role, c.status);
    return toUserResponse(await this.gateway.update(user));
  }

  delete(c: DeleteUserCommand) { return this.gateway.delete(new UserId(c.id).value); }

  async register(c: RegisterCommand) {
    const name = new UserName(c.name).value;
    const email = new UserEmail(c.email).value;
    const password = new UserPassword(c.password).value;
    await this.auth.signUp(name, email, password);
  }

  async requestReset(c: RequestPasswordResetCommand) {
    await this.auth.requestPasswordReset(new UserEmail(c.email).value);
  }

  async confirmReset(c: ConfirmPasswordResetCommand) {
    const email = new UserEmail(c.email).value;
    const code = c.code.trim();
    if (!code) throw new DomainError('Ingresa el código de recuperación.');
    const password = new UserPassword(c.newPassword).value;
    await this.auth.verifyRecoveryCode(email, code);
    await this.auth.updatePassword(password);
  }

  async reportUsersByStatus(query: UserStatusReportQuery = {}): Promise<UserStatusReport> {
    if (query.status && !USER_STATUSES.includes(query.status)) {
      throw new DomainError('El estado seleccionado no es válido.');
    }
    const users = (await this.gateway.list({ status: query.status })).map(toUserResponse);
    return { rows: users, total: users.length };
  }

  async reportUsersByDate(query: UserDateReportQuery = {}): Promise<UserDateReport> {
    const from = parseDate(query.createdFrom, 'La fecha inicial no es válida.');
    const to = parseDate(query.createdTo, 'La fecha final no es válida.');
    if (from !== undefined && to !== undefined && from > to) {
      throw new DomainError('La fecha inicial no puede ser posterior a la final.');
    }
    const users = (await this.gateway.list({ createdFrom: query.createdFrom, createdTo: query.createdTo }))
      .map(toUserResponse);
    const rows = users.filter(user => {
      if (!user.createdAt) return from === undefined && to === undefined;
      const time = Date.parse(user.createdAt);
      return (from === undefined || time >= from) && (to === undefined || time <= to);
    });
    return { rows, total: rows.length };
  }
}
