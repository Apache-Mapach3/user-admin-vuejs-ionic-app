import type { CountryGateway, CountryFilter } from '../../domain/ports/out/CountryGateway';
import type { Country, CountryInput } from '../../domain/model/Country';
import { ApiError } from '../../domain/exceptions/errors';
import type { CountryRow } from '../dto/country-rows';
import { fromCountryRow, toCountryPayload } from '../mapper/CountryRowMapper';
import { supabase } from './SupabaseClient';
import { translateSupabaseError } from './errors';

const COUNTRY_COLUMNS = `id, nombre, presidente, continente, nombre_himno, num_habitantes,
  num_departamentos, num_municipios, idioma_ppal, num_universidades, tipo_democracia,
  latitud, longitud, bandera_url`;

export class SupabaseCountryAdapter implements CountryGateway {
  async list(filter: CountryFilter = {}): Promise<Country[]> {
    let query = supabase.from('paises').select(COUNTRY_COLUMNS).order('nombre', { ascending: true });
    const term = filter.search?.trim().replace(/[,()%]/g, '');
    if (term) {
      query = query.or(
        `nombre.ilike.%${term}%,presidente.ilike.%${term}%,idioma_ppal.ilike.%${term}%`,
      );
    }
    if (filter.continente) query = query.eq('continente', filter.continente);
    if (filter.minHabitantes !== undefined) query = query.gte('num_habitantes', filter.minHabitantes);
    if (filter.maxHabitantes !== undefined) query = query.lte('num_habitantes', filter.maxHabitantes);
    const { data, error } = await query;
    if (error) throw translateSupabaseError(error);
    return (data as CountryRow[]).map(fromCountryRow);
  }

  async get(id: string): Promise<Country> {
    const { data, error } = await supabase.from('paises').select(COUNTRY_COLUMNS).eq('id', id).single();
    if (error) throw translateSupabaseError(error);
    return fromCountryRow(data as CountryRow);
  }

  async create(input: CountryInput): Promise<Country> {
    const { data, error } = await supabase
      .from('paises')
      .insert(toCountryPayload(input))
      .select(COUNTRY_COLUMNS)
      .single();
    if (error) {
      if (error.code === '23505') throw new ApiError('Ya existe un país con ese nombre.', 409);
      throw translateSupabaseError(error);
    }
    return fromCountryRow(data as CountryRow);
  }

  async update(id: string, input: CountryInput): Promise<Country> {
    const { data, error } = await supabase
      .from('paises')
      .update(toCountryPayload(input))
      .eq('id', id)
      .select(COUNTRY_COLUMNS)
      .single();
    if (error) {
      if (error.code === '23505') throw new ApiError('Ya existe un país con ese nombre.', 409);
      throw translateSupabaseError(error);
    }
    return fromCountryRow(data as CountryRow);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('paises').delete().eq('id', id);
    if (error) throw translateSupabaseError(error);
  }
}
