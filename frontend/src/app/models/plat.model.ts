/** Meal slot in the day. Values match the API enum (`PETIT_DEJEUNER`…) once it exists, in kebab-case here. */
export type Creneau = 'petit-dejeuner' | 'dejeuner' | 'diner' | 'collation';

export type IndexGlycemique = 'bas' | 'moyen' | 'eleve';

export interface Ingredient {
  nom: string;
  /** Free text so we can write "120 g", "1 c. à soupe", "1 pincée". */
  quantite: string;
}

/** Macronutrients for one portion. Energy in kcal, everything else in grams. */
export interface Macros {
  calories: number;
  proteines: number;
  glucides: number;
  sucres: number;
  fibres: number;
  lipides: number;
  graissesSaturees: number;
}

/** Micronutrients for one portion. Units are given in MICRO_UNITES below. */
export interface Micros {
  sodium: number;
  potassium: number;
  calcium: number;
  fer: number;
  magnesium: number;
  folates: number;
  vitamineC: number;
  vitamineD: number;
}

export interface Plat {
  id: number;
  /** URL-friendly name, unique: used in /plats/:slug instead of the id. */
  slug: string;
  nom: string;
  /** Culinary origin shown on the card: "Tunisienne", "Libanaise", "Healthy"… Free text, display only. */
  cuisine: string;
  description: string;
  /** Price in Tunisian dinars (TND). */
  prix: number;
  /** Portion weight in grams. */
  poids: number;
  creneaux: Creneau[];
  /** Ids of the diets this meal is suitable for (see RegimeService). */
  regimes: string[];
  indexGlycemique: IndexGlycemique;
  ingredients: Ingredient[];
  macros: Macros;
  micros: Micros;
  allergenes: string[];
  /** Why the dietitian chose this dish: one short sentence per benefit. */
  atouts: string[];
}

/** What the admin fills in: the id and the slug are set by PlatService (later by the API). */
export type PlatSaisie = Omit<Plat, 'id' | 'slug'>;

export const IG_VALEURS: IndexGlycemique[] = ['bas', 'moyen', 'eleve'];

export const CRENEAUX: Creneau[] = ['petit-dejeuner', 'dejeuner', 'diner', 'collation'];

export const CRENEAU_LABELS: Record<Creneau, string> = {
  'petit-dejeuner': 'Petit-déjeuner',
  dejeuner: 'Déjeuner',
  diner: 'Dîner',
  collation: 'Collation',
};

/** "Servi au déjeuner" but "servi en collation": the preposition depends on the slot. */
export const CRENEAU_MOMENT: Record<Creneau, string> = {
  'petit-dejeuner': 'au petit-déjeuner',
  dejeuner: 'au déjeuner',
  diner: 'au dîner',
  collation: 'en collation',
};

export const IG_LABELS: Record<IndexGlycemique, string> = {
  bas: 'IG bas',
  moyen: 'IG moyen',
  eleve: 'IG élevé',
};

export const MICRO_LABELS: Record<keyof Micros, string> = {
  sodium: 'Sodium',
  potassium: 'Potassium',
  calcium: 'Calcium',
  fer: 'Fer',
  magnesium: 'Magnésium',
  folates: 'Folates (B9)',
  vitamineC: 'Vitamine C',
  vitamineD: 'Vitamine D',
};

export const MICRO_UNITES: Record<keyof Micros, string> = {
  sodium: 'mg',
  potassium: 'mg',
  calcium: 'mg',
  fer: 'mg',
  magnesium: 'mg',
  folates: 'µg',
  vitamineC: 'mg',
  vitamineD: 'µg',
};
