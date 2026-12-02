import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CRENEAUX, Creneau, Plat } from '../models/plat.model';

export interface GroupeCreneau {
  creneau: Creneau;
  plats: Plat[];
}

/** Grams of carbohydrate in one "portion de glucides", the unit used for insulin dosing. */
export const GRAMMES_PAR_PORTION_GLUCIDES = 10;

@Injectable({ providedIn: 'root' })
export class PlatService {
  private readonly http = inject(HttpClient);

  /**
   * Temporary source: a static JSON file served by the Angular app (frontend/public/data).
   * When the FastAPI backend exists, only this URL changes (to `${environment.apiUrl}/plats`),
   * the rest of the service and every component stay the same.
   */
  private readonly url = 'data/plats.json';

  // Private writable signals, exposed read-only: only this service can change the catalogue.
  private readonly _plats = signal<Plat[]>([]);
  private readonly _chargement = signal(true);
  private readonly _erreur = signal<string | null>(null);

  readonly plats = this._plats.asReadonly();
  readonly chargement = this._chargement.asReadonly();
  readonly erreur = this._erreur.asReadonly();

  /** Ids of the diets that have at least one meal, derived from the data rather than hard-coded. */
  readonly regimesDisponibles = computed(
    () => new Set(this._plats().flatMap((plat) => plat.regimes)),
  );

  constructor() {
    // The service is a singleton (providedIn: 'root'), so the file is fetched once per visit.
    this.http.get<Plat[]>(this.url).subscribe({
      next: (plats) => {
        this._plats.set(plats);
        this._chargement.set(false);
      },
      error: () => {
        this._erreur.set('Impossible de charger les plats. Réessayez dans un instant.');
        this._chargement.set(false);
      },
    });
  }

  parRegime(regimeId: string): Plat[] {
    return this._plats().filter((plat) => this.estCompatible(plat, regimeId));
  }

  parSlug(slug: string): Plat | undefined {
    return this._plats().find((plat) => plat.slug === slug);
  }

  estCompatible(plat: Plat, regimeId: string): boolean {
    return plat.regimes.includes(regimeId);
  }

  /** Allergens of the meal that the client excluded (empty list = safe for them). */
  allergenesExclus(plat: Plat, exclus: string[]): string[] {
    return plat.allergenes.filter((allergene) => exclus.includes(allergene));
  }

  /** Meals the client may eat: right diet and none of their excluded allergens. */
  adaptes(regimeId: string, exclus: string[]): Plat[] {
    return this.parRegime(regimeId).filter((plat) => !this.allergenesExclus(plat, exclus).length);
  }

  parId(id: number): Plat | undefined {
    return this._plats().find((plat) => plat.id === id);
  }

  /** Splits a list into one group per slot, in the order of the day. Empty slots are dropped. */
  grouperParCreneau(plats: Plat[]): GroupeCreneau[] {
    return CRENEAUX.map((creneau) => ({
      creneau,
      plats: plats.filter((plat) => plat.creneaux.includes(creneau)),
    })).filter((groupe) => groupe.plats.length > 0);
  }

  /** Carb portions, rounded to the half, for people with diabetes who count carbs. */
  portionsGlucides(plat: Plat): number {
    return Math.round((plat.macros.glucides / GRAMMES_PAR_PORTION_GLUCIDES) * 2) / 2;
  }
}
