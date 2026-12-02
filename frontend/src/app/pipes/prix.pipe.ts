import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formats a price in Tunisian dinars the way it is written locally: 3 decimals (millimes),
 * comma as decimal separator. 12.5 → "12,500 DT".
 */
@Pipe({ name: 'prix' })
export class PrixPipe implements PipeTransform {
  transform(valeur: number | null | undefined): string {
    if (valeur === null || valeur === undefined || Number.isNaN(valeur)) {
      return '';
    }
    return `${valeur.toFixed(3).replace('.', ',')} DT`;
  }
}
