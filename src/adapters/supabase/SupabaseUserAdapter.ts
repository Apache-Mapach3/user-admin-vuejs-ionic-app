import type { UserGateway, UserFilter } from '../../domain/ports/out/UserGateway';
import type { User } from '../../domain/model/User';
import { ApiError } from '../../domain/exceptions/errors';
import type { UserRow } from '../dto/user-rows';
import { fromUserRow, toUserUpdate } from '../mapper/UserRowMapper';
import { supabase } from './SupabaseClient';
import { translateSupabaseError } from './errors';

const USER_COLUMNS = 'id, name, email, role, status, created_at';

export class SupabaseUserAdapter implements UserGateway {
  async list(filter: UserFilter = {}): Promise<User[]> {
    let query = supabase.from('usuarios').select(USER_COLUMNS).order('created_at', { ascending: false });
    const term = filter.search?.trim().replace(/[,()%]/g, '');
    if (term) query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%`);
    if (filter.status) query = query.eq('status', filter.status);
    if (filter.createdFrom) query = query.gte('created_at', filter.createdFrom);
    if (filter.createdTo) query = query.lte('created_at', filter.createdTo);
    const { data, error } = await query;
    if (error) throw translateSupabaseError(error);
    return (data as UserRow[]).map(fromUserRow);
  }

  async get(id: string): Promise<User> {
    const { data, error } = await supabase.from('usuarios').select(USER_COLUMNS).eq('id', id).single();
    if (error) throw translateSupabaseError(error);
    return fromUserRow(data as UserRow);
  }

  async create(): Promise<User> {
    throw new ApiError('La creación de usuarios estará disponible próximamente.', 501);
  }

  async update(user: User, password?: string): Promise<User> {
    if (password) {
      throw new ApiError('La contraseña de otro usuario solo puede cambiarse con la función administrativa.', 400);
    }
    const { data, error } = await supabase
      .from('usuarios')
      .update(toUserUpdate(user))
      .eq('id', user.id.value)
      .select(USER_COLUMNS)
      .single();
    if (error) throw translateSupabaseError(error);
    return fromUserRow(data as UserRow);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase.rpc('admin_eliminar_usuario', { uid: id });
    if (error) throw translateSupabaseError(error);
  }
}
