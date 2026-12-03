import { Injectable } from '@angular/core';
import { Aliment, CATEGORIES_ALIMENTS, CategorieAliment } from '../models/aliment.model';
import { Plat } from '../models/plat.model';

/** Shorthand to keep the list below readable. Keywords default to the id. */
const a = (categorie: CategorieAliment, id: string, nom: string, motsCles: string[] = [id], sauf?: string[]): Aliment =>
  ({ id, nom, categorie, motsCles, sauf });

/**
 * Every basic food found in the catalogue's ingredients. Reference data, like the diets in
 * RegimeService: with the API it becomes GET /api/aliments.
 * A check run on 2026-12-03 found each of the 177 ingredient names of plats.json in at least one food.
 */
const ALIMENTS: Aliment[] = [
  a('legumes', 'tomate', 'Tomate'),
  a('legumes', 'concombre', 'Concombre'),
  a('legumes', 'poivron', 'Poivron', ['poivron', 'mechouia']),
  a('legumes', 'oignon', 'Oignon'),
  a('legumes', 'ail', 'Ail', ['ail', 'toum']),
  a('legumes', 'carotte', 'Carotte'),
  a('legumes', 'courgette', 'Courgette'),
  a('legumes', 'aubergine', 'Aubergine'),
  a('legumes', 'chou', 'Chou (rouge, kale…)', ['chou'], ['chou-fleur']),
  a('legumes', 'chou-fleur', 'Chou-fleur'),
  a('legumes', 'epinard', 'Épinards'),
  a('legumes', 'brocoli', 'Brocoli'),
  a('legumes', 'fenouil', 'Fenouil'),
  a('legumes', 'navet', 'Navet'),
  a('legumes', 'celeri', 'Céleri'),
  a('legumes', 'radis', 'Radis'),
  a('legumes', 'betterave', 'Betterave'),
  a('legumes', 'roquette', 'Roquette'),
  a('legumes', 'salade-verte', 'Salade verte', ['salade verte']),
  a('legumes', 'pois-gourmand', 'Pois gourmands', ['pois gourmand']),
  a('legumes', 'patate-douce', 'Patate douce', ['patate douce']),
  a('legumes', 'pomme-de-terre', 'Pomme de terre', ['pomme de terre', 'pommes de terre']),
  a('legumes', 'avocat', 'Avocat'),
  a('legumes', 'olive', 'Olives', ['olive'], ["huile d'olive"]),
  a('legumes', 'algue', 'Algues', ['algue', 'wakame']),
  a('legumes', 'corete', 'Corète (mloukhia)', ['corete', 'mloukhia']),

  a('fruits', 'citron', 'Citron'),
  a('fruits', 'orange', 'Orange'),
  a('fruits', 'pomme', 'Pomme', ['pomme'], ['pomme de terre', 'pommes de terre']),
  a('fruits', 'banane', 'Banane'),
  a('fruits', 'kiwi', 'Kiwi'),
  a('fruits', 'mangue', 'Mangue'),
  a('fruits', 'fruits-rouges', 'Fruits rouges', ['fruits rouges', 'fruit rouge']),
  a('fruits', 'datte', 'Dattes'),
  a('fruits', 'coco', 'Noix de coco', ['coco']),

  a('viandes-poissons', 'poulet', 'Poulet'),
  a('viandes-poissons', 'dinde', 'Dinde'),
  a('viandes-poissons', 'boeuf', 'Bœuf'),
  a('viandes-poissons', 'daurade', 'Daurade'),
  a('viandes-poissons', 'loup', 'Loup (bar)'),
  a('viandes-poissons', 'saumon', 'Saumon'),
  a('viandes-poissons', 'sardine', 'Sardines'),
  a('viandes-poissons', 'crevette', 'Crevettes'),

  a('laitiers-oeufs', 'oeuf', 'Œufs'),
  a('laitiers-oeufs', 'lait', 'Lait', ['lait'], ['lait de coco', 'lait de soja']),
  a('laitiers-oeufs', 'lben', 'Lben'),
  a('laitiers-oeufs', 'yaourt', 'Yaourt et skyr', ['yaourt', 'skyr']),
  a('laitiers-oeufs', 'fromage-blanc', 'Fromage blanc', ['fromage blanc']),
  a('laitiers-oeufs', 'feta', 'Feta'),
  a('laitiers-oeufs', 'ricotta', 'Ricotta'),
  a('laitiers-oeufs', 'parmesan', 'Parmesan', ['parmesan', 'pesto']),
  a('laitiers-oeufs', 'fromage-rape', 'Fromage râpé', ['fromage rape']),

  a('cereales', 'avoine', 'Avoine', ['avoine', 'granola']),
  a('cereales', 'orge', 'Orge', ['orge', 'bsissa', 'kesra']),
  a('cereales', 'pain', 'Pain', ['pain', 'galette']),
  a('cereales', 'pates', 'Pâtes et nouilles', ['pate', 'penne', 'nouille']),
  a('cereales', 'boulgour', 'Boulgour', ['boulgour', 'taboule']),
  a('cereales', 'frik', 'Frik (blé vert)'),
  a('cereales', 'riz', 'Riz'),
  a('cereales', 'quinoa', 'Quinoa'),

  a('legumineuses', 'pois-chiche', 'Pois chiches', ['pois chiche', 'houmous', 'falafel', 'bsissa']),
  a('legumineuses', 'lentille', 'Lentilles'),
  a('legumineuses', 'haricot', 'Haricots (blancs, rouges, noirs)', ['haricot']),
  a('legumineuses', 'feve', 'Fèves', ['feve'], ['feves de soja']),
  a('legumineuses', 'soja', 'Soja, tofu, edamame', ['soja', 'tofu', 'edamame']),

  a('noix-graines', 'amande', 'Amandes'),
  a('noix-graines', 'noix', 'Noix', ['noix'], ['noix de coco']),
  a('noix-graines', 'noisette', 'Noisettes'),
  a('noix-graines', 'sesame', 'Sésame et tahini', ['sesame', 'tahini', 'houmous', 'zaatar']),
  a('noix-graines', 'chia', 'Graines de chia'),
  a('noix-graines', 'lin', 'Graines de lin'),
  a('noix-graines', 'courge', 'Graines de courge'),

  a('herbes-epices', 'persil', 'Persil'),
  a('herbes-epices', 'coriandre', 'Coriandre'),
  a('herbes-epices', 'menthe', 'Menthe'),
  a('herbes-epices', 'basilic', 'Basilic', ['basilic', 'pesto']),
  a('herbes-epices', 'thym', 'Thym', ['thym', 'zaatar']),
  a('herbes-epices', 'romarin', 'Romarin'),
  a('herbes-epices', 'origan', 'Origan'),
  a('herbes-epices', 'laurier', 'Laurier'),
  a('herbes-epices', 'cumin', 'Cumin'),
  a('herbes-epices', 'paprika', 'Paprika'),
  a('herbes-epices', 'curcuma', 'Curcuma'),
  a('herbes-epices', 'gingembre', 'Gingembre'),
  a('herbes-epices', 'cannelle', 'Cannelle'),
  a('herbes-epices', 'carvi', 'Carvi'),
  a('herbes-epices', 'harissa', 'Harissa et piment', ['harissa', 'piment']),
  a('herbes-epices', 'garam-masala', 'Garam masala', ['garam masala']),
  a('herbes-epices', 'fenugrec', 'Fenugrec'),
  a('herbes-epices', 'anis', 'Anis'),
  a('herbes-epices', 'sumac', 'Sumac'),
  a('herbes-epices', 'tabel', 'Tabel'),
  a('herbes-epices', 'vanille', 'Vanille'),
  a('herbes-epices', 'fleur-oranger', "Fleur d'oranger", ["fleur d'oranger"]),

  a('autres', 'huile-olive', "Huile d'olive", ["huile d'olive"]),
  a('autres', 'chocolat', 'Chocolat et cacao', ['chocolat', 'cacao']),
  a('autres', 'erythritol', 'Érythritol (édulcorant)', ['erythritol']),
  a('autres', 'levure', 'Levure'),
];

/** Lower case, no accents, œ → oe, single spaces: "  Bœuf  Haché" → "boeuf hache". */
export function normaliser(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * The basic foods and how to find them in a meal: what the client means by
 * "I don't like coriander" turned into a rule the catalogue can apply.
 */
@Injectable({ providedIn: 'root' })
export class AlimentService {
  private readonly aliments = [...ALIMENTS].sort((x, y) => x.nom.localeCompare(y.nom, 'fr'));

  /**
   * One regular expression per keyword, built once. A keyword must be a whole word, with an optional
   * plural: "ail" finds "Ail, carvi" and "Cumin, ail, citron", but not "taille".
   */
  private readonly regles = new Map(
    this.aliments.map((al) => [
      al.id,
      {
        motifs: al.motsCles.map(
          (mot) => new RegExp(`(^|[^a-z0-9])${echapper(mot)}(s|x)?(?![a-z0-9])`),
        ),
        sauf: (al.sauf ?? []).map(normaliser),
      },
    ]),
  );

  getAll(): Aliment[] {
    return this.aliments;
  }

  getById(id: string): Aliment | undefined {
    return this.aliments.find((al) => al.id === id);
  }

  /** The list grouped for display, in the order of CATEGORIES_ALIMENTS. */
  parCategorie(): { id: CategorieAliment; label: string; aliments: Aliment[] }[] {
    return CATEGORIES_ALIMENTS.map((c) => ({
      ...c,
      aliments: this.aliments.filter((al) => al.categorie === c.id),
    }));
  }

  /** Does this ingredient text ("Persil, coriandre, cumin") contain the food? */
  ingredientContient(ingredient: string, alimentId: string): boolean {
    const regle = this.regles.get(alimentId);
    if (!regle) {
      return false;
    }
    let texte = normaliser(ingredient);
    for (const phrase of regle.sauf) {
      texte = texte.split(phrase).join(' ');
    }
    return regle.motifs.some((motif) => motif.test(texte));
  }

  /** Foods of the list `ids` that the meal contains (empty = the client can eat it). */
  presentsDans(plat: Plat, ids: string[]): Aliment[] {
    return ids
      .filter((id) => plat.ingredients.some((ing) => this.ingredientContient(ing.nom, id)))
      .map((id) => this.getById(id))
      .filter((al): al is Aliment => !!al);
  }
}

function echapper(texte: string): string {
  return texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
