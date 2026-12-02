import type { Country } from '../../domain/model/Country';
import type { CountryResponse } from '../dto/responses/country-responses';

export const toCountryResponse = (country: Country): CountryResponse => ({
  id: country.id,
  nombre: country.nombre,
  presidente: country.presidente,
  continente: country.continente,
  nombreHimno: country.nombreHimno,
  numHabitantes: country.numHabitantes,
  numDepartamentos: country.numDepartamentos,
  numMunicipios: country.numMunicipios,
  idiomaPpal: country.idiomaPpal,
  numUniversidades: country.numUniversidades,
  tipoDemocracia: country.tipoDemocracia,
  latitud: country.latitud,
  longitud: country.longitud,
  banderaUrl: country.banderaUrl,
});
