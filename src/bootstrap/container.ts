import { SupabaseAuthAdapter } from '../adapters/supabase/SupabaseAuthAdapter';
import { SupabaseUserAdapter } from '../adapters/supabase/SupabaseUserAdapter';
import { SupabaseCountryAdapter } from '../adapters/supabase/SupabaseCountryAdapter';
import { UserApplicationService } from '../application/services/UserApplicationService';
import { CountryApplicationService } from '../application/services/CountryApplicationService';
import { CapacitorLocationProvider } from '../adapters/sensors/CapacitorLocationProvider';
import { CapacitorShakeDetector } from '../adapters/sensors/CapacitorShakeDetector';
import type { UseCases } from '../application/ports/in/use-cases';
import type { LocationProvider } from '../domain/ports/out/LocationProvider';
import type { ShakeDetector } from '../domain/ports/out/ShakeDetector';

const auth = new SupabaseAuthAdapter();
const users = new UserApplicationService(new SupabaseUserAdapter(), auth);
const countries = new CountryApplicationService(new SupabaseCountryAdapter());

export const locationProvider: LocationProvider = new CapacitorLocationProvider();
export const shakeDetector: ShakeDetector = new CapacitorShakeDetector();

export const onSessionCleared = (handler: () => void) => auth.onSessionCleared(handler);

export const useCases: UseCases = {
  login: command => users.login(command),
  currentSession: () => users.currentSession(),
  restoreSession: () => users.restoreSession(),
  clearSession: () => users.clearSession(),
  logout: () => users.logout(),
  create: command => users.create(command),
  list: query => users.list(query),
  get: query => users.get(query),
  update: command => users.update(command),
  delete: command => users.delete(command),
  register: command => users.register(command),
  requestReset: command => users.requestReset(command),
  confirmReset: command => users.confirmReset(command),
  reportUsersByStatus: query => users.reportUsersByStatus(query),
  reportUsersByDate: query => users.reportUsersByDate(query),
  createCountry: command => countries.createCountry(command),
  listCountries: query => countries.listCountries(query),
  getCountry: query => countries.getCountry(query),
  updateCountry: command => countries.updateCountry(command),
  deleteCountry: command => countries.deleteCountry(command),
  reportCountriesByContinent: query => countries.reportCountriesByContinent(query),
  reportCountriesByPopulation: query => countries.reportCountriesByPopulation(query),
};
