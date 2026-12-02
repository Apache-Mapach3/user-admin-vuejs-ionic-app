import type { UserStatus } from '../../../domain/constants/user';

export interface GetUserQuery { id: string }
export interface ListUsersQuery {
  search?: string;
  status?: UserStatus;
  createdFrom?: string;
  createdTo?: string;
}
export interface UserDateReportQuery { createdFrom?: string; createdTo?: string }
export interface UserStatusReportQuery { status?: UserStatus }
