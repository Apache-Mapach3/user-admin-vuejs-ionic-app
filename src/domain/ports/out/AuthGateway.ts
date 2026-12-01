import type { Session } from '../../model/Session';

export interface AuthGateway {
  signIn(email: string, password: string): Promise<Session>;
  signUp(name: string, email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  restoreSession(): Promise<Session | null>;
  requestPasswordReset(email: string): Promise<void>;
  verifyRecoveryCode(email: string, code: string): Promise<void>;
  updatePassword(newPassword: string): Promise<void>;
}
