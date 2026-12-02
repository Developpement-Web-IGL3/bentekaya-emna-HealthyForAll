import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { CRENEAU_LABELS, CRENEAU_MOMENT, Creneau, Plat } from '../../models/plat.model';
import { JourSemaine } from '../../services/plan-semaine.service';
import { PrixPipe } from '../../pipes/prix.pipe';

export interface ChoixAjout {
  jour: number;
  creneau: Creneau;
}

/**
 * "Add to my week" dialog: the client picks the day (and the meal slot if the dish fits several).
 * Presentational: it opens when `plat` is set, emits `confirmer` with the choice and `fermer` when
 * closed. The page that hosts it calls PlanSemaineService, which applies the rules.
 *
 * Uses the native <dialog> element: showModal() traps focus, Esc closes it, and the browser
 * returns focus to the button that opened it.
 */
@Component({
  selector: 'app-ajout-semaine',
  imports: [NgFor, NgIf, DatePipe, PrixPipe],
  templateUrl: './ajout-semaine.component.html',
  styleUrl: './ajout-semaine.component.scss',
})
export class AjoutSemaineComponent implements OnChanges {
  /** The meal to add. Setting it opens the dialog; null keeps it closed. */
  @Input() plat: Plat | null = null;
  @Input({ required: true }) jours: JourSemaine[] = [];
  @Input() restant = 0;
  /** Pre-selection, e.g. when the client comes from Tuesday lunch in the composer. */
  @Input() jourInitial = 0;
  @Input() creneauInitial: Creneau | null = null;

  @Output() confirmer = new EventEmitter<ChoixAjout>();
  @Output() fermer = new EventEmitter<void>();

  @ViewChild('dialog') dialog?: ElementRef<HTMLDialogElement>;

  readonly creneauLabels = CRENEAU_LABELS;
  readonly creneauMoments = CRENEAU_MOMENT;
  jour = 0;
  creneau: Creneau = 'dejeuner';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['plat'] && this.plat) {
      this.jour = this.jourInitial;
      this.creneau =
        this.creneauInitial && this.plat.creneaux.includes(this.creneauInitial)
          ? this.creneauInitial
          : this.plat.creneaux[0];
      // Wait for the view to be ready (the dialog element exists after the first render).
      queueMicrotask(() => {
        const dialog = this.dialog?.nativeElement;
        if (dialog && !dialog.open) {
          dialog.showModal();
        }
      });
    }
  }

  get rentre(): boolean {
    return !!this.plat && Math.round(this.plat.prix * 1000) <= Math.round(this.restant * 1000);
  }

  valider(event: Event): void {
    event.preventDefault();
    this.confirmer.emit({ jour: this.jour, creneau: this.creneau });
    this.dialog?.nativeElement.close(); // triggers (close) → fermer
  }

  annuler(): void {
    this.dialog?.nativeElement.close();
  }
}
