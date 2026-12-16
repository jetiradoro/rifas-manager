import { slugify } from './slug';

describe('slugify', () => {
  it('convierte a minúsculas, quita acentos y usa guiones', () => {
    expect(slugify('Rifa Navidad 2026')).toBe('rifa-navidad-2026');
    expect(slugify('  ¡Sorteo Ñandú & Café!  ')).toBe('sorteo-nandu-cafe');
  });

  it('devuelve "rifa" si queda vacío', () => {
    expect(slugify('***')).toBe('rifa');
  });
});
