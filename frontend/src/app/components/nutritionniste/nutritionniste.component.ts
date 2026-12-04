import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe, NgFor, NgIf } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Patient } from '../../models/patient.model';
import { normaliser } from '../../services/aliment.service';
import { NutritionService } from '../../services/nutrition.service';
import { PatientService } from '../../services/patient.service';
import { ProgrammeService } from '../../services/programme.service';
import { RegimeService } from '../../services/regime.service';
import { RegimeNomPipe } from '../../pipes/regime-nom.pipe';

/**
 * Page /nutritionniste: the nutritionist's patients, with a search on name and diet.
 * Not protected yet: a nutritionist role guard comes with login, like adminGuard.
 */
@Component({
  selector: 'app-nutritionniste',
  imports: [NgFor, NgIf, DecimalPipe, RouterLink, RegimeNomPipe],
  templateUrl: './nutritionniste.component.html',
  styleUrl: './nutritionniste.component.scss',
})
export class NutritionnisteComponent {
  private readonly patientService = inject(PatientService);
  private readonly programmeService = inject(ProgrammeService);
  private readonly regimeService = inject(RegimeService);
  private readonly nutrition = inject(NutritionService);

  readonly recherche = signal('');
  readonly total = computed(() => this.patientService.patients().length);
  readonly supprime = signal<string | null>(null);
  readonly confirmation =
    inject(ActivatedRoute).snapshot.queryParamMap.get('ok') === 'supprime' ? 'Patient supprimé.' : null;

  readonly patients = computed(() => {
    const terme = normaliser(this.recherche());
    return this.patientService.patients().filter((p) => {
      const texte = [p.prenom, p.nom, ...p.regimes.map((r) => this.regimeService.getById(r)?.name ?? r)].join(' ');
      return normaliser(texte).includes(terme);
    });
  });

  chercher(evenement: Event): void {
    this.recherche.set((evenement.target as HTMLInputElement).value);
  }

  imc(p: Patient): number {
    return this.nutrition.imc(p.poids, p.taille);
  }

  nombreProgrammes(p: Patient): number {
    this.programmeService.programmes(); // dependency for the template
    return this.programmeService.duPatient(p.id).length;
  }

  supprimer(p: Patient): void {
    if (confirm(`Supprimer ${p.prenom} ${p.nom} et ses programmes ? Cette action est définitive.`)) {
      this.patientService.supprimer(p.id);
      this.supprime.set(`${p.prenom} ${p.nom} a été supprimé·e.`);
    }
  }

  trackById(_: number, p: Patient): number {
    return p.id;
  }
}
