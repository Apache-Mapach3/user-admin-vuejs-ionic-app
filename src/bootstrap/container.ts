import { BrowserSessionStore } from '../adapters/storage/BrowserSessionStore';
import { HttpClient } from '../adapters/http/HttpClient';
import { UserHttpAdapter } from '../adapters/http/UserHttpAdapter';
import { UserApplicationService } from '../application/services/UserApplicationService';
import { Capacitor } from '@capacitor/core';
const store = new BrowserSessionStore(localStorage);
const baseUrl = Capacitor.isNativePlatform()
  ? import.meta.env.VITE_NATIVE_API_BASE_URL || 'https://users-management-api-orb0.onrender.com/api'
  : import.meta.env.VITE_API_BASE_URL || '/api';
// El adaptador actual cubre los puertos de usuarios y de autenticación hasta la fase de Supabase.
const gateway = new UserHttpAdapter(new HttpClient(baseUrl, store, () => window.dispatchEvent(new Event('session-expired'))));
export const useCases = new UserApplicationService(gateway, gateway, store);
