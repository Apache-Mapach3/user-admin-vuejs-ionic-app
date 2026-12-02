import type { ContinentName, DemocracyTypeName } from '../../domain/constants/country';

export interface CountryRow {
  id: string;
  nombre: string;
  presidente: string | null;
  continente: ContinentName;
  nombre_himno: string | null;
  num_habitantes: number | null;
  num_departamentos: number | null;
  num_municipios: number | null;
  idioma_ppal: string | null;
  num_universidades: number | null;
  tipo_democracia: DemocracyTypeName;
  latitud: number | null;
  longitud: number | null;
  bandera_url: string | null;
}
