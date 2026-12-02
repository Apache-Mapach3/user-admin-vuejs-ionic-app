import type { CountryInput } from '../../domain/model/Country';
import { Country } from '../../domain/model/Country';
import type { CountryRow } from '../dto/country-rows';

export const fromCountryRow = (row: CountryRow) => new Country(row.id, {
  nombre: row.nombre,
  presidente: row.presidente ?? undefined,
  continente: row.continente,
  nombreHimno: row.nombre_himno ?? undefined,
  numHabitantes: row.num_habitantes ?? 0,
  numDepartamentos: row.num_departamentos ?? 0,
  numMunicipios: row.num_municipios ?? 0,
  idiomaPpal: row.idioma_ppal ?? undefined,
  numUniversidades: row.num_universidades ?? 0,
  tipoDemocracia: row.tipo_democracia,
  latitud: row.latitud ?? undefined,
  longitud: row.longitud ?? undefined,
  banderaUrl: row.bandera_url ?? undefined,
});

export const toCountryPayload = (input: CountryInput) => ({
  nombre: input.nombre,
  presidente: input.presidente?.trim() || null,
  continente: input.continente,
  nombre_himno: input.nombreHimno?.trim() || null,
  num_habitantes: input.numHabitantes,
  num_departamentos: input.numDepartamentos,
  num_municipios: input.numMunicipios,
  idioma_ppal: input.idiomaPpal?.trim() || null,
  num_universidades: input.numUniversidades,
  tipo_democracia: input.tipoDemocracia,
  latitud: input.latitud ?? null,
  longitud: input.longitud ?? null,
  bandera_url: input.banderaUrl?.trim() || null,
});
