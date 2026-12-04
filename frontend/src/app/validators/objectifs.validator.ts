import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { KCAL_PAR_GRAMME } from '../services/nutrition.service';

/**
 * Group validator for a patient's daily targets: the energy target must match the macros.
 * Protein and carbs give 4 kcal/g, fat 9 kcal/g, so 4·P + 4·G + 9·L must be within `tolerance`
 * (10 % by default) of the calories typed. Catches typos such as 1800 kcal with 300 g of fat.
 * Set on the FormGroup because it compares four fields.
 *
 * Error: { objectifsIncoherents: { calculees } } (the kcal the macros actually give).
 * Missing values are left to Validators.required.
 */
export function objectifsValidator(tolerance = 0.1): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const v = groupe.value as Record<string, number | null>;
    const valeurs = [v['calories'], v['proteines'], v['glucides'], v['lipides']];
    if (!valeurs.every((x) => typeof x === 'number' && Number.isFinite(x)) || !v['calories']) {
      return null;
    }
    const calculees =
      v['proteines']! * KCAL_PAR_GRAMME.proteines +
      v['glucides']! * KCAL_PAR_GRAMME.glucides +
      v['lipides']! * KCAL_PAR_GRAMME.lipides;
    return Math.abs(calculees - v['calories']!) / v['calories']! > tolerance
      ? { objectifsIncoherents: { calculees: Math.round(calculees) } }
      : null;
  };
}
