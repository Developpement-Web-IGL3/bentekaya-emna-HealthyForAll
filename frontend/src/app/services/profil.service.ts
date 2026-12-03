import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Profil } from '../models/profil.model';
import { RegimeService } from './regime.service';
import { StockageService } from './stockage.service';

@Injectable({ providedIn: 'root' })
export class ProfilService {
  private readonly stockage = inject(StockageService);
  private readonly regimeService = inject(RegimeService);

  // Spread over the defaults: a profile saved before a field existed (alimentsExclus) still loads.
  private readonly _profil = signal<Profil>({
    budget: null,
    allergenes: [],
    alimentsExclus: [],
    ...this.stockage.lire<Partial<Profil>>('profil', {}),
  });

  readonly budget = computed(() => this._profil().budget);
  readonly allergenes = computed(() => this._profil().allergenes);
  readonly alimentsExclus = computed(() => this._profil().alimentsExclus);

  /** The composer needs a diet and a budget: the route guard reads this. */
  readonly complet = computed(() => !!this.regimeService.selected() && this.budget() !== null);

  constructor() {
    // Saves automatically whenever the profile signal changes.
    effect(() => this.stockage.ecrire('profil', this._profil()));
  }

  enregistrer(profil: Profil): void {
    this._profil.set({
      budget: profil.budget,
      allergenes: [...profil.allergenes],
      alimentsExclus: [...profil.alimentsExclus],
    });
  }
}
