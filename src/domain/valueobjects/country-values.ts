import type { ContinentName, DemocracyTypeName } from '../constants/country';
import { CONTINENTS, DEMOCRACY_TYPES } from '../constants/country';
import { DomainError } from '../exceptions/errors';

const MAX_TEXT = 150;

export class CountryName {
  readonly value: string;
  constructor(value: string) {
    this.value = value.trim();
    if (!this.value) throw new DomainError('El nombre del país es obligatorio.');
    if (this.value.length > 100) throw new DomainError('El nombre del país no puede superar los 100 caracteres.');
  }
}

export class Continent {
  readonly value: ContinentName;
  constructor(value: string) {
    const normalized = value.trim();
    if (!CONTINENTS.includes(normalized as ContinentName)) {
      throw new DomainError('El continente seleccionado no es válido.');
    }
    this.value = normalized as ContinentName;
  }
}

export class DemocracyType {
  readonly value: DemocracyTypeName;
  constructor(value: string) {
    const normalized = value.trim();
    if (!DEMOCRACY_TYPES.includes(normalized as DemocracyTypeName)) {
      throw new DomainError('El tipo de democracia seleccionado no es válido.');
    }
    this.value = normalized as DemocracyTypeName;
  }
}

export class OptionalText {
  readonly value: string;
  constructor(value?: string | null) {
    this.value = (value ?? '').trim();
    if (this.value.length > MAX_TEXT) {
      throw new DomainError(`El texto no puede superar los ${MAX_TEXT} caracteres.`);
    }
  }
}

export class NonNegativeInteger {
  readonly value: number;
  constructor(value: number) {
    if (!Number.isInteger(value) || value < 0) {
      throw new DomainError('El valor debe ser un número entero mayor o igual a cero.');
    }
    if (value > Number.MAX_SAFE_INTEGER) throw new DomainError('El valor es demasiado grande.');
    this.value = value;
  }
}

export class Latitude {
  readonly value?: number;
  constructor(value?: number | null) {
    if (value === undefined || value === null) return;
    if (!Number.isFinite(value) || value < -90 || value > 90) {
      throw new DomainError('La latitud debe estar entre -90 y 90.');
    }
    this.value = value;
  }
}

export class Longitude {
  readonly value?: number;
  constructor(value?: number | null) {
    if (value === undefined || value === null) return;
    if (!Number.isFinite(value) || value < -180 || value > 180) {
      throw new DomainError('La longitud debe estar entre -180 y 180.');
    }
    this.value = value;
  }
}
