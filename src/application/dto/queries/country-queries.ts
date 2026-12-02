import type { ContinentName } from '../../../domain/constants/country';

export interface GetCountryQuery { id: string }
export interface ListCountriesQuery {
  search?: string;
  continente?: ContinentName;
  minHabitantes?: number;
  maxHabitantes?: number;
}
export interface CountryPopulationReportQuery { minHabitantes?: number; maxHabitantes?: number }
export interface CountryContinentReportQuery { continente?: ContinentName }
