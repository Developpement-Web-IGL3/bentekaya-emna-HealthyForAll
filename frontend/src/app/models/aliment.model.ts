/** Family a basic food belongs to, to group the list in "Mon espace". */
export type CategorieAliment =
  | 'legumes'
  | 'fruits'
  | 'viandes-poissons'
  | 'laitiers-oeufs'
  | 'cereales'
  | 'legumineuses'
  | 'noix-graines'
  | 'herbes-epices'
  | 'autres';

/**
 * A basic food the client can say they don't like ("Coriandre", "Poivron"…).
 * The meals' ingredients are free text ("Persil, coriandre, cumin, oignon",
 * "Salade méchouia (poivrons, tomates, ail grillés)"), so a food is found in a meal by keywords.
 */
export interface Aliment {
  id: string;
  nom: string;
  categorie: CategorieAliment;
  /** Lower case, no accents, singular: "pois chiche" also finds "Pois chiches (cuits)". */
  motsCles: string[];
  /** Phrases removed before searching, e.g. "pomme de terre" for the fruit "pomme". */
  sauf?: string[];
}

export const CATEGORIES_ALIMENTS: { id: CategorieAliment; label: string }[] = [
  { id: 'legumes', label: 'Légumes' },
  { id: 'fruits', label: 'Fruits' },
  { id: 'viandes-poissons', label: 'Viandes, poissons, fruits de mer' },
  { id: 'laitiers-oeufs', label: 'Produits laitiers et œufs' },
  { id: 'cereales', label: 'Céréales, pain, féculents' },
  { id: 'legumineuses', label: 'Légumineuses et soja' },
  { id: 'noix-graines', label: 'Fruits à coque et graines' },
  { id: 'herbes-epices', label: 'Herbes et épices' },
  { id: 'autres', label: 'Huiles, sucrants et autres' },
];
