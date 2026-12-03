import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  CRENEAUX,
  CRENEAU_LABELS,
  IG_LABELS,
  IG_VALEURS,
  IndexGlycemique,
  MICRO_LABELS,
  MICRO_UNITES,
  Macros,
  Micros,
  Plat,
  PlatSaisie,
} from '../../models/plat.model';
import { ALLERGENES } from '../../models/profil.model';
import { PlatService } from '../../services/plat.service';
import { RegimeService } from '../../services/regime.service';
import { auMoinsUnValidator } from '../../validators/au-moins-un.validator';
import { nomUniqueValidator } from '../../validators/nom-unique.validator';
import { nutrimentsValidator } from '../../validators/nutriments.validator';

type ChampNombre = FormControl<number | null>;
type LigneIngredient = FormGroup<{ nom: FormControl<string>; quantite: FormControl<string> }>;

/** Field lists, so the template loops over them instead of repeating 15 number inputs. */
const MACROS: { cle: keyof Macros; label: string; unite: string }[] = [
  { cle: 'calories', label: 'Énergie', unite: 'kcal' },
  { cle: 'proteines', label: 'Protéines', unite: 'g' },
  { cle: 'glucides', label: 'Glucides', unite: 'g' },
  { cle: 'sucres', label: 'dont sucres', unite: 'g' },
  { cle: 'fibres', label: 'Fibres', unite: 'g' },
  { cle: 'lipides', label: 'Lipides', unite: 'g' },
  { cle: 'graissesSaturees', label: 'dont saturés', unite: 'g' },
];
const MICROS = (Object.keys(MICRO_LABELS) as (keyof Micros)[]).map((cle) => ({
  cle,
  label: MICRO_LABELS[cle],
  unite: MICRO_UNITES[cle],
}));

export const PRIX_MIN = 0.5;
export const PRIX_MAX = 100;

/**
 * Pages /admin/plats/nouveau and /admin/plats/:id/modifier: one reactive form for both.
 * The page builds the form and shows the errors; creating and saving is PlatService's job.
 */
@Component({
  selector: 'app-admin-plat-form',
  imports: [NgFor, NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-plat-form.component.html',
  styleUrl: './admin-plat-form.component.scss',
})
export class AdminPlatFormComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platService = inject(PlatService);

  readonly creneaux = CRENEAUX;
  readonly creneauLabels = CRENEAU_LABELS;
  readonly igValeurs = IG_VALEURS;
  readonly igLabels = IG_LABELS;
  readonly regimes = inject(RegimeService).getAll();
  readonly allergenes = ALLERGENES;
  readonly champsMacros = MACROS;
  readonly champsMicros = MICROS;
  readonly prixMin = PRIX_MIN;
  readonly prixMax = PRIX_MAX;
  readonly cuisines = this.platService.cuisines;
  readonly chargement = this.platService.chargement;

  /** null on /admin/plats/nouveau, the meal's id on …/:id/modifier. */
  readonly id: number | null = this.route.snapshot.paramMap.has('id')
    ? Number(this.route.snapshot.paramMap.get('id'))
    : null;
  readonly plat = computed(() => (this.id === null ? undefined : this.platService.parId(this.id)));
  readonly erreurEnregistrement = signal<string | null>(null);

  readonly form = this.fb.group({
    nom: ['', [
      Validators.required,
      Validators.maxLength(80),
      nomUniqueValidator((nom) => this.platService.nomDisponible(nom, this.id)),
    ]],
    cuisine: ['', [Validators.required, Validators.maxLength(40)]],
    description: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(400)]],
    prix: this.nombre(null, PRIX_MIN, PRIX_MAX),
    poids: this.nombre(null, 20, 2000),
    indexGlycemique: this.fb.control<IndexGlycemique>('bas', Validators.required),
    creneaux: this.cases(CRENEAUX.length),
    regimes: this.cases(this.regimes.length),
    allergenes: this.fb.array(ALLERGENES.map(() => this.fb.control(false))),
    ingredients: this.fb.array<LigneIngredient>([this.ligneIngredient()], Validators.required),
    atouts: this.fb.array<FormControl<string>>([this.atout()], Validators.required),
    macros: this.fb.group(
      Object.fromEntries(MACROS.map((m) => [m.cle, this.nombre(null, 0, m.cle === 'calories' ? 3000 : 500)])) as Record<keyof Macros, ChampNombre>,
      { validators: nutrimentsValidator() },
    ),
    micros: this.fb.group(
      Object.fromEntries(MICROS.map((m) => [m.cle, this.nombre(null, 0, 10000)])) as Record<keyof Micros, ChampNombre>,
    ),
  });

  constructor() {
    // Edit page: fill the form once the meal is available (the catalogue may still be loading).
    let rempli = false;
    effect(() => {
      const plat = this.plat();
      if (plat && !rempli) {
        rempli = true;
        untracked(() => this.remplir(plat));
      }
    });
  }

  get c() {
    return this.form.controls;
  }

  ajouterIngredient(): void {
    this.c.ingredients.push(this.ligneIngredient());
  }

  retirerIngredient(index: number): void {
    this.c.ingredients.removeAt(index);
  }

  ajouterAtout(): void {
    this.c.atouts.push(this.atout());
  }

  retirerAtout(index: number): void {
    this.c.atouts.removeAt(index);
  }

  /** Error shown under a field only once the admin left it (or tried to submit). */
  invalide(controle: { invalid: boolean; touched: boolean }): boolean {
    return controle.invalid && controle.touched;
  }

  enregistrer(): void {
    this.erreurEnregistrement.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Bring the admin to the first wrong field instead of leaving them guessing.
      setTimeout(() =>
        document
          .querySelector<HTMLElement>('form input.ng-invalid, form select.ng-invalid, form textarea.ng-invalid')
          ?.focus(),
      );
      return;
    }
    try {
      const saisie = this.versSaisie();
      const plat = this.id === null ? this.platService.creer(saisie) : this.platService.modifier(this.id, saisie);
      this.router.navigate(['/admin/plats'], {
        queryParams: { ok: this.id === null ? 'cree' : 'modifie', nom: plat.nom },
      });
    } catch (e) {
      this.erreurEnregistrement.set((e as Error).message);
    }
  }

  // ------------------------------------------------------------------ Form <-> meal

  private remplir(plat: Plat): void {
    this.c.ingredients.clear();
    plat.ingredients.forEach((i) => this.c.ingredients.push(this.ligneIngredient(i.nom, i.quantite)));
    this.c.atouts.clear();
    plat.atouts.forEach((a) => this.c.atouts.push(this.atout(a)));
    this.form.patchValue({
      nom: plat.nom,
      cuisine: plat.cuisine,
      description: plat.description,
      prix: plat.prix,
      poids: plat.poids,
      indexGlycemique: plat.indexGlycemique,
      creneaux: CRENEAUX.map((c) => plat.creneaux.includes(c)),
      regimes: this.regimes.map((r) => plat.regimes.includes(r.id)),
      allergenes: ALLERGENES.map((a) => plat.allergenes.includes(a)),
      macros: plat.macros,
      micros: plat.micros,
    });
  }

  /** Checkbox arrays (true/false per option) become lists of ids, as stored in the meal. */
  private versSaisie(): PlatSaisie {
    const v = this.form.getRawValue();
    return {
      nom: v.nom,
      cuisine: v.cuisine,
      description: v.description,
      prix: Number(v.prix),
      poids: Number(v.poids),
      indexGlycemique: v.indexGlycemique,
      creneaux: CRENEAUX.filter((_, i) => v.creneaux[i]),
      regimes: this.regimes.filter((_, i) => v.regimes[i]).map((r) => r.id),
      allergenes: ALLERGENES.filter((_, i) => v.allergenes[i]),
      ingredients: v.ingredients,
      atouts: v.atouts,
      macros: v.macros as Macros,
      micros: v.micros as Micros,
    };
  }

  // ------------------------------------------------------------------ Control factories

  private nombre(valeur: number | null, min: number, max: number): ChampNombre {
    return new FormControl<number | null>(valeur, [Validators.required, Validators.min(min), Validators.max(max)]);
  }

  private cases(nombre: number): FormArray<FormControl<boolean>> {
    return this.fb.array(
      Array.from({ length: nombre }, () => this.fb.control(false)),
      auMoinsUnValidator(),
    );
  }

  private ligneIngredient(nom = '', quantite = ''): LigneIngredient {
    return this.fb.group({
      nom: [nom, [Validators.required, Validators.maxLength(80)]],
      quantite: [quantite, [Validators.required, Validators.maxLength(30)]],
    });
  }

  private atout(texte = ''): FormControl<string> {
    return this.fb.control(texte, [Validators.required, Validators.maxLength(120)]);
  }
}
