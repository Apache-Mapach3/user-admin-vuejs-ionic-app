import { describe, expect, it } from 'vitest';
import { DomainError } from '../exceptions/errors';
import { UserEmail, UserId, UserName, UserPassword } from './user-values';

describe('UserId', () => {
  it('recorta el identificador', () => {
    expect(new UserId('  abc-123  ').value).toBe('abc-123');
  });

  it('rechaza un identificador vacío', () => {
    expect(() => new UserId('   ')).toThrow(DomainError);
  });
});

describe('UserName', () => {
  it('recorta un nombre válido', () => {
    expect(new UserName('  Ana  ').value).toBe('Ana');
  });

  it('rechaza un nombre de menos de 3 caracteres', () => {
    expect(() => new UserName('Al')).toThrow(DomainError);
  });
});

describe('UserEmail', () => {
  it('normaliza el correo a minúsculas y sin espacios', () => {
    expect(new UserEmail('  USER@Example.COM ').value).toBe('user@example.com');
  });

  it('rechaza un correo inválido', () => {
    expect(() => new UserEmail('usuario.example.com')).toThrow(DomainError);
    expect(() => new UserEmail('usuario@example')).toThrow(DomainError);
  });
});

describe('UserPassword', () => {
  it('acepta una contraseña de 8 caracteres', () => {
    expect(new UserPassword('12345678').value).toBe('12345678');
  });

  it('rechaza una contraseña de menos de 8 caracteres', () => {
    expect(() => new UserPassword('1234567')).toThrow(DomainError);
  });
});
