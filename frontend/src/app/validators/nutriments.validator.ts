import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Macros } from '../models/plat.model';

/** Maximum saturated fat in one portion, in grams (house rule: no fried food, no fatty stews). */
export const SATURES_MAX = 5;

/**
 * Validator for the ingredient list of a meal: the macros it gives must respect the house rule
 * of at most SATURES_MAX g of saturated fat per portion.
 * The macros are calculated by AlimentService, which knows the foods: the validator receives the
 * calculation as a function (like nomUniqueValidator), so it stays independent of any service.
 * Set on the FormArray because the result depends on every line.
 *
 * Error: { satureesTropElevees: { valeur, max } }. Nothing to check while the calculation is
 * impossible (a line without food or grams): the line's own errors say what is missing.
 */
export function nutrimentsValidator(calculer: (valeur: unknown) => Macros | null): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const macros = calculer(control.value);
    return macros && macros.graissesSaturees > SATURES_MAX
      ? { satureesTropElevees: { valeur: macros.graissesSaturees, max: SATURES_MAX } }
      : null;
  };
}
