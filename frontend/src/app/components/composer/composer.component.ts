import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe, NgFor, NgIf } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CRENEAUX, CRENEAU_LABELS, Creneau, Plat } from '../../models/plat.model';
import { JOURS } from '../../models/commande.model';
import { CommandeService } from '../../services/commande.service';
import { PlanSemaineService } from '../../services/plan-semaine.service';
import { PlatService } from '../../services/plat.service';
import { ProfilService } from '../../services/profil.service';
import { RegimeService } from '../../services/regime.service';
import { BudgetResumeComponent } from '../budget-resume/budget-resume.component';
import { CreneauRepasComponent } from '../creneau-repas/creneau-repas.component';
import { PrixPipe } from '../../pipes/prix.pipe';

/**
 * Pages /composer (new week) and /commandes/:id/modifier (change an order).
 * The page only wires things together: the week and its rules are in PlanSemaineService.
 */
@Component({
  selector: 'app-composer',
  imports: [
    NgFor, NgIf, DatePipe, DecimalPipe, RouterLink,
    BudgetResumeComponent, CreneauRepasComponent, PrixPipe,
  ],
  templateUrl: './composer.component.html',
  styleUrl: './composer.component.scss',
})
export class ComposerComponent {
  readonly plan = inject(PlanSemaineService);
  private readonly platService = inject(PlatService);
  private readonly profilService = inject(ProfilService);
  private readonly regimeService = inject(RegimeService);
  private readonly commandeService = inject(CommandeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly chargement = this.platService.chargement;
  readonly regime = this.regimeService.selected;
  readonly allergenes = this.profilService.allergenes;
  readonly alimentsExclus = this.profilService.alimentsExclus;
  readonly creneaux = CRENEAUX;
  readonly creneauLabels = CRENEAU_LABELS;
  readonly jourActif = signal(0);

  /** The 7 days of the week with their date. */
  readonly jours = this.plan.jours;

  /** Meals the client may add, per slot. */
  readonly candidats = computed(() => {
    const plats = this.plan.platsAdaptes();
    return Object.fromEntries(
      CRENEAUX.map((c) => [c, plats.filter((p) => p.creneaux.includes(c))]),
    ) as Record<Creneau, Plat[]>;
  });

  /** Chosen meals of the selected day, per slot. Recomputed when the day or the week changes. */
  readonly lignesDuJour = computed(() => {
    this.plan.lignes(); // dependency: re-run when the week changes
    const jour = this.jourActif();
    return Object.fromEntries(CRENEAUX.map((c) => [c, this.plan.lignesDe(jour, c)])) as Record<
      Creneau,
      ReturnType<PlanSemaineService['lignesDe']>
    >;
  });

  readonly totalJour = computed(() => {
    this.plan.lignes();
    return this.plan.totauxJour(this.jourActif());
  });

  /** Number of meals per day, for the badges on the day tabs. */
  readonly platsParJour = computed(() =>
    JOURS.map((_, i) => this.plan.lignes().filter((l) => l.jour === i).reduce((n, l) => n + l.quantite, 0)),
  );

  readonly enModification = computed(() => this.plan.commandeId() !== null);
  readonly messageErreur = signal<string | null>(null);

  constructor() {
    // ?jour=2 when coming back from a meal page: reopen the day the client was on.
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const jour = Number(params.get('jour'));
      if (Number.isInteger(jour) && jour >= 0 && jour <= 6) {
        this.jourActif.set(jour);
      }
    });

    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = params.get('id');
      if (id === null) {
        // /composer: keep a week in progress, but never the copy of an order being changed.
        if (this.plan.commandeId() !== null) {
          this.plan.nouvelle();
        }
        return;
      }
      const commande = this.commandeService.parId(Number(id));
      if (!commande || !this.commandeService.estModifiable(commande)) {
        this.router.navigate(['/espace']);
        return;
      }
      if (this.plan.commandeId() !== commande.id) {
        this.plan.charger(commande);
      }
    });
  }

  choisirJour(index: number): void {
    this.jourActif.set(index);
  }

  ajouter(creneau: Creneau, plat: Plat): void {
    this.plan.ajouter(this.jourActif(), creneau, plat);
  }

  retirer(creneau: Creneau, plat: Plat): void {
    this.plan.retirer(this.jourActif(), creneau, plat.id);
  }

  valider(): void {
    const modification = this.enModification();
    try {
      const commande = this.plan.enregistrer();
      this.router.navigate(['/commandes', commande.id], {
        queryParams: { ok: modification ? 'modifiee' : 'creee' },
      });
    } catch (e) {
      this.messageErreur.set((e as Error).message);
    }
  }

  vider(): void {
    if (confirm('Retirer tous les plats de cette semaine ?')) {
      const id = this.plan.commandeId();
      const commande = id === null ? undefined : this.commandeService.parId(id);
      commande ? this.plan.charger({ ...commande, lignes: [] }) : this.plan.nouvelle();
    }
  }
}
