import { describe, expect, it } from 'vitest';
import { distanciaKm } from './geo';

describe('distanciaKm', () => {
  it('calcula Bogotá–Cartagena con una tolerancia de 15 km', () => {
    const bogota = { latitud: 4.711, longitud: -74.0721 };
    const cartagena = { latitud: 10.391, longitud: -75.4794 };

    const distancia = distanciaKm(bogota, cartagena);

    expect(distancia).toBeGreaterThanOrEqual(635);
    expect(distancia).toBeLessThanOrEqual(665);
  });

  it('devuelve cero entre el mismo punto', () => {
    const punto = { latitud: 10, longitud: -75 };

    expect(distanciaKm(punto, punto)).toBe(0);
  });

  it('es simétrica al intercambiar los puntos', () => {
    const a = { latitud: 0, longitud: 0 };
    const b = { latitud: 10, longitud: 10 };

    expect(distanciaKm(a, b)).toBe(distanciaKm(b, a));
  });

  it('calcula un cuarto de circunferencia entre el ecuador y el polo', () => {
    const ecuador = { latitud: 0, longitud: 0 };
    const polo = { latitud: 90, longitud: 0 };

    const distancia = distanciaKm(ecuador, polo);

    expect(distancia).toBeGreaterThan(9900);
    expect(distancia).toBeLessThan(10100);
  });
});
