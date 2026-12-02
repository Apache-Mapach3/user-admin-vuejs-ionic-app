import type { ContinentName, DemocracyTypeName } from '../constants/country';
import { DomainError } from '../exceptions/errors';
import {
  Continent,
  CountryName,
  DemocracyType,
  Latitude,
  Longitude,
  NonNegativeInteger,
  OptionalText,
} from '../valueobjects/country-values';

export interface CountryInput {
  nombre: string;
  presidente?: string;
  continente: ContinentName;
  nombreHimno?: string;
  numHabitantes: number;
  numDepartamentos: number;
  numMunicipios: number;
  idiomaPpal?: string;
  numUniversidades: number;
  tipoDemocracia: DemocracyTypeName;
  latitud?: number;
  longitud?: number;
  banderaUrl?: string;
}

export class Country {
  readonly id: string;
  readonly nombre: string;
  readonly presidente: string;
  readonly continente: ContinentName;
  readonly nombreHimno: string;
  readonly numHabitantes: number;
  readonly numDepartamentos: number;
  readonly numMunicipios: number;
  readonly idiomaPpal: string;
  readonly numUniversidades: number;
  readonly tipoDemocracia: DemocracyTypeName;
  readonly latitud?: number;
  readonly longitud?: number;
  readonly banderaUrl?: string;

  constructor(id: string, input: CountryInput) {
    this.id = id.trim();
    if (!this.id) throw new DomainError('El identificador del país es obligatorio.');
    this.nombre = new CountryName(input.nombre).value;
    this.continente = new Continent(input.continente).value;
    this.tipoDemocracia = new DemocracyType(input.tipoDemocracia).value;
    this.presidente = new OptionalText(input.presidente).value;
    this.nombreHimno = new OptionalText(input.nombreHimno).value;
    this.idiomaPpal = new OptionalText(input.idiomaPpal).value;
    this.numHabitantes = new NonNegativeInteger(input.numHabitantes).value;
    this.numDepartamentos = new NonNegativeInteger(input.numDepartamentos).value;
    this.numMunicipios = new NonNegativeInteger(input.numMunicipios).value;
    this.numUniversidades = new NonNegativeInteger(input.numUniversidades).value;
    this.latitud = new Latitude(input.latitud).value;
    this.longitud = new Longitude(input.longitud).value;
    this.banderaUrl = input.banderaUrl?.trim() || undefined;
  }
}
