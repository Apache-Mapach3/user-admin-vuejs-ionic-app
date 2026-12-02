import type { UserRole, UserStatus } from '../../domain/constants/user';

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
}
