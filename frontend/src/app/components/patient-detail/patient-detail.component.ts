import { Component, computed, inject } from '@angular/core';
import { DatePipe, DecimalPipe, NgFor, NgIf } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ACTIVITE_LABELS, SEXE_LABELS } from '../../models/patient.model';
import { Programme } from '../../models/programme.model';
import { AlimentService } from '../../services/aliment.service';
import { CATEGORIE_IMC_LABELS, NutritionService } from '../../services/nutrition.service';
import { PatientService } from '../../services/patient.service';
import { PlanPatientService } from '../../services/plan-patient.service';
import { ProgrammeService } from '../../services/programme.service';
import { RegimeNomPipe } from '../../pipes/regime-nom.pipe';

const MESSAGES: Record<string, string> = {
  cree: 'Fiche patient créée. Vous pouvez maintenant composer sa semaine.',
  modifie: 'Fiche patient enregistrée.',
  programme: 'Programme enregistré.',
};

/** Page /nutritionniste/patients/:id: the patient's file and their weekly plans. */
@Component({
  selector: 'app-patient-detail',
  imports: [NgFor, NgIf, DatePipe, DecimalPipe, RouterLink, RegimeNomPipe],
  templateUrl: './patient-detail.component.html',
  styleUrl: './patient-detail.component.scss',
})
export class PatientDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly patientService = inject(PatientService);
  private readonly programmeService = inject(ProgrammeService);
  private readonly planPatient = inject(PlanPatientService);
  private readonly alimentService = inject(AlimentService);
  private readonly nutrition = inject(NutritionService);

  readonly sexeLabels = SEXE_LABELS;
  readonly activiteLabels = ACTIVITE_LABELS;
  readonly categorieLabels = CATEGORIE_IMC_LABELS;

  private readonly id = toSignal(this.route.paramMap.pipe(map((p) => Number(p.get('id')))), { initialValue: NaN });
  readonly message = MESSAGES[this.route.snapshot.queryParamMap.get('ok') ?? ''] ?? null;

  readonly patient = computed(() => this.patientService.parId(this.id()));

  readonly imc = computed(() => {
    const p = this.patient();
    return p ? this.nutrition.imc(p.poids, p.taille) : 0;
  });

  readonly categorie = computed(() => this.nutrition.categorieImc(this.imc()));

  readonly alimentsNonAimes = computed(() =>
    (this.patient()?.alimentsExclus ?? []).flatMap((id) => this.alimentService.familleParId(id)?.nom ?? []),
  );

  readonly repartition = computed(() => {
    const o = this.patient()?.objectifs;
    return o
      ? {
          proteines: this.nutrition.pourcentageEnergie(o.proteines, 'proteines', o.calories),
          glucides: this.nutrition.pourcentageEnergie(o.glucides, 'glucides', o.calories),
          lipides: this.nutrition.pourcentageEnergie(o.lipides, 'lipides', o.calories),
        }
      : null;
  });

  readonly programmes = computed(() => {
    this.programmeService.programmes(); // dependency
    return this.programmeService
      .duPatient(this.id())
      .map((programme) => ({ programme, ...this.planPatient.bilan(programme) }));
  });

  constructor() {
    if (!this.patient()) {
      this.router.navigate(['/nutritionniste']);
    }
  }

  /** "2026-12-07" → Date, in local time (new Date("2026-12-07") would be UTC midnight). */
  date(iso: string): Date {
    const [a, m, j] = iso.split('-').map(Number);
    return new Date(a, m - 1, j);
  }

  supprimerPatient(): void {
    const p = this.patient();
    if (p && confirm(`Supprimer ${p.prenom} ${p.nom} et ses programmes ? Cette action est définitive.`)) {
      this.patientService.supprimer(p.id);
      this.router.navigate(['/nutritionniste'], { queryParams: { ok: 'supprime' } });
    }
  }

  supprimerProgramme(programme: Programme): void {
    if (confirm('Supprimer ce programme ? Cette action est définitive.')) {
      this.programmeService.supprimer(programme.id);
    }
  }

  trackByProgramme(_: number, item: { programme: Programme }): number {
    return item.programme.id;
  }
}
