import { Injectable, inject } from '@angular/core';
import { ComposantAjustable, Plat, RoleIngredient } from '../models/plat.model';
import { Apports } from '../models/programme.model';
import { AlimentService } from './aliment.service';

/** Allowed range for an adjusted amount, as a share of the standard portion (half to double). */
export const PORTION_MIN = 0.5;
export const PORTION_MAX = 2;

export interface Bornes {
  min: number;
  max: number;
  /** Step of the − / + buttons: 5 g for small amounts (bread, oats), 10 g otherwise. */
  pas: number;
}

/**
 * Per-patient amounts of a meal's main protein and main carb.
 * A meal's macros are given for its standard portion. For another amount, the difference is
 * added or removed with the ingredient's values per 100 g: 150 g of chicken instead of 100 g adds
 * 50 % of "chicken per 100 g". Everything else in the meal (vegetables, sauce, oil) stays the same.
 */
@Injectable({ providedIn: 'root' })
export class PortionService {
  private readonly alimentService = inject(AlimentService);

  /**
   * The meal's main protein or main carb: the ingredient with that role, with its food's values
   * per 100 g. Undefined if the meal has none (fixed portion) or while the foods are loading.
   */
  composant(plat: Plat, role: RoleIngredient): ComposantAjustable | undefined {
    const ingredient = plat.ingredients.find((i) => i.role === role);
    const aliment = ingredient ? this.alimentService.alimentParId(ingredient.alimentId) : undefined;
    return ingredient && aliment
      ? { ingredient: ingredient.nom, grammes: ingredient.grammes, pour100g: aliment.pour100g.macros }
      : undefined;
  }

  bornes(composant: ComposantAjustable): Bornes {
    const pas = composant.grammes < 60 ? 5 : 10;
    return {
      min: Math.max(pas, this.arrondir(composant.grammes * PORTION_MIN, pas)),
      max: this.arrondir(composant.grammes * PORTION_MAX, pas),
      pas,
    };
  }

  /** Puts an amount back on the step and inside the allowed range. */
  borner(composant: ComposantAjustable, grammes: number): number {
    const { min, max, pas } = this.bornes(composant);
    return Math.min(max, Math.max(min, this.arrondir(grammes, pas)));
  }

  /** Energy and macros of the meal with these amounts (null = standard amount, or none to adjust). */
  apports(plat: Plat, proteine: number | null, glucide: number | null): Apports {
    const resultat: Apports = {
      calories: plat.macros.calories,
      proteines: plat.macros.proteines,
      glucides: plat.macros.glucides,
      lipides: plat.macros.lipides,
    };
    for (const [composant, grammes] of [
      [this.composant(plat, 'proteine'), proteine],
      [this.composant(plat, 'glucide'), glucide],
    ] as const) {
      if (!composant || grammes === null) {
        continue;
      }
      const facteur = (grammes - composant.grammes) / 100;
      for (const cle of Object.keys(resultat) as (keyof Apports)[]) {
        resultat[cle] += facteur * composant.pour100g[cle];
      }
    }
    // Estimates can't go below zero, even if a meal's data is slightly off.
    for (const cle of Object.keys(resultat) as (keyof Apports)[]) {
      resultat[cle] = Math.max(0, resultat[cle]);
    }
    return resultat;
  }

  private arrondir(valeur: number, pas: number): number {
    return Math.round(valeur / pas) * pas;
  }
}
