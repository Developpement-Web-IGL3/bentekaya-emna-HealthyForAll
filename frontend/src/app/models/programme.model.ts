import { Creneau } from './plat.model';

/**
 * One meal of a patient's week. The same meal can appear once per slot and day; its amount is
 * changed with the portions, not with a quantity.
 */
export interface LigneProgramme {
  /** 0 = Monday … 6 = Sunday. */
  jour: number;
  creneau: Creneau;
  platId: number;
  /** Grams of the main protein for this patient, null if the meal has no adjustable protein. */
  proteine: number | null;
  /** Grams of the main carb for this patient, null if the meal has no adjustable carb. */
  glucide: number | null;
}

/** A weekly meal plan composed by the nutritionist for one patient. */
export interface Programme {
  id: number;
  patientId: number;
  /** Monday of the week, ISO date (YYYY-MM-DD). One plan per patient and week. */
  semaineDu: string;
  lignes: LigneProgramme[];
  creeLe: string;
  modifieLe: string | null;
}

/** Totals of a day (or of one line): energy in kcal, macros in grams. */
export interface Apports {
  calories: number;
  proteines: number;
  glucides: number;
  lipides: number;
}

/** Where a day stands against the patient's targets. */
export type StatutJour = 'vide' | 'cible' | 'ecart';
