/**
 * Normalizes text for accent/case-insensitive search: "Pérez" and "perez"
 * must match each other. Must stay in sync with frontend/src/lib/utils/normalize.ts.
 */
export function normalize(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
