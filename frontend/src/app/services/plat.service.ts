import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CRENEAUX, Creneau, Plat, PlatSaisie } from '../models/plat.model';
import { AlimentService, normaliser } from './aliment.service';
import { CommandeService } from './commande.service';
import { StockageService } from './stockage.service';

export interface GroupeCreneau {
  creneau: Creneau;
  plats: Plat[];
}

/** Grams of carbohydrate in one "portion de glucides", the unit used for insulin dosing. */
export const GRAMMES_PAR_PORTION_GLUCIDES = 10;

/**
 * The meal catalogue: read by everyone, created / changed / deleted by the admin.
 *
 * Until the API exists, the catalogue comes from a static JSON file. As soon as the admin changes
 * it, the whole list is saved in localStorage (key `hfa.plats`) and read from there on the next
 * visit, so the changes survive a reload. When the FastAPI backend exists, each method becomes an
 * HttpClient call (GET/POST/PUT/DELETE /api/plats) and only this service changes.
 */
@Injectable({ providedIn: 'root' })
export class PlatService {
  private readonly http = inject(HttpClient);
  private readonly stockage = inject(StockageService);
  private readonly commandeService = inject(CommandeService);
  private readonly alimentService = inject(AlimentService);

  /** Temporary source, served by the Angular app (frontend/public/data). */
  private readonly url = 'data/plats.json';
  private readonly cle = 'plats';

  // Private writable signals, exposed read-only: only this service can change the catalogue.
  private readonly _plats = signal<Plat[]>([]);
  private readonly _chargement = signal(true);
  private readonly _erreur = signal<string | null>(null);
  private readonly _modifie = signal(false);

  readonly plats = this._plats.asReadonly();
  readonly chargement = this._chargement.asReadonly();
  readonly erreur = this._erreur.asReadonly();
  /** True when the admin changed the catalogue (it no longer matches the JSON file). */
  readonly modifie = this._modifie.asReadonly();

  /** Ids of the diets that have at least one meal, derived from the data rather than hard-coded. */
  readonly regimesDisponibles = computed(
    () => new Set(this._plats().flatMap((plat) => plat.regimes)),
  );

  /** Cuisines already used, suggested in the admin form so the spelling stays consistent. */
  readonly cuisines = computed(() =>
    [...new Set(this._plats().map((plat) => plat.cuisine))].sort((a, b) => a.localeCompare(b, 'fr')),
  );

  constructor() {
    const enregistres = this.stockage.lire<Plat[] | null>(this.cle, null);
    if (enregistres) {
      this._plats.set(enregistres);
      this._modifie.set(true);
      this._chargement.set(false);
    } else {
      this.chargerFichier();
    }
  }

  // ------------------------------------------------------------------ Read

  parRegime(regimeId: string): Plat[] {
    return this._plats().filter((plat) => this.estCompatible(plat, regimeId));
  }

  parSlug(slug: string): Plat | undefined {
    return this._plats().find((plat) => plat.slug === slug);
  }

  parId(id: number): Plat | undefined {
    return this._plats().find((plat) => plat.id === id);
  }

  estCompatible(plat: Plat, regimeId: string): boolean {
    return plat.regimes.includes(regimeId);
  }

  /** Allergens of the meal that the client excluded (empty list = safe for them). */
  allergenesExclus(plat: Plat, exclus: string[]): string[] {
    return plat.allergenes.filter((allergene) => exclus.includes(allergene));
  }

  /** Names of the foods the client doesn't like that this meal contains. */
  alimentsNonAimes(plat: Plat, alimentsExclus: string[]): string[] {
    return this.alimentService.presentsDans(plat, alimentsExclus).map((al) => al.nom);
  }

  /**
   * Meals the client may eat: right diet, none of their excluded allergens (health)
   * and none of the foods they don't like (taste).
   */
  adaptes(regimeId: string, exclus: string[], alimentsExclus: string[] = []): Plat[] {
    return this.parRegime(regimeId).filter(
      (plat) =>
        !this.allergenesExclus(plat, exclus).length &&
        !this.alimentService.presentsDans(plat, alimentsExclus).length,
    );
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

  /** Is this name free? Compared without case or accents ("Salade" = "salade"). */
  nomDisponible(nom: string, saufId: number | null = null): boolean {
    const cherche = normaliser(nom);
    return !this._plats().some((plat) => plat.id !== saufId && normaliser(plat.nom) === cherche);
  }

  // ------------------------------------------------------------------ Admin: create, update, delete

  creer(saisie: PlatSaisie): Plat {
    this.verifierNom(saisie.nom, null);
    const plat: Plat = {
      ...this.copier(saisie),
      id: Math.max(0, ...this._plats().map((p) => p.id)) + 1,
      slug: this.slugUnique(saisie.nom),
    };
    this.enregistrer([...this._plats(), plat]);
    return plat;
  }

  /**
   * The slug is kept: it is the meal's URL, and changing it would break links already shared.
   * Orders keep the price they were placed at (LigneCommande.prixUnitaire), so a new price only
   * applies to future orders.
   */
  modifier(id: number, saisie: PlatSaisie): Plat {
    const actuel = this.exiger(id);
    this.verifierNom(saisie.nom, id);
    const plat: Plat = { ...this.copier(saisie), id, slug: actuel.slug };
    this.enregistrer(this._plats().map((p) => (p.id === id ? plat : p)));
    return plat;
  }

  /** Business rule: a meal in an order still to deliver can't be deleted (the kitchen needs it). */
  peutSupprimer(id: number): boolean {
    return !this.commandeService
      .commandes()
      .some((c) => c.statut === 'validee' && c.lignes.some((l) => l.platId === id));
  }

  supprimer(id: number): void {
    const plat = this.exiger(id);
    if (!this.peutSupprimer(id)) {
      throw new Error(`« ${plat.nom} » fait partie d'une commande à livrer : il ne peut pas être supprimé.`);
    }
    this.enregistrer(this._plats().filter((p) => p.id !== id));
  }

  /** Drops the admin's changes and goes back to the original catalogue (demo helper). */
  reinitialiser(): void {
    this.stockage.effacer(this.cle);
    this._modifie.set(false);
    this.chargerFichier();
  }

  // ------------------------------------------------------------------ Internals

  private chargerFichier(): void {
    this._chargement.set(true);
    this._erreur.set(null);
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

  private enregistrer(plats: Plat[]): void {
    this._plats.set(plats);
    this._modifie.set(true);
    this.stockage.ecrire(this.cle, plats);
  }

  private exiger(id: number): Plat {
    const plat = this.parId(id);
    if (!plat) {
      throw new Error('Plat introuvable.');
    }
    return plat;
  }

  /** The form also checks this; the service checks again because it is the one that owns the rule. */
  private verifierNom(nom: string, saufId: number | null): void {
    if (!this.nomDisponible(nom, saufId)) {
      throw new Error(`Un plat s'appelle déjà « ${nom.trim()} ».`);
    }
  }

  /** "Salade méchouia allégée" → "salade-mechouia-allegee", with -2, -3… if already taken. */
  private slugUnique(nom: string): string {
    const base = normaliser(nom).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'plat';
    const pris = new Set(this._plats().map((p) => p.slug));
    let slug = base;
    for (let n = 2; pris.has(slug); n++) {
      slug = `${base}-${n}`;
    }
    return slug;
  }

  /** Deep copy so the stored meal never shares arrays with the form value. */
  private copier(saisie: PlatSaisie): PlatSaisie {
    return {
      ...saisie,
      nom: saisie.nom.trim(),
      cuisine: saisie.cuisine.trim(),
      description: saisie.description.trim(),
      creneaux: [...saisie.creneaux],
      regimes: [...saisie.regimes],
      allergenes: [...saisie.allergenes],
      ingredients: saisie.ingredients.map((i) => ({ nom: i.nom.trim(), quantite: i.quantite.trim() })),
      atouts: saisie.atouts.map((a) => a.trim()),
      macros: { ...saisie.macros },
      micros: { ...saisie.micros },
    };
  }
}
