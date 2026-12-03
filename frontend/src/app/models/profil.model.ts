/** What the client sets in "Mon espace". The diet itself lives in RegimeService (shared with the catalogue). */
export interface Profil {
  /** Weekly budget in TND, null until the client sets it. */
  budget: number | null;
  /** Allergens to exclude: meals containing any of them are never shown or accepted. */
  allergenes: string[];
  /** Ids of the foods the client doesn't like (see AlimentService): those meals are not offered. */
  alimentsExclus: string[];
}

/** Fixed list the client picks from. Same spelling as the `allergenes` field of the meals. */
export const ALLERGENES: string[] = [
  'gluten',
  'lait',
  'œufs',
  'fruits à coque',
  'arachides',
  'poisson',
  'crustacés',
  'soja',
  'sésame',
  'céleri',
  'moutarde',
];

export const BUDGET_MIN = 20;
export const BUDGET_MAX = 1500;
