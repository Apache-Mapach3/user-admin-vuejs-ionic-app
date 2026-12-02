import type { CountryUseCases } from '../ports/in/use-cases';
import type { CountryGateway } from '../../domain/ports/out/CountryGateway';
import type {
  CreateCountryCommand,
  UpdateCountryCommand,
  DeleteCountryCommand,
} from '../dto/commands/country-commands';
import type {
  GetCountryQuery,
  ListCountriesQuery,
  CountryPopulationReportQuery,
  CountryContinentReportQuery,
} from '../dto/queries/country-queries';
import type { CountryContinentReport, CountryPopulationReport } from '../dto/responses/country-responses';
import type { CountryInput } from '../../domain/model/Country';
import { DomainError } from '../../domain/exceptions/errors';
import {
  Continent,
  CountryName,
  DemocracyType,
  Latitude,
  Longitude,
  NonNegativeInteger,
  OptionalText,
} from '../../domain/valueobjects/country-values';
import { toCountryResponse } from '../mapper/CountryMapper';

const requireId = (value: string) => {
  const id = value.trim();
  if (!id) throw new DomainError('El identificador del país es obligatorio.');
  return id;
};

const toInput = (command: CountryInput): CountryInput => ({
  nombre: new CountryName(command.nombre).value,
  presidente: new OptionalText(command.presidente).value,
  continente: new Continent(command.continente).value,
  nombreHimno: new OptionalText(command.nombreHimno).value,
  numHabitantes: new NonNegativeInteger(command.numHabitantes).value,
  numDepartamentos: new NonNegativeInteger(command.numDepartamentos).value,
  numMunicipios: new NonNegativeInteger(command.numMunicipios).value,
  idiomaPpal: new OptionalText(command.idiomaPpal).value,
  numUniversidades: new NonNegativeInteger(command.numUniversidades).value,
  tipoDemocracia: new DemocracyType(command.tipoDemocracia).value,
  latitud: new Latitude(command.latitud).value,
  longitud: new Longitude(command.longitud).value,
  banderaUrl: command.banderaUrl?.trim() || undefined,
});

const range = (min?: number, max?: number) => {
  const from = min === undefined ? undefined : new NonNegativeInteger(min).value;
  const to = max === undefined ? undefined : new NonNegativeInteger(max).value;
  if (from !== undefined && to !== undefined && from > to) {
    throw new DomainError('El mínimo de habitantes no puede ser mayor que el máximo.');
  }
  return { from, to };
};

export class CountryApplicationService implements CountryUseCases {
  constructor(private readonly gateway: CountryGateway) {}

  async createCountry(command: CreateCountryCommand) {
    return toCountryResponse(await this.gateway.create(toInput(command)));
  }

  async listCountries(query: ListCountriesQuery = {}) {
    const { from, to } = range(query.minHabitantes, query.maxHabitantes);
    const countries = await this.gateway.list({
      search: query.search?.trim() || undefined,
      continente: query.continente ? new Continent(query.continente).value : undefined,
      minHabitantes: from,
      maxHabitantes: to,
    });
    return countries.map(toCountryResponse);
  }

  async getCountry(query: GetCountryQuery) {
    return toCountryResponse(await this.gateway.get(requireId(query.id)));
  }

  async updateCountry(command: UpdateCountryCommand) {
    return toCountryResponse(await this.gateway.update(requireId(command.id), toInput(command)));
  }

  async deleteCountry(command: DeleteCountryCommand) {
    await this.gateway.delete(requireId(command.id));
  }

  async reportCountriesByContinent(query: CountryContinentReportQuery = {}): Promise<CountryContinentReport> {
    const countries = await this.gateway.list({
      continente: query.continente ? new Continent(query.continente).value : undefined,
    });
    const rows = countries.map(toCountryResponse);
    return {
      rows,
      totalPaises: rows.length,
      totalHabitantes: rows.reduce((sum, country) => sum + country.numHabitantes, 0),
    };
  }

  async reportCountriesByPopulation(query: CountryPopulationReportQuery = {}): Promise<CountryPopulationReport> {
    const { from, to } = range(query.minHabitantes, query.maxHabitantes);
    const countries = await this.gateway.list({ minHabitantes: from, maxHabitantes: to });
    const rows = countries.map(toCountryResponse);
    const totalUniversidades = rows.reduce((sum, country) => sum + country.numUniversidades, 0);
    return {
      rows,
      total: rows.length,
      totalHabitantes: rows.reduce((sum, row) => sum + row.numHabitantes, 0),
      promedioUniversidades: rows.length ? totalUniversidades / rows.length : 0,
    };
  }
}
