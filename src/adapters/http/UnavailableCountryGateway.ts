import type { CountryGateway } from '../../domain/ports/out/CountryGateway';
import { ApiError } from '../../domain/exceptions/errors';

// Puente temporal hasta el adaptador de Supabase de la siguiente fase.
export class UnavailableCountryGateway implements CountryGateway {
  private unavailable(): never {
    throw new ApiError('La gestión de países estará disponible próximamente.', 501);
  }
  list() { return this.unavailable(); }
  get() { return this.unavailable(); }
  create() { return this.unavailable(); }
  update() { return this.unavailable(); }
  delete() { return this.unavailable(); }
}
