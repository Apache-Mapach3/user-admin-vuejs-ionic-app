import type { InjectionKey } from 'vue';
import { inject } from 'vue';
import type { UseCases } from '../../application/ports/in/use-cases';
import type { LocationProvider } from '../../domain/ports/out/LocationProvider';
import type { ShakeDetector } from '../../domain/ports/out/ShakeDetector';
export const USE_CASES: InjectionKey<UseCases> = Symbol('use-cases');
export const LOCATION_PROVIDER: InjectionKey<LocationProvider> = Symbol('location-provider');
export const SHAKE_DETECTOR: InjectionKey<ShakeDetector> = Symbol('shake-detector');
export function useApplication() {
  const app = inject(USE_CASES);
  if (!app) throw new Error('Falta configurar los casos de uso.');
  return app;
}
export function useLocation() {
  const provider = inject(LOCATION_PROVIDER);
  if (!provider) throw new Error('Falta configurar el proveedor de ubicación.');
  return provider;
}
export function useShakeDetector() {
  const detector = inject(SHAKE_DETECTOR);
  if (!detector) throw new Error('Falta configurar el detector de sacudida.');
  return detector;
}
export const errorMessage = (e: unknown) => e instanceof Error ? e.message : 'Ocurrió un error inesperado.';
export const roleLabel: Record<string, string> = { ADMIN: 'Administrador', MEMBER: 'Miembro', REVIEWER: 'Revisor' };
export const statusLabel: Record<string, string> = { ACTIVE: 'Activo', INACTIVE: 'Inactivo', PENDING: 'Pendiente', BLOCKED: 'Bloqueado' };
