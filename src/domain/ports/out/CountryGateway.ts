import type { ContinentName } from '../../constants/country';
import type { Country, CountryInput } from '../../model/Country';

export interface CountryFilter {
  search?: string;
  continente?: ContinentName;
  minHabitantes?: number;
  maxHabitantes?: number;
}

export interface CountryGateway {
  list(filter?: CountryFilter): Promise<Country[]>;
  get(id: string): Promise<Country>;
  create(input: CountryInput): Promise<Country>;
  update(id: string, input: CountryInput): Promise<Country>;
  delete(id: string): Promise<void>;
}
