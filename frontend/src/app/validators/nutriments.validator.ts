import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Group validator for the macros of a meal: catches typing mistakes that would give wrong
 * information to a diabetic client.
 *   - sugars are part of the carbohydrates, so sucres ≤ glucides
 *   - saturated fat is part of the fat, so graissesSaturees ≤ lipides
 * It is set on the FormGroup (not on one field) because it compares two fields.
 *
 * Errors: { sucresSuperieursGlucides: true } and/or { satureesSuperieuresLipides: true }
 */
export function nutrimentsValidator(): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const v = groupe.value as Record<string, number | null>;
    const erreurs: ValidationErrors = {};
    if (estNombre(v['sucres']) && estNombre(v['glucides']) && v['sucres'] > v['glucides']) {
      erreurs['sucresSuperieursGlucides'] = true;
    }
    if (
      estNombre(v['graissesSaturees']) &&
      estNombre(v['lipides']) &&
      v['graissesSaturees'] > v['lipides']
    ) {
      erreurs['satureesSuperieuresLipides'] = true;
    }
    return Object.keys(erreurs).length ? erreurs : null;
  };
}

function estNombre(valeur: number | null | undefined): valeur is number {
  return typeof valeur === 'number' && Number.isFinite(valeur);
}
