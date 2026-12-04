import { describe, expect, it } from 'vitest';
import { NewUser, User } from '../../domain/model/User';
import type { Session } from '../../domain/model/Session';
import type { UserFilter, UserGateway } from '../../domain/ports/out/UserGateway';
import type { AuthGateway } from '../../domain/ports/out/AuthGateway';
import { ApiError, DomainError } from '../../domain/exceptions/errors';
import { UserApplicationService } from './UserApplicationService';

const session = (role: Session['role'] = 'MEMBER'): Session => ({
  token: 'token-de-prueba',
  expiresAt: Date.now() + 3_600_000,
  userId: 'usuario-1',
  role,
  status: 'ACTIVE',
});

class FakeAuth implements AuthGateway {
  signInCalls = 0;
  signUpCalls = 0;
  signUpArgs?: [string, string, string];
  verified?: { email: string; code: string };
  updatedPassword?: string;

  constructor(private readonly onSignIn: () => Promise<Session> = async () => session()) {}

  async signIn(): Promise<Session> {
    this.signInCalls++;
    return this.onSignIn();
  }

  async signUp(name: string, email: string, password: string): Promise<void> {
    this.signUpCalls++;
    this.signUpArgs = [name, email, password];
  }

  async signOut(): Promise<void> {}
  async restoreSession(): Promise<Session | null> { return null; }
  async requestPasswordReset(): Promise<void> {}

  async verifyRecoveryCode(email: string, code: string): Promise<void> {
    this.verified = { email, code };
  }

  async updatePassword(password: string): Promise<void> {
    this.updatedPassword = password;
  }
}

class FakeUserGateway implements UserGateway {
  lastFilter?: UserFilter;

  constructor(private readonly users: User[] = []) {}

  async list(filter: UserFilter = {}): Promise<User[]> {
    this.lastFilter = filter;
    return this.users;
  }

  async get(id: string): Promise<User> {
    const found = this.users.find(user => user.id.value === id);
    if (!found) throw new DomainError('No existe el usuario.');
    return found;
  }

  async create(user: NewUser): Promise<User> {
    return new User('nuevo', user.name.value, user.email.value, user.role, user.status);
  }

  async update(user: User): Promise<User> { return user; }
  async delete(): Promise<void> {}
}

const build = (users: User[] = [], auth: AuthGateway = new FakeAuth()) => {
  const gateway = new FakeUserGateway(users);
  return { service: new UserApplicationService(gateway, auth), auth, gateway };
};

describe('autenticación', () => {
  it('inicia sesión con credenciales válidas y guarda la sesión', async () => {
    const { service } = build();
    const result = await service.login({ email: '  ANA@Correo.com ', password: '12345678' });
    expect(result.role).toBe('MEMBER');
    expect(service.currentSession()?.userId).toBe('usuario-1');
  });

  it('rechaza una contraseña vacía sin llamar al gateway', async () => {
    const auth = new FakeAuth();
    const service = new UserApplicationService(new FakeUserGateway(), auth);
    await expect(service.login({ email: 'ana@correo.com', password: '   ' }))
      .rejects.toBeInstanceOf(DomainError);
    expect(auth.signInCalls).toBe(0);
  });

  it('rechaza un correo inválido', async () => {
    const { service } = build();
    await expect(service.login({ email: 'ana-correo.com', password: '12345678' }))
      .rejects.toBeInstanceOf(DomainError);
  });

  it('rechaza a un usuario que no está activo', async () => {
    const auth = new FakeAuth(async () => {
      throw new ApiError('Tu cuenta está pendiente de activación. Un administrador debe activarla.', 403);
    });
    const service = new UserApplicationService(new FakeUserGateway(), auth);
    await expect(service.login({ email: 'ana@correo.com', password: '12345678' }))
      .rejects.toThrow('Tu cuenta está pendiente de activación.');
    expect(service.currentSession()).toBeNull();
  });

  it('borra la sesión actual', async () => {
    const { service } = build();
    await service.login({ email: 'ana@correo.com', password: '12345678' });
    service.clearSession();
    expect(service.currentSession()).toBeNull();
  });
});

describe('registro y recuperación', () => {
  it('rechaza un registro con nombre corto', async () => {
    const auth = new FakeAuth();
    const service = new UserApplicationService(new FakeUserGateway(), auth);
    await expect(service.register({ name: 'Al', email: 'ana@correo.com', password: '12345678' }))
      .rejects.toBeInstanceOf(DomainError);
    expect(auth.signUpCalls).toBe(0);
  });

  it('rechaza un registro con correo inválido', async () => {
    const { service } = build();
    await expect(service.register({ name: 'Ana', email: 'ana@correo', password: '12345678' }))
      .rejects.toBeInstanceOf(DomainError);
  });

  it('rechaza un registro con contraseña corta', async () => {
    const { service } = build();
    await expect(service.register({ name: 'Ana', email: 'ana@correo.com', password: '1234567' }))
      .rejects.toBeInstanceOf(DomainError);
  });

  it('registra con los datos normalizados', async () => {
    const auth = new FakeAuth();
    const service = new UserApplicationService(new FakeUserGateway(), auth);
    await service.register({ name: '  Ana  ', email: ' ANA@Correo.com ', password: '12345678' });
    expect(auth.signUpArgs).toEqual(['Ana', 'ana@correo.com', '12345678']);
  });

  it('exige el código de recuperación', async () => {
    const auth = new FakeAuth();
    const service = new UserApplicationService(new FakeUserGateway(), auth);
    await expect(service.confirmReset({
      email: 'ana@correo.com', code: '   ', newPassword: '12345678',
    })).rejects.toBeInstanceOf(DomainError);
    expect(auth.verified).toBeUndefined();
  });

  it('verifica el código y actualiza la contraseña', async () => {
    const auth = new FakeAuth();
    const service = new UserApplicationService(new FakeUserGateway(), auth);
    await service.confirmReset({ email: 'ana@correo.com', code: ' 123456 ', newPassword: 'abcdefgh' });
    expect(auth.verified).toEqual({ email: 'ana@correo.com', code: '123456' });
    expect(auth.updatedPassword).toBe('abcdefgh');
  });

  it('valida el correo al solicitar el recordatorio', async () => {
    const { service } = build();
    await expect(service.requestReset({ email: 'sin-arroba' })).rejects.toBeInstanceOf(DomainError);
  });
});

describe('consulta de usuarios', () => {
  const ana = new User('usuario-1', 'Ana', 'ana@correo.com', 'MEMBER', 'ACTIVE');

  it('confía en el filtro del gateway y no vuelve a filtrar en memoria', async () => {
    const gateway = new FakeUserGateway([ana]);
    const service = new UserApplicationService(gateway, new FakeAuth());
    const users = await service.list({ search: 'zzz', status: 'ACTIVE' });
    expect(users.map(user => user.name)).toEqual(['Ana']);
    expect(gateway.lastFilter).toEqual({ search: 'zzz', status: 'ACTIVE', createdFrom: undefined, createdTo: undefined });
  });
});
