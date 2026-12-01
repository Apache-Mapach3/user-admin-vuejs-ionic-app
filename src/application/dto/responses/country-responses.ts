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
export interface CountryContinentReportRow { continente: ContinentName; total: number; habitantes: number }
export interface CountryContinentReport {
  rows: CountryContinentReportRow[];
  totalPaises: number;
  totalHabitantes: number;
}
export interface CountryPopulationReport { rows: CountryResponse[]; total: number; totalHabitantes: number }
