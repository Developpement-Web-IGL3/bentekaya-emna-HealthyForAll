import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RegimeService } from '../../services/regime.service';
import {
  REGIME_CATEGORY_LABELS,
  Regime,
  RegimeCategory,
  RegimeFilter,
} from '../../models/regime.model';

@Component({
  selector: 'app-specialties',
  imports: [NgFor, NgIf],
  templateUrl: './specialties.component.html',
  styleUrl: './specialties.component.scss',
})
export class SpecialtiesComponent {
  private readonly regimeService = inject(RegimeService);

  readonly filters: RegimeFilter[] = this.regimeService.getFilters();
  readonly categoryLabels = REGIME_CATEGORY_LABELS;

  activeFilter: RegimeCategory | 'all' = 'all';
  regimes: Regime[] = this.regimeService.getAll();

  setFilter(filter: RegimeFilter): void {
    this.activeFilter = filter.id;
    this.regimes = this.regimeService.getByCategory(filter.id);
  }

  trackById(_: number, regime: Regime): string {
    return regime.id;
  }
}
