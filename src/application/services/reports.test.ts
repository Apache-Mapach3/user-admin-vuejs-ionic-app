import { describe, expect, it } from 'vitest';
import { Country } from '../../domain/model/Country';
import type { CountryInput } from '../../domain/model/Country';
import { NewUser, User } from '../../domain/model/User';
import { DomainError } from '../../domain/exceptions/errors';
import type { CountryFilter, CountryGateway } from '../../domain/ports/out/CountryGateway';
import type { UserFilter, UserGateway } from '../../domain/ports/out/UserGateway';
import type { AuthGateway } from '../../domain/ports/out/AuthGateway';
import type { ContinentName } from '../../domain/constants/country';
import type { UserStatus } from '../../domain/constants/user';
import { CountryApplicationService } from './CountryApplicationService';
import { UserApplicationService } from './UserApplicationService';

class FakeCountryGateway implements CountryGateway {
  constructor(private readonly countries: Country[]) {}

  async list(filter: CountryFilter = {}) {
    return this.countries.filter(country =>
      (!filter.continente || country.continente === filter.continente)
      && (filter.minHabitantes === undefined || country.numHabitantes >= filter.minHabitantes)
      && (filter.maxHabitantes === undefined || country.numHabitantes <= filter.maxHabitantes));
  }

  async get(id: string) {
    const found = this.countries.find(country => country.id === id);
    if (!found) throw new DomainError('No existe el país.');
    return found;
  }

  async create(input: CountryInput) { return new Country('nuevo', input); }

  async update(id: string, input: CountryInput) { return new Country(id, input); }

  async delete() { return; }
}

class FakeUserGateway implements UserGateway {
  constructor(private readonly users: User[]) {}

  async list(filter: UserFilter = {}) {
    return this.users.filter(user => {
      if (filter.status && user.status !== filter.status) return false;
      const time = user.createdAt ? Date.parse(user.createdAt) : Number.NaN;
      if (filter.createdFrom && !(time >= Date.parse(filter.createdFrom))) return false;
      if (filter.createdTo && !(time <= Date.parse(filter.createdTo))) return false;
      return true;
    });
  }

  async get(id: string) {
    const found = this.users.find(user => user.id.value === id);
    if (!found) throw new DomainError('No existe el usuario.');
    return found;
  }

  async create(_user: NewUser, _password: string): Promise<User> {
    throw new Error('No usado en las pruebas.');
  }

  async update(_user: User, _password?: string): Promise<User> {
    throw new Error('No usado en las pruebas.');
  }

  async delete() { throw new Error('No usado en las pruebas.'); }
}

const auth: AuthGateway = {
  signIn: async () => { throw new Error('No usado en las pruebas.'); },
  signUp: async () => undefined,
  signOut: async () => undefined,
  restoreSession: async () => null,
  requestPasswordReset: async () => undefined,
  verifyRecoveryCode: async () => undefined,
  updatePassword: async () => undefined,
};

const country = (
  id: string, nombre: string, continente: ContinentName, habitantes: number, universidades: number,
) => new Country(id, {
  nombre,
  continente,
  numHabitantes: habitantes,
  numDepartamentos: 1,
  numMunicipios: 1,
  numUniversidades: universidades,
  tipoDemocracia: 'Presidencialista',
  idiomaPpal: 'Español',
  presidente: 'Presidente de prueba',
});

const user = (id: string, name: string, status: UserStatus, createdAt: string) =>
  new User(id, name, `${id}@correo.com`, 'MEMBER', status, createdAt);

describe('reportes de países', () => {
  const service = new CountryApplicationService(new FakeCountryGateway([
    country('1', 'Colombia', 'América', 50, 10),
    country('2', 'Perú', 'América', 30, 6),
    country('3', 'Francia', 'Europa', 70, 20),
  ]));

  it('filtra por continente y suma habitantes', async () => {
    const report = await service.reportCountriesByContinent({ continente: 'América' });
    expect(report.rows.map(row => row.nombre)).toEqual(['Colombia', 'Perú']);
    expect(report.totalPaises).toBe(2);
    expect(report.totalHabitantes).toBe(80);
  });

  it('devuelve todos los países cuando no hay continente', async () => {
    const report = await service.reportCountriesByContinent();
    expect(report.totalPaises).toBe(3);
    expect(report.totalHabitantes).toBe(150);
  });

  it('aplica el rango de habitantes y promedia las universidades', async () => {
    const report = await service.reportCountriesByPopulation({ minHabitantes: 40, maxHabitantes: 80 });
    expect(report.rows.map(row => row.nombre)).toEqual(['Colombia', 'Francia']);
    expect(report.total).toBe(2);
    expect(report.promedioUniversidades).toBe(15);
  });

  it('rechaza un rango de habitantes invertido', async () => {
    await expect(service.reportCountriesByPopulation({ minHabitantes: 80, maxHabitantes: 40 }))
      .rejects.toBeInstanceOf(DomainError);
  });
});

describe('reportes de usuarios', () => {
  const service = new UserApplicationService(new FakeUserGateway([
    user('ana', 'Ana', 'ACTIVE', '2026-01-10T10:00:00.000Z'),
    user('beto', 'Beto', 'PENDING', '2026-02-15T23:30:00.000Z'),
    user('carla', 'Carla', 'ACTIVE', '2026-03-01T00:00:00.000Z'),
  ]), auth);

  it('filtra por estado y cuenta los resultados', async () => {
    const report = await service.reportUsersByStatus({ status: 'ACTIVE' });
    expect(report.total).toBe(2);
    expect(report.rows.map(row => row.name)).toEqual(['Ana', 'Carla']);
  });

  it('devuelve todos los usuarios cuando no hay estado', async () => {
    const report = await service.reportUsersByStatus();
    expect(report.total).toBe(3);
  });

  it('filtra por fechas e incluye el final del rango', async () => {
    const report = await service.reportUsersByDate({
      createdFrom: '2026-02-01T00:00:00.000Z',
      createdTo: '2026-02-28T23:59:59.999Z',
    });
    expect(report.rows.map(row => row.name)).toEqual(['Beto']);
  });

  it('rechaza un rango de fechas invertido', async () => {
    await expect(service.reportUsersByDate({
      createdFrom: '2026-03-01T00:00:00.000Z',
      createdTo: '2026-02-01T00:00:00.000Z',
    })).rejects.toBeInstanceOf(DomainError);
  });
});
