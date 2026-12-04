import { Injectable } from '@angular/core';
import { ACTIVITE_FACTEURS, NiveauActivite, Objectifs, Sexe } from '../models/patient.model';
import { Apports, StatutJour } from '../models/programme.model';

/** A day is "on target" when energy and each macro are within 10 % of the target. */
export const TOLERANCE = 0.1;

/** kcal per gram (Atwater factors). */
export const KCAL_PAR_GRAMME = { proteines: 4, glucides: 4, lipides: 9 } as const;

export interface Mesures {
  sexe: Sexe;
  age: number;
  taille: number;
  poids: number;
  activite: NiveauActivite;
  regimes: string[];
}

export type CategorieImc = 'maigreur' | 'normal' | 'surpoids' | 'obesite';

export const CATEGORIE_IMC_LABELS: Record<CategorieImc, string> = {
  maigreur: 'Maigreur',
  normal: 'Corpulence normale',
  surpoids: 'Surpoids',
  obesite: 'Obésité',
};

/**
 * Nutrition formulas used by the nutritionist space. They only make a *proposal*: the
 * nutritionist always decides the final targets and can change every number.
 */
@Injectable({ providedIn: 'root' })
export class NutritionService {
  /** Body mass index: weight (kg) / height (m)², one decimal. */
  imc(poids: number, taille: number): number {
    const metres = taille / 100;
    return Math.round((poids / (metres * metres)) * 10) / 10;
  }

  categorieImc(imc: number): CategorieImc {
    if (imc < 18.5) return 'maigreur';
    if (imc < 25) return 'normal';
    if (imc < 30) return 'surpoids';
    return 'obesite';
  }

  /** Basal metabolic rate, Mifflin-St Jeor equation (kcal/day). */
  metabolismeBase(m: Pick<Mesures, 'sexe' | 'age' | 'taille' | 'poids'>): number {
    return 10 * m.poids + 6.25 * m.taille - 5 * m.age + (m.sexe === 'homme' ? 5 : -161);
  }

  /**
   * Suggested daily targets:
   *   - energy = basal rate × activity factor; +300 kcal during pregnancy;
   *     −15 % if BMI ≥ 25 (gradual weight loss), never during pregnancy or below 1200/1500 kcal;
   *   - protein = 1.2 g per kg (weight capped at a BMI of 25, so overweight doesn't inflate it);
   *   - carbs = 40 % of energy with diabetes, 45 % otherwise;
   *   - fat = the rest of the energy.
   */
  proposerObjectifs(m: Mesures): Objectifs {
    const imc = this.imc(m.poids, m.taille);
    const grossesse = m.regimes.includes('grossesse');
    let calories = this.metabolismeBase(m) * ACTIVITE_FACTEURS[m.activite];
    if (grossesse) {
      calories += 300;
    } else if (imc >= 25) {
      calories *= 0.85;
    }
    calories = Math.max(m.sexe === 'homme' ? 1500 : 1200, Math.round(calories / 10) * 10);

    const metres = m.taille / 100;
    const poidsReference = Math.min(m.poids, 25 * metres * metres);
    const proteines = Math.round(1.2 * poidsReference);
    const diabete = m.regimes.some((r) => r.startsWith('diabete'));
    const glucides = Math.round((calories * (diabete ? 0.4 : 0.45)) / KCAL_PAR_GRAMME.glucides);
    const reste = calories - proteines * KCAL_PAR_GRAMME.proteines - glucides * KCAL_PAR_GRAMME.glucides;
    const lipides = Math.max(0, Math.round(reste / KCAL_PAR_GRAMME.lipides));
    return { calories, proteines, glucides, lipides };
  }

  /** Energy given by the macros: 4 kcal/g of protein and carbs, 9 kcal/g of fat. */
  caloriesDesMacros(a: Pick<Apports, 'proteines' | 'glucides' | 'lipides'>): number {
    return (
      a.proteines * KCAL_PAR_GRAMME.proteines +
      a.glucides * KCAL_PAR_GRAMME.glucides +
      a.lipides * KCAL_PAR_GRAMME.lipides
    );
  }

  /** Share of the energy target brought by one macro, in %. */
  pourcentageEnergie(grammes: number, macro: keyof typeof KCAL_PAR_GRAMME, calories: number): number {
    return calories > 0 ? Math.round((grammes * KCAL_PAR_GRAMME[macro] * 100) / calories) : 0;
  }

  /** Relative gap to the target: −0.12 = 12 % below. */
  ecart(valeur: number, cible: number): number {
    return cible > 0 ? (valeur - cible) / cible : 0;
  }

  dansLaCible(valeur: number, cible: number): boolean {
    return Math.abs(this.ecart(valeur, cible)) <= TOLERANCE;
  }

  statutJour(apports: Apports, objectifs: Objectifs, nombrePlats: number): StatutJour {
    if (!nombrePlats) {
      return 'vide';
    }
    const ok = (Object.keys(objectifs) as (keyof Objectifs)[]).every((cle) =>
      this.dansLaCible(apports[cle], objectifs[cle]),
    );
    return ok ? 'cible' : 'ecart';
  }
}
