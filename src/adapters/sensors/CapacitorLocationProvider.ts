import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import type { LocationProvider } from '../../domain/ports/out/LocationProvider';
import { DomainError } from '../../domain/exceptions/errors';

export class CapacitorLocationProvider implements LocationProvider {
  async getCurrentPosition(): Promise<{ latitud: number; longitud: number }> {
    try {
      if (Capacitor.isNativePlatform()) {
        const permission = await Geolocation.requestPermissions();
        if (permission.location !== 'granted') {
          throw new DomainError('Permiso de ubicación denegado. Actívalo en los ajustes del dispositivo.');
        }
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });

      return {
        latitud: position.coords.latitude,
        longitud: position.coords.longitude,
      };
    } catch (error) {
      if (error instanceof DomainError) throw error;

      const message = (error instanceof Error ? error.message : String(error)).toLowerCase();
      if (message.includes('timeout') || message.includes('timed out')) {
        throw new DomainError('Tiempo agotado al obtener la ubicación. Inténtalo de nuevo.');
      }
      if (message.includes('disabled') || message.includes('location services')) {
        throw new DomainError('El GPS está desactivado. Actívalo para usar esta función.');
      }
      if (message.includes('denied') || message.includes('permission')) {
        throw new DomainError('Permiso de ubicación denegado. Actívalo en los ajustes del dispositivo.');
      }
      throw new DomainError('No se pudo obtener la ubicación. Verifica los permisos y el GPS.');
    }
  }
}
