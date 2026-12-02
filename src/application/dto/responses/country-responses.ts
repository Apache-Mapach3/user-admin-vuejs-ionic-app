import type { ContinentName, DemocracyTypeName } from '../../../domain/constants/country';

export interface CountryResponse {
  id: string;
  nombre: string;
  presidente: string;
  continente: ContinentName;
  nombreHimno: string;
  numHabitantes: number;
  numDepartamentos: number;
  numMunicipios: number;
  idiomaPpal: string;
  numUniversidades: number;
  tipoDemocracia: DemocracyTypeName;
  latitud?: number;
  longitud?: number;
  banderaUrl?: string;
}
export interface CountryContinentReport {
  rows: CountryResponse[];
  totalPaises: number;
  totalHabitantes: number;
}
export interface CountryPopulationReport {
  rows: CountryResponse[];
  total: number;
  totalHabitantes: number;
  promedioUniversidades: number;
}
