export const CONTINENTS = ['América', 'Europa', 'Asia', 'África', 'Oceanía', 'Antártida'] as const;
export const DEMOCRACY_TYPES = [
  'Presidencialista',
  'Parlamentaria',
  'Semipresidencialista',
  'Monarquía constitucional',
  'Unipartidista',
  'Otra',
] as const;

export type ContinentName = typeof CONTINENTS[number];
export type DemocracyTypeName = typeof DEMOCRACY_TYPES[number];
