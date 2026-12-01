import type { UserUseCases } from '../ports/in/use-cases';
import type { UserGateway, UserFilter } from '../../domain/ports/out/UserGateway';
import type { AuthGateway } from '../../domain/ports/out/AuthGateway';
import type { SessionStore } from '../../domain/ports/out/SessionStore';
import type {
  LoginCommand,
  CreateUserCommand,
  UpdateUserCommand,
  DeleteUserCommand,
  RegisterCommand,
  RequestPasswordResetCommand,
  ConfirmPasswordResetCommand,
} from '../dto/commands/user-commands';
import type { GetUserQuery, ListUsersQuery, UserDateReportQuery } from '../dto/queries/user-queries';
import type { UserStatusReport, UserDateReport } from '../dto/responses/user-responses';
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

export class UserApplicationService implements UserUseCases {
  constructor(
    private readonly gateway: UserGateway,
    private readonly auth: AuthGateway,
    private readonly sessions: SessionStore,
  ) {}

  async login(command: LoginCommand) {
    const email = new UserEmail(command.email).value;
    if (!command.password.trim()) throw new DomainError('Ingresa tu contraseña.');
    const session = await this.auth.signIn(email, command.password);
    this.sessions.save(session);
    return { userId: session.userId, role: session.role, expiresAt: session.expiresAt };
  }

  currentSession() {
    const session = this.sessions.get();
    if (!session) return null;
    return { userId: session.userId, role: session.role, expiresAt: session.expiresAt };
  }

  logout() { this.sessions.clear(); }

  async create(c: CreateUserCommand) {
    const user = new User(c.id, c.name, c.email, c.role, 'PENDING');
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
    return toUserResponse(await this.gateway.update(user, c.password ? new UserPassword(c.password).value : undefined));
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

  async reportUsersByStatus(): Promise<UserStatusReport> {
    const users = (await this.gateway.list()).map(toUserResponse);
    const rows = USER_STATUSES.map(status => ({ status, total: users.filter(u => u.status === status).length }));
    return { rows, total: users.length };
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
