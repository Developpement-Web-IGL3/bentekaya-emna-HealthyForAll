import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Two meals can't have the same name (it would also give the same URL).
 * The check itself belongs to the service (`PlatService.nomDisponible`), which knows the catalogue:
 * the validator only receives it as a function, so it stays independent of any service and easy to test.
 *
 * Error: { nomPris: true }. An empty value is left to Validators.required.
 */
export function nomUniqueValidator(estDisponible: (nom: string) => boolean): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const nom = (control.value ?? '') as string;
    if (!nom.trim()) {
      return null;
    }
    return estDisponible(nom) ? null : { nomPris: true };
  };
}
