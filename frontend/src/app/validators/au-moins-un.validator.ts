import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * For a FormArray of checkboxes (one boolean per option): at least one must be ticked.
 * Validators.required can't do it: an array of `false` values is not empty, so it passes.
 *
 * Error: { auMoinsUn: true }
 */
export function auMoinsUnValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valeurs = control.value as unknown[];
    return Array.isArray(valeurs) && valeurs.some(Boolean) ? null : { auMoinsUn: true };
  };
}
