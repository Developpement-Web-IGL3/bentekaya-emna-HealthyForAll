import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Custom validator for the weekly budget.
 * Built-in Validators.min/max would cover the range, but not "a price in dinars has at most
 * 3 decimals (millimes)", and we want one error object with the limits for the message.
 *
 * Errors: { budgetInvalide: true } | { budgetTropBas: { min } } | { budgetTropHaut: { max } }
 * An empty value is left to Validators.required.
 */
export function budgetValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valeur = control.value;
    if (valeur === null || valeur === undefined || valeur === '') {
      return null;
    }
    const nombre = Number(valeur);
    // Tolerance because 12.345 * 1000 gives 12345.000000000002 in floating point.
    const plusDeTroisDecimales = Math.abs(Math.round(nombre * 1000) - nombre * 1000) > 1e-6;
    if (!Number.isFinite(nombre) || plusDeTroisDecimales) {
      return { budgetInvalide: true };
    }
    if (nombre < min) {
      return { budgetTropBas: { min } };
    }
    if (nombre > max) {
      return { budgetTropHaut: { max } };
    }
    return null;
  };
}
