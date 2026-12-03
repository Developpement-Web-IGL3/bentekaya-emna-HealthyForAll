import { Component, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProfilService } from '../../services/profil.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RegimeService } from '../../services/regime.service';
import { GroupeCreneau, PlatService } from '../../services/plat.service';
import { CRENEAUX, CRENEAU_LABELS, Creneau, Plat } from '../../models/plat.model';
import { RegimePickerComponent } from '../regime-picker/regime-picker.component';
import { PlatCardComponent } from '../plat-card/plat-card.component';
import { AjoutSemaineComponent, ChoixAjout } from '../ajout-semaine/ajout-semaine.component';
import { ToastComponent } from '../toast/toast.component';
import { PlanSemaineService } from '../../services/plan-semaine.service';
import { PrixPipe } from '../../pipes/prix.pipe';

type FiltreCreneau = Creneau | 'tous';

/**
 * Page /plats: pick a diet, then browse its meals grouped by slot.
 * The chosen diet is stored in RegimeService (shared state) and mirrored in the URL
 * (?regime=grossesse) so the page can be bookmarked, shared, and survives a reload.
 */
@Component({
  selector: 'app-catalogue',
  imports: [
    NgFor, NgIf, RouterLink, RegimePickerComponent, PlatCardComponent,
    AjoutSemaineComponent, ToastComponent, PrixPipe,
  ],
  templateUrl: './catalogue.component.html',
  styleUrl: './catalogue.component.scss',
})
export class CatalogueComponent {
  private readonly regimeService = inject(RegimeService);
  private readonly platService = inject(PlatService);
  private readonly profilService = inject(ProfilService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly chargement = this.platService.chargement;
  readonly erreur = this.platService.erreur;
  readonly regime = this.regimeService.selected;

  readonly creneauLabels = CRENEAU_LABELS;
  readonly filtres: FiltreCreneau[] = ['tous', ...CRENEAUX];
  readonly creneauActif = signal<FiltreCreneau>('tous');

  /** Only the diets that already have meals in the catalogue. */
  readonly regimesDisponibles = computed(() => {
    const ids = this.platService.regimesDisponibles();
    return this.regimeService.getAll().filter((regime) => ids.has(regime.id));
  });

  /** Allergens and disliked foods set in "Mon espace": those meals are never shown. */
  readonly allergenes = this.profilService.allergenes;
  readonly alimentsExclus = this.profilService.alimentsExclus;

  readonly platsDuRegime = computed(() => {
    const regime = this.regime();
    return regime ? this.platService.adaptes(regime.id, this.allergenes(), this.alimentsExclus()) : [];
  });

  /** How many meals of the diet are hidden by the client's exclusions, to say so on the page. */
  readonly nombreMasques = computed(() => {
    const regime = this.regime();
    return regime ? this.platService.parRegime(regime.id).length - this.platsDuRegime().length : 0;
  });

  readonly groupes = computed(() => {
    const actif = this.creneauActif();
    return this.platService
      .grouperParCreneau(this.platsDuRegime())
      .filter((groupe) => actif === 'tous' || groupe.creneau === actif);
  });

  // --- "Ajouter à ma semaine" ---
  readonly plan = inject(PlanSemaineService);
  /** Meal whose day picker is open (null = closed). */
  readonly platAAjouter = signal<Plat | null>(null);
  readonly message = signal<{ texte: string; erreur: boolean } | null>(null);

  demanderAjout(plat: Plat): void {
    if (!this.profilService.complet()) {
      this.router.navigate(['/espace'], { queryParams: { profil: 'incomplet' } });
      return;
    }
    this.platAAjouter.set(plat);
  }

  confirmerAjout(choix: ChoixAjout): void {
    const plat = this.platAAjouter();
    if (!plat) {
      return;
    }
    const resultat = this.plan.ajouter(choix.jour, choix.creneau, plat);
    this.message.set(
      resultat.ok
        ? { texte: this.plan.libelleAjout(plat, choix.jour, choix.creneau), erreur: false }
        : { texte: resultat.raison, erreur: true },
    );
  }

  constructor() {
    // URL → state. takeUntilDestroyed() unsubscribes when the page is left.
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = params.get('regime');
      if (id) {
        this.regimeService.select(id);
      } else if (this.regime()) {
        // Coming back without ?regime= but a diet was already chosen: put it back in the URL.
        this.mettreAJourUrl(this.regime()!.id);
      }
    });
  }

  /** State → URL. The subscription above then updates the service. */
  choisirRegime(id: string): void {
    this.creneauActif.set('tous');
    this.mettreAJourUrl(id);
  }

  choisirCreneau(filtre: FiltreCreneau): void {
    this.creneauActif.set(filtre);
  }

  libelleFiltre(filtre: FiltreCreneau): string {
    return filtre === 'tous' ? 'Tous les repas' : this.creneauLabels[filtre];
  }

  trackByCreneau(_: number, groupe: GroupeCreneau): string {
    return groupe.creneau;
  }

  trackByPlat(_: number, plat: Plat): number {
    return plat.id;
  }

  private mettreAJourUrl(id: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { regime: id },
      replaceUrl: true,
    });
  }
}
