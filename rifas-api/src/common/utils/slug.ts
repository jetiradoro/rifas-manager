/**
 * Convierte un texto en un slug apto para URL.
 * Minúsculas, sin acentos, caracteres no alfanuméricos como guiones.
 * @param text Texto original (p. ej. el nombre de la rifa)
 * @returns Slug generado; "rifa" si el resultado queda vacío
 */
export function slugify(text: string): string {
  const slug = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150)
    .replace(/-+$/g, '');
  return slug || 'rifa';
}
