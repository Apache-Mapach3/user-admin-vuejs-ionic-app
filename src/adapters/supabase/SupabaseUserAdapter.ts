import type { UserGateway, UserFilter } from '../../domain/ports/out/UserGateway';
import type { NewUser, User } from '../../domain/model/User';
import { ApiError } from '../../domain/exceptions/errors';
import type { UserRow } from '../dto/user-rows';
import { fromUserRow, toUserUpdate } from '../mapper/UserRowMapper';
import { supabase } from './SupabaseClient';
import { translateSupabaseError, translateFunctionError } from './errors';

const USER_COLUMNS = 'id, name, email, role, status, created_at';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class SupabaseUserAdapter implements UserGateway {
  async list(filter: UserFilter = {}): Promise<User[]> {
    let query = supabase.from('usuarios').select(USER_COLUMNS).order('created_at', { ascending: false });
    const term = filter.search?.trim().replace(/[,()%]/g, '').replace(/([\\_])/g, '\\$1');
    if (term) {
      const conditions = [`name.ilike.%${term}%`, `email.ilike.%${term}%`];
      if (UUID.test(term)) conditions.push(`id.eq.${term}`);
      query = query.or(conditions.join(','));
    }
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

  async create(user: NewUser, password: string): Promise<User> {
    const { data, error } = await supabase.functions.invoke('admin-crear-usuario', {
      body: {
        name: user.name.value,
        email: user.email.value,
        password,
        role: user.role,
        status: user.status,
      },
    });
    if (error) throw await translateFunctionError(error);
    const id = (data as { id?: string } | null)?.id;
    if (!id) throw new ApiError('La función no devolvió el usuario creado.', 500);
    return this.get(id);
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
