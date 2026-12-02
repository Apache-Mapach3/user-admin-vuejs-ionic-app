import type { UserRole, UserStatus } from '../constants/user';
export interface Session { token: string; expiresAt: number; userId: string; role: UserRole; status: UserStatus }
