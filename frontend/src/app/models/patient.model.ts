export type Sexe = 'femme' | 'homme';

export type NiveauActivite = 'sedentaire' | 'leger' | 'modere' | 'actif';

/** Daily targets set by the nutritionist: energy in kcal, macros in grams. */
export interface Objectifs {
  calories: number;
  proteines: number;
  glucides: number;
  lipides: number;
}

/** A person followed by the nutritionist. */
export interface Patient {
  id: number;
  prenom: string;
  nom: string;
  sexe: Sexe;
  age: number;
  /** Height in cm. */
  taille: number;
  /** Weight in kg. */
  poids: number;
  activite: NiveauActivite;
  /** Ids of the diets that apply (see RegimeService): a meal must suit every one of them. */
  regimes: string[];
  /** Other conditions, treatments, remarks: free text, for the nutritionist only. */
  notes: string;
  /** Same list as the client profile (ALLERGENES): never served. */
  allergenes: string[];
  /** Ids of disliked foods (see AlimentService): not offered when composing. */
  alimentsExclus: string[];
  objectifs: Objectifs;
  /** ISO date-times. */
  creeLe: string;
  modifieLe: string | null;
}

/** What the nutritionist fills in: id and dates are set by PatientService. */
export type PatientSaisie = Omit<Patient, 'id' | 'creeLe' | 'modifieLe'>;

export const SEXE_LABELS: Record<Sexe, string> = {
  femme: 'Femme',
  homme: 'Homme',
};

export const ACTIVITE_LABELS: Record<NiveauActivite, string> = {
  sedentaire: 'Sédentaire (peu ou pas de sport)',
  leger: 'Légère (1 à 3 séances par semaine)',
  modere: 'Modérée (3 à 5 séances par semaine)',
  actif: 'Active (6 séances ou plus, travail physique)',
};

/** Physical activity factors applied to the basal metabolic rate (FAO/OMS values). */
export const ACTIVITE_FACTEURS: Record<NiveauActivite, number> = {
  sedentaire: 1.2,
  leger: 1.375,
  modere: 1.55,
  actif: 1.725,
};

export const NIVEAUX_ACTIVITE = Object.keys(ACTIVITE_LABELS) as NiveauActivite[];
