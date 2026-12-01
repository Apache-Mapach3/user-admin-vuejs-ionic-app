import { BrowserSessionStore } from '../adapters/storage/BrowserSessionStore';
import { HttpClient } from '../adapters/http/HttpClient';
import { UserHttpAdapter } from '../adapters/http/UserHttpAdapter';
import { UnavailableCountryGateway } from '../adapters/http/UnavailableCountryGateway';
import { UserApplicationService } from '../application/services/UserApplicationService';
import { CountryApplicationService } from '../application/services/CountryApplicationService';
import type { UseCases } from '../application/ports/in/use-cases';
import { Capacitor } from '@capacitor/core';

const store = new BrowserSessionStore(localStorage);
const baseUrl = Capacitor.isNativePlatform()
  ? import.meta.env.VITE_NATIVE_API_BASE_URL || 'https://users-management-api-orb0.onrender.com/api'
  : import.meta.env.VITE_API_BASE_URL || '/api';

// El adaptador actual cubre los puertos de usuarios y de autenticación hasta la fase de Supabase.
const gateway = new UserHttpAdapter(new HttpClient(baseUrl, store, () => window.dispatchEvent(new Event('session-expired'))));
const users = new UserApplicationService(gateway, gateway, store);
const countries = new CountryApplicationService(new UnavailableCountryGateway());

export const useCases: UseCases = {
  login: command => users.login(command),
  currentSession: () => users.currentSession(),
  logout: () => users.logout(),
  create: command => users.create(command),
  list: query => users.list(query),
  get: query => users.get(query),
  update: command => users.update(command),
  delete: command => users.delete(command),
  register: command => users.register(command),
  requestReset: command => users.requestReset(command),
  confirmReset: command => users.confirmReset(command),
  reportUsersByStatus: () => users.reportUsersByStatus(),
  reportUsersByDate: query => users.reportUsersByDate(query),
  createCountry: command => countries.createCountry(command),
  listCountries: query => countries.listCountries(query),
  getCountry: query => countries.getCountry(query),
  updateCountry: command => countries.updateCountry(command),
  deleteCountry: command => countries.deleteCountry(command),
  reportCountriesByContinent: () => countries.reportCountriesByContinent(),
  reportCountriesByPopulation: query => countries.reportCountriesByPopulation(query),
};
