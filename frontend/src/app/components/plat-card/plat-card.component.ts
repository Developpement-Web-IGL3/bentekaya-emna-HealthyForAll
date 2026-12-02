import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IG_LABELS, Plat } from '../../models/plat.model';
import { PrixPipe } from '../../pipes/prix.pipe';
import { RegimeNomPipe } from '../../pipes/regime-nom.pipe';

/** One meal in a grid. Receives the meal (@Input), links to its page, reports "add" (@Output). */
@Component({
  selector: 'app-plat-card',
  imports: [NgFor, NgIf, RouterLink, PrixPipe, RegimeNomPipe],
  templateUrl: './plat-card.component.html',
  styleUrl: './plat-card.component.scss',
})
export class PlatCardComponent {
  @Input({ required: true }) plat!: Plat;
  /** Diet the user picked: shown first among the tags. */
  @Input() regimeActifId: string | null = null;
  /** Show the "Ajouter à ma semaine" button. */
  @Input() ajoutable = false;

  /** The client wants this meal in their week: the page opens the day picker. */
  @Output() ajouter = new EventEmitter<Plat>();

  readonly igLabels = IG_LABELS;

  /** The selected diet first, then the others, so the card answers "is this for me?" at a glance. */
  get regimesTries(): string[] {
    return [...this.plat.regimes].sort(
      (a, b) => Number(b === this.regimeActifId) - Number(a === this.regimeActifId),
    );
  }
}
