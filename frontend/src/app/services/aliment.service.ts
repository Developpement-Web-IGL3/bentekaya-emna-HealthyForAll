import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Aliment,
  AlimentSaisie,
  CATEGORIES_ALIMENTS,
  CategorieAliment,
  FamilleAliment,
  Nutriments,
} from '../models/aliment.model';
import { Ingredient, MACROS_CLES, MICROS_CLES, Macros, Micros, Plat } from '../models/plat.model';
import { StockageService } from './stockage.service';

const f = (categorie: CategorieAliment, id: string, nom: string): FamilleAliment => ({ id, nom, categorie });

/**
 * What a person can say they don't like. Reference data, like the diets in RegimeService.
 * Every family below is used by at least one food of aliments.json, except "Noix de coco" and
 * "Fromage râpé", kept because people may still exclude them.
 */
const FAMILLES: FamilleAliment[] = [
  f('legumes', 'tomate', 'Tomate'),
  f('legumes', 'concombre', 'Concombre'),
  f('legumes', 'poivron', 'Poivron'),
  f('legumes', 'oignon', 'Oignon'),
  f('legumes', 'ail', 'Ail'),
  f('legumes', 'carotte', 'Carotte'),
  f('legumes', 'courgette', 'Courgette'),
  f('legumes', 'aubergine', 'Aubergine'),
  f('legumes', 'chou', 'Chou (rouge, kale…)'),
  f('legumes', 'chou-fleur', 'Chou-fleur'),
  f('legumes', 'epinard', 'Épinards'),
  f('legumes', 'brocoli', 'Brocoli'),
  f('legumes', 'fenouil', 'Fenouil'),
  f('legumes', 'navet', 'Navet'),
  f('legumes', 'celeri', 'Céleri'),
  f('legumes', 'radis', 'Radis'),
  f('legumes', 'betterave', 'Betterave'),
  f('legumes', 'roquette', 'Roquette'),
  f('legumes', 'salade-verte', 'Salade verte'),
  f('legumes', 'pois-gourmand', 'Pois gourmands'),
  f('legumes', 'patate-douce', 'Patate douce'),
  f('legumes', 'pomme-de-terre', 'Pomme de terre'),
  f('legumes', 'avocat', 'Avocat'),
  f('legumes', 'olive', 'Olives'),
  f('legumes', 'algue', 'Algues'),

  f('fruits', 'citron', 'Citron'),
  f('fruits', 'orange', 'Orange'),
  f('fruits', 'pomme', 'Pomme'),
  f('fruits', 'banane', 'Banane'),
  f('fruits', 'kiwi', 'Kiwi'),
  f('fruits', 'mangue', 'Mangue'),
  f('fruits', 'fruits-rouges', 'Fruits rouges'),
  f('fruits', 'datte', 'Dattes'),
  f('fruits', 'coco', 'Noix de coco'),

  f('viandes-poissons', 'poulet', 'Poulet'),
  f('viandes-poissons', 'dinde', 'Dinde'),
  f('viandes-poissons', 'boeuf', 'Bœuf'),
  f('viandes-poissons', 'daurade', 'Daurade'),
  f('viandes-poissons', 'loup', 'Loup (bar)'),
  f('viandes-poissons', 'saumon', 'Saumon'),
  f('viandes-poissons', 'sardine', 'Sardines'),
  f('viandes-poissons', 'crevette', 'Crevettes'),

  f('laitiers-oeufs', 'oeuf', 'Œufs'),
  f('laitiers-oeufs', 'lait', 'Lait'),
  f('laitiers-oeufs', 'lben', 'Lben'),
  f('laitiers-oeufs', 'yaourt', 'Yaourt et skyr'),
  f('laitiers-oeufs', 'fromage-blanc', 'Fromage blanc'),
  f('laitiers-oeufs', 'feta', 'Feta'),
  f('laitiers-oeufs', 'ricotta', 'Ricotta'),
  f('laitiers-oeufs', 'parmesan', 'Parmesan'),
  f('laitiers-oeufs', 'fromage-rape', 'Fromage râpé'),

  f('cereales', 'avoine', 'Avoine'),
  f('cereales', 'orge', 'Orge'),
  f('cereales', 'pain', 'Pain'),
  f('cereales', 'pates', 'Pâtes et nouilles'),
  f('cereales', 'boulgour', 'Boulgour'),
  f('cereales', 'frik', 'Frik (blé vert)'),
  f('cereales', 'riz', 'Riz'),
  f('cereales', 'quinoa', 'Quinoa'),

  f('legumineuses', 'pois-chiche', 'Pois chiches'),
  f('legumineuses', 'lentille', 'Lentilles'),
  f('legumineuses', 'haricot', 'Haricots (blancs, rouges, noirs)'),
  f('legumineuses', 'feve', 'Fèves'),
  f('legumineuses', 'soja', 'Soja, tofu, edamame'),

  f('noix-graines', 'amande', 'Amandes'),
  f('noix-graines', 'noix', 'Noix'),
  f('noix-graines', 'noisette', 'Noisettes'),
  f('noix-graines', 'sesame', 'Sésame et tahini'),
  f('noix-graines', 'chia', 'Graines de chia'),
  f('noix-graines', 'lin', 'Graines de lin'),
  f('noix-graines', 'courge', 'Graines de courge'),

  f('herbes-epices', 'persil', 'Persil'),
  f('herbes-epices', 'coriandre', 'Coriandre'),
  f('herbes-epices', 'menthe', 'Menthe'),
  f('herbes-epices', 'basilic', 'Basilic'),
  f('herbes-epices', 'thym', 'Thym'),
  f('herbes-epices', 'romarin', 'Romarin'),
  f('herbes-epices', 'origan', 'Origan'),
  f('herbes-epices', 'laurier', 'Laurier'),
  f('herbes-epices', 'cumin', 'Cumin'),
  f('herbes-epices', 'paprika', 'Paprika'),
  f('herbes-epices', 'curcuma', 'Curcuma'),
  f('herbes-epices', 'gingembre', 'Gingembre'),
  f('herbes-epices', 'cannelle', 'Cannelle'),
  f('herbes-epices', 'carvi', 'Carvi'),
  f('herbes-epices', 'harissa', 'Harissa et piment'),
  f('herbes-epices', 'garam-masala', 'Garam masala'),
  f('herbes-epices', 'fenugrec', 'Fenugrec'),
  f('herbes-epices', 'anis', 'Anis'),
  f('herbes-epices', 'sumac', 'Sumac'),
  f('herbes-epices', 'tabel', 'Tabel'),
  f('herbes-epices', 'vanille', 'Vanille'),
  f('herbes-epices', 'fleur-oranger', "Fleur d'oranger"),

  f('autres', 'huile-olive', "Huile d'olive"),
  f('autres', 'chocolat', 'Chocolat et cacao'),
  f('autres', 'erythritol', 'Érythritol (édulcorant)'),
  f('autres', 'levure', 'Levure'),
];

/** Grams-and-decimals display rule: integers for kcal and most micros, one decimal for the rest. */
const UNE_DECIMALE = new Set<string>(['proteines', 'glucides', 'sucres', 'fibres', 'lipides', 'graissesSaturees', 'fer', 'vitamineD']);

function arrondir(cle: string, valeur: number): number {
  return UNE_DECIMALE.has(cle) ? Math.round(valeur * 10) / 10 : Math.round(valeur);
}

/** Lower case, no accents, œ → oe, single spaces: "  Bœuf  Haché" → "boeuf hache". */
export function normaliser(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Foods and their nutrition values (the `Aliment` entity), and the families people can dislike.
 *
 * Until the API exists the foods come from a static JSON file. As soon as the admin adds or
 * changes one, the whole list is saved in localStorage (key `hfa.aliments`) and read from there,
 * like the meals. With the API: GET/POST/PUT/DELETE /api/aliments, and only this service changes.
 * Values per 100 g are estimates in the spirit of the Ciqual table (ANSES) and USDA FoodData
 * Central, to be checked against Ciqual.
 *
 * Saving or deleting a food affects the meals that use it, so pages go through PlatService
 * (enregistrerAliment / supprimerAliment), which calls the methods below and recalculates the meals.
 */
@Injectable({ providedIn: 'root' })
export class AlimentService {
  private readonly http = inject(HttpClient);
  private readonly stockage = inject(StockageService);
  private readonly url = 'data/aliments.json';
  private readonly cle = 'aliments';

  private readonly familles = [...FAMILLES].sort((x, y) => x.nom.localeCompare(y.nom, 'fr'));

  private readonly _aliments = signal<Aliment[]>([]);
  private readonly _chargement = signal(true);
  private readonly _modifie = signal(false);

  /** Foods sorted by name. */
  readonly aliments = this._aliments.asReadonly();
  readonly chargement = this._chargement.asReadonly();
  /** True when the admin changed the list (it no longer matches aliments.json). */
  readonly modifie = this._modifie.asReadonly();

  private readonly index = computed(() => new Map(this._aliments().map((al) => [al.id, al])));

  /** Foods grouped for a drop-down (one <optgroup> per category). */
  readonly alimentsParCategorie = computed(() =>
    CATEGORIES_ALIMENTS.map((c) => ({ ...c, aliments: this._aliments().filter((al) => al.categorie === c.id) }))
      .filter((g) => g.aliments.length),
  );

  constructor() {
    const enregistres = this.stockage.lire<Aliment[] | null>(this.cle, null);
    if (enregistres) {
      this._aliments.set(this.trier(enregistres));
      this._modifie.set(true);
      this._chargement.set(false);
      return;
    }
    this.http.get<Aliment[]>(this.url).subscribe({
      next: (aliments) => {
        this._aliments.set(this.trier(aliments));
        this._chargement.set(false);
      },
      error: () => this._chargement.set(false),
    });
  }

  // ------------------------------------------------------------------ Admin: create, update, delete

  /** Is this name free? Compared without case or accents ("Épinards" = "epinards"). */
  nomDisponible(nom: string, saufId: string | null = null): boolean {
    const cherche = normaliser(nom);
    return !this._aliments().some((al) => al.id !== saufId && normaliser(al.nom) === cherche);
  }

  /** The id is made from the name ("Lentilles corail crues" → "lentilles-corail-crues") and never changes. */
  creer(saisie: AlimentSaisie): Aliment {
    this.verifier(saisie, null);
    const aliment: Aliment = { ...this.copier(saisie), id: this.idUnique(saisie.nom) };
    this.enregistrer([...this._aliments(), aliment]);
    return aliment;
  }

  modifier(id: string, saisie: AlimentSaisie): Aliment {
    if (!this.alimentParId(id)) {
      throw new Error('Aliment introuvable.');
    }
    this.verifier(saisie, id);
    const aliment: Aliment = { ...this.copier(saisie), id };
    this.enregistrer(this._aliments().map((al) => (al.id === id ? aliment : al)));
    return aliment;
  }

  /** Only through PlatService.supprimerAliment, which first checks that no meal uses the food. */
  supprimer(id: string): void {
    this.enregistrer(this._aliments().filter((al) => al.id !== id));
  }

  private verifier(saisie: AlimentSaisie, saufId: string | null): void {
    if (!this.nomDisponible(saisie.nom, saufId)) {
      throw new Error(`Un aliment s'appelle déjà « ${saisie.nom.trim()} ».`);
    }
    const inconnues = saisie.familles.filter((id) => !this.familleParId(id));
    if (inconnues.length) {
      throw new Error(`Familles inconnues : ${inconnues.join(', ')}.`);
    }
  }

  private enregistrer(aliments: Aliment[]): void {
    this._aliments.set(this.trier(aliments));
    this._modifie.set(true);
    this.stockage.ecrire(this.cle, this._aliments());
  }

  private trier(aliments: Aliment[]): Aliment[] {
    return [...aliments].sort((x, y) => x.nom.localeCompare(y.nom, 'fr'));
  }

  private idUnique(nom: string): string {
    const base = normaliser(nom).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'aliment';
    let id = base;
    for (let n = 2; this.alimentParId(id); n++) {
      id = `${base}-${n}`;
    }
    return id;
  }

  /** Deep copy, so the stored food never shares objects with the form value. */
  private copier(saisie: AlimentSaisie): AlimentSaisie {
    return {
      nom: saisie.nom.trim(),
      categorie: saisie.categorie,
      familles: [...saisie.familles],
      pour100g: {
        macros: Object.fromEntries(MACROS_CLES.map((k) => [k, Number(saisie.pour100g.macros[k])])) as unknown as Macros,
        micros: Object.fromEntries(MICROS_CLES.map((k) => [k, Number(saisie.pour100g.micros[k])])) as unknown as Micros,
      },
    };
  }

  // ------------------------------------------------------------------ Foods and nutrition

  alimentParId(id: string): Aliment | undefined {
    return this.index().get(id);
  }

  /**
   * Macros and micros of a list of ingredients: for each one, grams / 100 × the food's values,
   * then added up and rounded once at the end (rounding each line would add up errors).
   * Returns null while the foods are loading or if an ingredient refers to an unknown food.
   */
  calculer(ingredients: Pick<Ingredient, 'alimentId' | 'grammes'>[], remplacement?: Aliment): Nutriments | null {
    const macros = Object.fromEntries(MACROS_CLES.map((k) => [k, 0])) as unknown as Macros;
    const micros = Object.fromEntries(MICROS_CLES.map((k) => [k, 0])) as unknown as Micros;
    for (const ing of ingredients) {
      // `remplacement`: try new values for one food before saving them (see PlatService.enregistrerAliment).
      const aliment = remplacement?.id === ing.alimentId ? remplacement : this.alimentParId(ing.alimentId);
      const grammes = Number(ing.grammes);
      if (!aliment || !Number.isFinite(grammes)) {
        return null;
      }
      for (const k of MACROS_CLES) macros[k] += (grammes * aliment.pour100g.macros[k]) / 100;
      for (const k of MICROS_CLES) micros[k] += (grammes * aliment.pour100g.micros[k]) / 100;
    }
    for (const k of MACROS_CLES) macros[k] = arrondir(k, macros[k]);
    for (const k of MICROS_CLES) micros[k] = arrondir(k, micros[k]);
    return { macros, micros };
  }

  // ------------------------------------------------------------------ Disliked families

  familleParId(id: string): FamilleAliment | undefined {
    return this.familles.find((fa) => fa.id === id);
  }

  /** The families grouped for display, in the order of CATEGORIES_ALIMENTS. */
  famillesParCategorie(): { id: CategorieAliment; label: string; aliments: FamilleAliment[] }[] {
    return CATEGORIES_ALIMENTS.map((c) => ({
      ...c,
      aliments: this.familles.filter((fa) => fa.categorie === c.id),
    }));
  }

  /**
   * Families of the list `ids` that the meal contains (empty = the person can eat it).
   * Exact: an ingredient is a food, and a food knows its families. No text matching any more.
   */
  famillesDans(plat: Plat, ids: string[]): FamilleAliment[] {
    if (!ids.length) {
      return [];
    }
    const presentes = new Set(plat.ingredients.flatMap((ing) => this.alimentParId(ing.alimentId)?.familles ?? []));
    return ids
      .filter((id) => presentes.has(id))
      .map((id) => this.familleParId(id))
      .filter((fa): fa is FamilleAliment => !!fa);
  }
}
