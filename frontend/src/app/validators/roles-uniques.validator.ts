import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * For the ingredient lines of a meal: at most one "protéine principale" and one "glucide principal",
 * because the nutritionist adjusts *the* main protein and *the* main carb of a meal.
 * Set on the FormArray because it compares the lines with each other.
 *
 * Error: { roleEnDouble: { roles } } with the roles used more than once.
 */
export function rolesUniquesValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const lignes = (control.value ?? []) as { role?: string }[];
    const roles = ['proteine', 'glucide'].filter((r) => lignes.filter((l) => l.role === r).length > 1);
    return roles.length ? { roleEnDouble: { roles } } : null;
  };
}
