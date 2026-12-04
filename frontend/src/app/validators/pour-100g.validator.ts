import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Group validator for the macros of 100 g of a food: catches typing mistakes before they spread
 * to every meal that uses the food.
 *   - sugars are part of the carbohydrates: sucres ≤ glucides
 *   - saturated fat is part of the fat: graissesSaturees ≤ lipides
 *   - 100 g of food can't hold more than 100 g of protein + carbs + fibre + fat
 * Set on the FormGroup because it compares several fields.
 *
 * Errors: { sucresSuperieursGlucides: true }, { satureesSuperieuresLipides: true },
 *         { plusDe100g: { total } }
 */
export function pour100gValidator(): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const v = groupe.value as Record<string, number | null>;
    const erreurs: ValidationErrors = {};
    if (estNombre(v['sucres']) && estNombre(v['glucides']) && v['sucres'] > v['glucides']) {
      erreurs['sucresSuperieursGlucides'] = true;
    }
    if (estNombre(v['graissesSaturees']) && estNombre(v['lipides']) && v['graissesSaturees'] > v['lipides']) {
      erreurs['satureesSuperieuresLipides'] = true;
    }
    const total = ['proteines', 'glucides', 'fibres', 'lipides']
      .map((k) => v[k])
      .reduce<number>((s, x) => s + (estNombre(x) ? x : 0), 0);
    if (total > 100) {
      erreurs['plusDe100g'] = { total: Math.round(total * 10) / 10 };
    }
    return Object.keys(erreurs).length ? erreurs : null;
  };
}

function estNombre(valeur: number | null | undefined): valeur is number {
  return typeof valeur === 'number' && Number.isFinite(valeur);
}
