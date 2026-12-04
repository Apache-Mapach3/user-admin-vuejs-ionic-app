import type { UserStatus } from '../../constants/user';
import type { NewUser, User } from '../../model/User';

export interface UserFilter {
  search?: string;
  status?: UserStatus;
  createdFrom?: string;
  createdTo?: string;
}

export interface UserGateway {
  list(filter?: UserFilter): Promise<User[]>;
  get(id: string): Promise<User>;
  create(user: NewUser, password: string): Promise<User>;
  update(user: User, password?: string): Promise<User>;
  delete(id: string): Promise<void>;
}
