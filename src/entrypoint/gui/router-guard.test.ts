import { describe, expect, it } from 'vitest';
import type { UserRole } from '../../domain/constants/user';
import { resolveNavigation } from './router-guard';

const session = (role: UserRole) => ({ role });

describe('resolveNavigation', () => {
  it('permite una ruta pública sin sesión', () => {
    expect(resolveNavigation({ public: true }, null, '/login')).toBe(true);
  });

  it('envía al login con el destino cuando la ruta es privada y no hay sesión', () => {
    expect(resolveNavigation({}, null, '/usuarios?estado=ACTIVE')).toEqual({
      path: '/login',
      query: { redirect: '/usuarios?estado=ACTIVE' },
    });
  });

  it('permite a ADMIN y REVIEWER entrar a usuarios', () => {
    const meta = { roles: ['ADMIN', 'REVIEWER'] as UserRole[] };
    expect(resolveNavigation(meta, session('ADMIN'), '/usuarios')).toBe(true);
    expect(resolveNavigation(meta, session('REVIEWER'), '/usuarios')).toBe(true);
  });

  it('devuelve al inicio a un MEMBER cuando la ruta exige otro rol', () => {
    expect(resolveNavigation({ roles: ['ADMIN', 'REVIEWER'] }, session('MEMBER'), '/usuarios'))
      .toEqual({ path: '/' });
  });

  it('permite una ruta privada sin roles a cualquier sesión', () => {
    expect(resolveNavigation({}, session('MEMBER'), '/paises')).toBe(true);
  });

  it('devuelve al inicio si una ruta con roles se abre sin sesión', () => {
    expect(resolveNavigation({ public: true, roles: ['ADMIN'] }, null, '/reportes'))
      .toEqual({ path: '/' });
  });
});
