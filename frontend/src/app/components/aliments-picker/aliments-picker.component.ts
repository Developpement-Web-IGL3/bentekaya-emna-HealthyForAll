import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { CategorieAliment, FamilleAliment } from '../../models/aliment.model';
import { normaliser } from '../../services/aliment.service';

export interface GroupeAliments {
  id: CategorieAliment;
  label: string;
  aliments: FamilleAliment[];
}

/**
 * Child component of "Mon espace": picks the foods the client doesn't like.
 * It only displays and reports: the list comes in through @Input, every tick goes out through
 * @Output (the new list of ids). The page decides what to do with it (put it in the form).
 * About 100 foods, so they are grouped by family in collapsible sections, with a search box.
 */
@Component({
  selector: 'app-aliments-picker',
  imports: [NgFor, NgIf],
  templateUrl: './aliments-picker.component.html',
  styleUrl: './aliments-picker.component.scss',
})
export class AlimentsPickerComponent {
  @Input({ required: true }) groupes: GroupeAliments[] = [];
  @Input() selection: string[] = [];
  @Output() selectionChange = new EventEmitter<string[]>();

  /** What the client types in the search box: UI state of this component only. */
  readonly recherche = signal('');

  /** The chosen foods, in list order, for the chips at the top. */
  get choisis(): FamilleAliment[] {
    return this.groupes.flatMap((g) => g.aliments).filter((al) => this.selection.includes(al.id));
  }

  /** Groups filtered by the search; empty groups are dropped while searching. */
  get groupesVisibles(): GroupeAliments[] {
    const terme = normaliser(this.recherche());
    if (!terme) {
      return this.groupes;
    }
    return this.groupes
      .map((g) => ({ ...g, aliments: g.aliments.filter((al) => normaliser(al.nom).includes(terme)) }))
      .filter((g) => g.aliments.length);
  }

  chercher(evenement: Event): void {
    this.recherche.set((evenement.target as HTMLInputElement).value);
  }

  estChoisi(id: string): boolean {
    return this.selection.includes(id);
  }

  nombreChoisis(groupe: GroupeAliments): number {
    return groupe.aliments.filter((al) => this.estChoisi(al.id)).length;
  }

  basculer(id: string): void {
    this.selectionChange.emit(
      this.estChoisi(id) ? this.selection.filter((x) => x !== id) : [...this.selection, id],
    );
  }

  trackById(_: number, item: { id: string }): string {
    return item.id;
  }
}
