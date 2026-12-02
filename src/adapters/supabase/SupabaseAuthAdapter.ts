import type { AuthSession } from '@supabase/supabase-js';
import type { AuthGateway } from '../../domain/ports/out/AuthGateway';
import type { Session } from '../../domain/model/Session';
import type { UserRole, UserStatus } from '../../domain/constants/user';
import { USER_ROLES, USER_STATUSES } from '../../domain/constants/user';
import { ApiError } from '../../domain/exceptions/errors';
import { supabase } from './SupabaseClient';

interface ProfileRow {
  id: string;
  role: UserRole;
  status: UserStatus;
}

interface SupabaseError {
  message?: string;
  code?: string;
  status?: number;
}

const STATUS_MESSAGES: Record<UserStatus, string> = {
  ACTIVE: '',
  PENDING: 'Tu cuenta está pendiente de activación. Un administrador debe activarla.',
  INACTIVE: 'Tu cuenta está inactiva. Contacta a un administrador.',
  BLOCKED: 'Tu cuenta está bloqueada. Contacta a un administrador.',
};

const translateError = (error: SupabaseError): ApiError => {
  const message = error.message ?? '';
  const status = error.status ?? 0;
  if (/invalid login credentials/i.test(message)) return new ApiError('Correo o contraseña incorrectos.', 401);
  if (/email not confirmed/i.test(message)) {
    return new ApiError('Debes confirmar tu correo antes de iniciar sesión.', 403);
  }
  if (/user already registered|already been registered/i.test(message)) {
    return new ApiError('Ya existe una cuenta con ese correo.', 409);
  }
  if (/password should be at least/i.test(message)) {
    return new ApiError('La contraseña no cumple la longitud mínima.', 400);
  }
  if (/token has expired|invalid.*token|otp/i.test(message)) {
    return new ApiError('El código no es válido o ya venció.', 400);
  }
  if (status === 429 || /rate limit/i.test(message)) {
    return new ApiError('Se enviaron demasiados correos. Espera unos minutos.', 429);
  }
  if (status === 0 || /failed to fetch|network|fetch/i.test(message)) {
    return new ApiError('No se pudo conectar con Supabase. Revisa tu conexión.', 0);
  }
  return new ApiError(message || 'No se pudo completar la operación con Supabase.', status || 500);
};

const loadProfile = async (id: string): Promise<ProfileRow> => {
  const { data, error } = await supabase.from('usuarios').select('id, role, status').eq('id', id).single();
  if (error) throw translateError(error);
  const row = data as ProfileRow;
  if (!USER_ROLES.includes(row.role) || !USER_STATUSES.includes(row.status)) {
    throw new ApiError('Tu perfil tiene datos inválidos. Contacta a un administrador.', 500);
  }
  return row;
};

const toSession = (session: AuthSession, profile: ProfileRow): Session => ({
  token: session.access_token,
  expiresAt: (session.expires_at ?? Math.floor(Date.now() / 1000) + (session.expires_in ?? 3600)) * 1000,
  userId: session.user.id,
  role: profile.role,
  status: profile.status,
});

export class SupabaseAuthAdapter implements AuthGateway {
  async signIn(email: string, password: string): Promise<Session> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw translateError(error);
    if (!data.session) throw new ApiError('No se pudo iniciar la sesión.', 500);
    const profile = await loadProfile(data.session.user.id);
    if (profile.status !== 'ACTIVE') {
      await supabase.auth.signOut();
      throw new ApiError(STATUS_MESSAGES[profile.status], 403);
    }
    return toSession(data.session, profile);
  }

  async signUp(name: string, email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
    // Con la confirmación de correo desactivada Supabase abre sesión; la cuenta sigue PENDING.
    await supabase.auth.signOut();
    if (error) throw translateError(error);
  }

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  }

  async restoreSession(): Promise<Session | null> {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw translateError(error);
    if (!data.session) return null;
    try {
      const profile = await loadProfile(data.session.user.id);
      if (profile.status !== 'ACTIVE') {
        await supabase.auth.signOut();
        return null;
      }
      return toSession(data.session, profile);
    } catch {
      // Sin conexión o perfil incompleto: se conserva la sesión guardada para el próximo inicio.
      return null;
    }
  }

  async requestPasswordReset(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw translateError(error);
  }

  async verifyRecoveryCode(email: string, code: string): Promise<void> {
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'recovery' });
    if (error) throw translateError(error);
  }

  async updatePassword(newPassword: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw translateError(error);
  }

  // Avisa cuando Supabase cierra la sesión (por ejemplo, al vencer el token).
  onSessionCleared(handler: () => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) handler();
    });
    return () => data.subscription.unsubscribe();
  }
}
