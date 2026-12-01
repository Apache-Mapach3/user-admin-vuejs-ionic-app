import { describe, expect, it } from 'vitest';
import { DomainError } from '../exceptions/errors';
import {
  Continent,
  CountryName,
  DemocracyType,
  Latitude,
  Longitude,
  NonNegativeInteger,
  OptionalText,
} from './country-values';

describe('CountryName', () => {
  it('recorta los espacios de un nombre válido', () => {
    expect(new CountryName('  Chile  ').value).toBe('Chile');
  });

  it('acepta un nombre de 100 caracteres', () => {
    expect(new CountryName('a'.repeat(100)).value).toHaveLength(100);
  });

  it('rechaza un nombre vacío', () => {
    expect(() => new CountryName('   ')).toThrow(DomainError);
  });

  it('rechaza un nombre de más de 100 caracteres', () => {
    expect(() => new CountryName('a'.repeat(101))).toThrow(DomainError);
  });
});

describe('Continent', () => {
  it('acepta un continente de la lista y lo recorta', () => {
    expect(new Continent('  América ').value).toBe('América');
  });

  it('rechaza un continente fuera de la lista', () => {
    expect(() => new Continent('Atlántida')).toThrow(DomainError);
  });
});

describe('DemocracyType', () => {
  it('acepta un tipo de democracia de la lista', () => {
    expect(new DemocracyType('Parlamentaria').value).toBe('Parlamentaria');
  });

  it('rechaza un tipo de democracia fuera de la lista', () => {
    expect(() => new DemocracyType('Anarquía')).toThrow(DomainError);
  });
});

describe('OptionalText', () => {
  it('convierte ausente o vacío en cadena vacía', () => {
    expect(new OptionalText(undefined).value).toBe('');
    expect(new OptionalText(null).value).toBe('');
    expect(new OptionalText('   ').value).toBe('');
  });

  it('recorta el texto y permite hasta 150 caracteres', () => {
    expect(new OptionalText('  Español ').value).toBe('Español');
    expect(new OptionalText('a'.repeat(150)).value).toHaveLength(150);
  });

  it('rechaza un texto de más de 150 caracteres', () => {
    expect(() => new OptionalText('a'.repeat(151))).toThrow(DomainError);
  });
});

describe('NonNegativeInteger', () => {
  it('acepta cero y enteros positivos', () => {
    expect(new NonNegativeInteger(0).value).toBe(0);
    expect(new NonNegativeInteger(42).value).toBe(42);
  });

  it('rechaza negativos y decimales', () => {
    expect(() => new NonNegativeInteger(-1)).toThrow(DomainError);
    expect(() => new NonNegativeInteger(1.5)).toThrow(DomainError);
  });

  it('respeta el límite de enteros seguros', () => {
    expect(new NonNegativeInteger(Number.MAX_SAFE_INTEGER).value).toBe(Number.MAX_SAFE_INTEGER);
    expect(() => new NonNegativeInteger(Number.MAX_SAFE_INTEGER + 1)).toThrow(DomainError);
  });
});

describe('Latitude', () => {
  it('acepta los límites y valores intermedios', () => {
    expect(new Latitude(-90).value).toBe(-90);
    expect(new Latitude(90).value).toBe(90);
    expect(new Latitude(0).value).toBe(0);
  });

  it('permite omitir el valor', () => {
    expect(new Latitude().value).toBeUndefined();
    expect(new Latitude(null).value).toBeUndefined();
  });

  it('rechaza valores fuera de rango o no numéricos', () => {
    expect(() => new Latitude(-90.1)).toThrow(DomainError);
    expect(() => new Latitude(90.1)).toThrow(DomainError);
    expect(() => new Latitude(Number.NaN)).toThrow(DomainError);
  });
});

describe('Longitude', () => {
  it('acepta los límites y valores intermedios', () => {
    expect(new Longitude(-180).value).toBe(-180);
    expect(new Longitude(180).value).toBe(180);
    expect(new Longitude(-75.5).value).toBe(-75.5);
  });

  it('permite omitir el valor', () => {
    expect(new Longitude().value).toBeUndefined();
    expect(new Longitude(null).value).toBeUndefined();
  });

  it('rechaza valores fuera de rango', () => {
    expect(() => new Longitude(-180.1)).toThrow(DomainError);
    expect(() => new Longitude(180.1)).toThrow(DomainError);
  });
});
