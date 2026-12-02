import type { UserRole, UserStatus } from '../../../domain/constants/user';
export interface LoginCommand { email: string; password: string }
export interface CreateUserCommand { name: string; email: string; password: string; role: UserRole; status?: UserStatus }
export interface UpdateUserCommand {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  password?: string;
}
export interface DeleteUserCommand { id: string }
export interface RegisterCommand { name: string; email: string; password: string }
export interface RequestPasswordResetCommand { email: string }
export interface ConfirmPasswordResetCommand { email: string; code: string; newPassword: string }
