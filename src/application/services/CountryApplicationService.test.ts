import { describe, expect, it } from 'vitest';
import { Country } from '../../domain/model/Country';
import type { CountryInput } from '../../domain/model/Country';
import type { CountryFilter, CountryGateway } from '../../domain/ports/out/CountryGateway';
import { DomainError } from '../../domain/exceptions/errors';
import { CountryApplicationService } from './CountryApplicationService';

class FakeCountryGateway implements CountryGateway {
  lastFilter?: CountryFilter;

  constructor(private readonly countries: Country[] = []) {}

  async list(filter: CountryFilter = {}): Promise<Country[]> {
    this.lastFilter = filter;
    return this.countries.filter(country =>
      (!filter.continente || country.continente === filter.continente)
      && (filter.minHabitantes === undefined || country.numHabitantes >= filter.minHabitantes)
      && (filter.maxHabitantes === undefined || country.numHabitantes <= filter.maxHabitantes));
  }

  async get(id: string): Promise<Country> {
    const found = this.countries.find(country => country.id === id);
    if (!found) throw new DomainError('No existe el país.');
    return found;
  }

  async create(input: CountryInput): Promise<Country> {
    return new Country('nuevo', input);
  }

  async update(id: string, input: CountryInput): Promise<Country> {
    return new Country(id, input);
  }

  async delete(): Promise<void> {}
}

const country = (
  id: string, nombre: string, continente: CountryInput['continente'],
  habitantes: number, universidades: number,
) => new Country(id, {
  nombre,
  continente,
  numHabitantes: habitantes,
  numDepartamentos: 1,
  numMunicipios: 1,
  numUniversidades: universidades,
  tipoDemocracia: 'Presidencialista',
  idiomaPpal: 'Español',
});

const input = (nombre: string): CountryInput => ({
  nombre,
  continente: 'América',
  numHabitantes: 10,
  numDepartamentos: 1,
  numMunicipios: 1,
  numUniversidades: 2,
  tipoDemocracia: 'Presidencialista',
});

describe('listado y validación de países', () => {
  const service = new CountryApplicationService(new FakeCountryGateway());

  it('rechaza un rango de habitantes invertido', async () => {
    await expect(service.listCountries({ minHabitantes: 100, maxHabitantes: 10 }))
      .rejects.toBeInstanceOf(DomainError);
  });

  it('rechaza habitantes negativos', async () => {
    await expect(service.listCountries({ minHabitantes: -1 })).rejects.toBeInstanceOf(DomainError);
  });

  it('envía la búsqueda y el continente al gateway', async () => {
    const gateway = new FakeCountryGateway();
    const listService = new CountryApplicationService(gateway);
    await listService.listCountries({
      search: '  col  ', continente: 'América', minHabitantes: 10, maxHabitantes: 20,
    });
    expect(gateway.lastFilter).toEqual({
      search: 'col', continente: 'América', minHabitantes: 10, maxHabitantes: 20,
    });
  });

  it('rechaza un nombre de país vacío al crear', async () => {
    await expect(service.createCountry(input('   '))).rejects.toBeInstanceOf(DomainError);
  });

  it('exige el identificador al consultar un país', async () => {
    await expect(service.getCountry({ id: '   ' })).rejects.toBeInstanceOf(DomainError);
  });
});

describe('reportes de países', () => {
  it('suma los habitantes del continente seleccionado', async () => {
    const service = new CountryApplicationService(new FakeCountryGateway([
      country('1', 'Colombia', 'América', 50, 10),
      country('2', 'Perú', 'América', 30, 6),
      country('3', 'Francia', 'Europa', 70, 20),
    ]));
    const report = await service.reportCountriesByContinent({ continente: 'América' });
    expect(report.totalPaises).toBe(2);
    expect(report.totalHabitantes).toBe(80);
  });

  it('incluye todos los países cuando no hay continente', async () => {
    const service = new CountryApplicationService(new FakeCountryGateway([
      country('1', 'Colombia', 'América', 50, 10),
      country('2', 'Perú', 'América', 30, 6),
      country('3', 'Francia', 'Europa', 70, 20),
    ]));
    const report = await service.reportCountriesByContinent();
    expect(report.totalPaises).toBe(3);
    expect(report.totalHabitantes).toBe(150);
  });

  it('devuelve promedio cero cuando la lista está vacía', async () => {
    const service = new CountryApplicationService(new FakeCountryGateway());
    const report = await service.reportCountriesByPopulation();
    expect(report.total).toBe(0);
    expect(report.totalHabitantes).toBe(0);
    expect(report.promedioUniversidades).toBe(0);
  });

  it('promedia las universidades de los países encontrados', async () => {
    const service = new CountryApplicationService(new FakeCountryGateway([
      country('1', 'Colombia', 'América', 50, 10),
      country('2', 'Perú', 'América', 30, 6),
    ]));
    const report = await service.reportCountriesByPopulation({ minHabitantes: 20, maxHabitantes: 60 });
    expect(report.total).toBe(2);
    expect(report.totalHabitantes).toBe(80);
    expect(report.promedioUniversidades).toBe(8);
  });
});
