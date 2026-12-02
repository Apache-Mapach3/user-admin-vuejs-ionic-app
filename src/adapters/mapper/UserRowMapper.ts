import { User } from '../../domain/model/User';
import type { UserRow } from '../dto/user-rows';

export const fromUserRow = (row: UserRow) =>
  new User(row.id, row.name, row.email, row.role, row.status, row.created_at);

export const toUserUpdate = (user: User) => ({
  name: user.name.value,
  role: user.role,
  status: user.status,
});
