import { Pipe, PipeTransform, inject } from '@angular/core';
import { RegimeService } from '../services/regime.service';

/** Turns a diet id ("diabete-type-1") into its display name ("Diabète type 1"). */
@Pipe({ name: 'regimeNom' })
export class RegimeNomPipe implements PipeTransform {
  private readonly regimeService = inject(RegimeService);

  transform(id: string): string {
    return this.regimeService.getById(id)?.name ?? id;
  }
}
