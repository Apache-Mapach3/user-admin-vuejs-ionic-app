import type { UserGateway, UserFilter } from '../../domain/ports/out/UserGateway';
import type { AuthGateway } from '../../domain/ports/out/AuthGateway';
import type { User } from '../../domain/model/User';
import type { Session } from '../../domain/model/Session';
import { USER_ROLES, USER_STATUSES } from '../../domain/constants/user';
import { ApiError } from '../../domain/exceptions/errors';
import type { ApiUserResponse, LoginResponse } from '../dto/responses/user-responses';
import { fromApiUser, toCreateRequest, toUpdateRequest } from '../mapper/UserApiMapper';
import { HttpClient } from './HttpClient';

export class UserHttpAdapter implements UserGateway, AuthGateway {
  constructor(private readonly http: HttpClient) {}

  async signIn(email: string, password: string): Promise<Session> {
    const result = await this.http.request<LoginResponse>('/auth/login', 'POST', { email, password }, false);
    try {
      const part = result.accessToken.split('.')[1]!;
      const claims = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
      if (typeof claims.sub !== 'string' || !USER_ROLES.includes(claims.role) || !Number.isFinite(claims.exp) || claims.exp * 1000 <= Date.now() || result.tokenType !== 'Bearer') throw new Error();
      // Los datos del token son informativos; la autorización real la valida la API.
      // La API actual no envía el estado en el token, así que se asume una cuenta activa.
      const status = USER_STATUSES.includes(claims.status) ? claims.status : 'ACTIVE';
      return { token: result.accessToken, expiresAt: claims.exp * 1000, userId: claims.sub, role: claims.role, status };
    } catch { throw new ApiError('La API devolvió un token de sesión inválido.', 502); }
  }

  async signUp(): Promise<void> {
    throw new ApiError('El registro estará disponible próximamente.', 501);
  }

  async signOut(): Promise<void> {
    // La API actual no mantiene una sesión en el servidor.
  }

  async restoreSession(): Promise<Session | null> {
    // La sesión local se restaura desde SessionStore; la API actual no la renueva.
    return null;
  }

  async requestPasswordReset(): Promise<void> {
    throw new ApiError('La recuperación de clave estará disponible próximamente.', 501);
  }

  async verifyRecoveryCode(): Promise<void> {
    throw new ApiError('La recuperación de clave estará disponible próximamente.', 501);
  }

  async updatePassword(): Promise<void> {
    throw new ApiError('La recuperación de clave estará disponible próximamente.', 501);
  }

  async list(filter: UserFilter = {}) {
    const params = new URLSearchParams();
    if (filter.search) params.set('search', filter.search);
    if (filter.status) params.set('status', filter.status);
    if (filter.createdFrom) params.set('createdFrom', filter.createdFrom);
    if (filter.createdTo) params.set('createdTo', filter.createdTo);
    const query = params.toString();
    return (await this.http.request<ApiUserResponse[]>(`/users${query ? `?${query}` : ''}`)).map(fromApiUser);
  }
  async get(id: string) { return fromApiUser(await this.http.request<ApiUserResponse>(`/users/${encodeURIComponent(id)}`)); }
  async create(u: User, password: string) { return fromApiUser(await this.http.request<ApiUserResponse>('/users', 'POST', toCreateRequest(u, password), false)); }
  async update(u: User, password?: string) { return fromApiUser(await this.http.request<ApiUserResponse>(`/users/${encodeURIComponent(u.id.value)}`, 'PUT', toUpdateRequest(u, password))); }
  delete(id: string) { return this.http.request<void>(`/users/${encodeURIComponent(id)}`, 'DELETE'); }
}
