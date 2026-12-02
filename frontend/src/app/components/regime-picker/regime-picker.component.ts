import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor } from '@angular/common';
import { Regime } from '../../models/regime.model';

/**
 * Presentational component: it does not know where diets come from or what happens on selection.
 * The parent passes the list (@Input) and is told which one was clicked (@Output).
 */
@Component({
  selector: 'app-regime-picker',
  imports: [NgFor],
  templateUrl: './regime-picker.component.html',
  styleUrl: './regime-picker.component.scss',
})
export class RegimePickerComponent {
  @Input({ required: true }) regimes: Regime[] = [];
  @Input() selectedId: string | null = null;
  @Input() label = 'Choisir un régime';

  @Output() selectedChange = new EventEmitter<string>();

  choisir(regime: Regime): void {
    this.selectedChange.emit(regime.id);
  }

  trackById(_: number, regime: Regime): string {
    return regime.id;
  }
}
