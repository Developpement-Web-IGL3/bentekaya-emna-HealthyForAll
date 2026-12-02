import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Regime, RegimeCategory, RegimeFilter } from '../models/regime.model';
import { StockageService } from './stockage.service';

@Injectable({ providedIn: 'root' })
export class RegimeService {
  private readonly regimes: Regime[] = [
    {
      id: 'diabete-type-1',
      name: 'Diabète type 1',
      category: 'chronic',
      description: "Glucides comptés au gramme près pour ajuster l'insuline, index glycémique bas.",
      highlight: 'Glucides comptés à chaque repas',
    },
    {
      id: 'diabete-type-2',
      name: 'Diabète type 2',
      category: 'chronic',
      description: 'Moins de glucides et de calories, index glycémique bas, zéro sucre ajouté.',
      highlight: 'Glucides et calories réduits',
    },
    {
      id: 'grossesse',
      name: 'Grossesse',
      category: 'women',
      description: 'Fer, folates, calcium, et option diabète gestationnel.',
      highlight: 'Nutriments clés de la grossesse',
    },
    {
      id: 'post-partum',
      name: 'Post-partum',
      category: 'women',
      description: 'Plats réconfortants pour récupérer : fer, protéines, bonnes graisses.',
      highlight: 'Récupération',
    },
    {
      id: 'menopause',
      name: 'Ménopause',
      category: 'women',
      description: 'Calcium, protéines et IG bas pour les os et la ligne.',
      highlight: 'Os & métabolisme',
    },
  ];

  private readonly filters: RegimeFilter[] = [
    { id: 'all', label: 'Tous les régimes' },
    { id: 'chronic', label: 'Maladies chroniques' },
    { id: 'women', label: 'Femme & maternité' },
  ];

  /**
   * Diet profile the user picked. Shared state: the catalogue sets it, and later the week composer
   * and the order will read it. A signal so every component reading it updates on its own.
   */
  private readonly stockage = inject(StockageService);
  private readonly selectedId = signal<string | null>(this.regimeEnregistre());

  /** Read-only view of the selected diet: components can read it but only `select()` changes it. */
  readonly selected = computed(() => this.getById(this.selectedId()));

  constructor() {
    // Remember the diet between visits (until it is stored on the user's account).
    effect(() => this.stockage.ecrire('regime', this.selectedId()));
  }

  select(id: string | null): void {
    this.selectedId.set(this.getById(id) ? id : null);
  }

  /** Saved diet, ignored if it no longer exists (e.g. a diet removed from the offer). */
  private regimeEnregistre(): string | null {
    const id = this.stockage.lire<string | null>('regime', null);
    return this.getById(id) ? id : null;
  }

  getAll(): Regime[] {
    return this.regimes;
  }

  getById(id: string | null): Regime | undefined {
    return this.regimes.find((regime) => regime.id === id);
  }

  getByCategory(category: RegimeCategory | 'all'): Regime[] {
    return category === 'all'
      ? this.regimes
      : this.regimes.filter((regime) => regime.category === category);
  }

  getFilters(): RegimeFilter[] {
    return this.filters;
  }
}
