import type { UserRole, UserStatus } from '../../../domain/constants/user';
export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: string;
}
export interface UserStatusReportRow { status: UserStatus; total: number }
export interface UserStatusReport { rows: UserStatusReportRow[]; total: number }
export interface UserDateReport { rows: UserResponse[]; total: number }
export interface SessionResponse { userId: string; role: UserRole; expiresAt: number }
