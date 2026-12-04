import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Patient, PatientSaisie } from '../models/patient.model';
import { ProgrammeService } from './programme.service';
import { StockageService } from './stockage.service';

/**
 * The nutritionist's patients: create, read, update, delete.
 * Kept in the browser for now (key `hfa.patients`); with the API each method becomes an
 * HttpClient call (GET/POST/PUT/DELETE /api/patients) and the components don't change.
 */
@Injectable({ providedIn: 'root' })
export class PatientService {
  private readonly stockage = inject(StockageService);
  private readonly programmeService = inject(ProgrammeService);

  private readonly _patients = signal<Patient[]>(this.stockage.lire<Patient[]>('patients', []));

  /** Sorted by last name, then first name. */
  readonly patients = computed(() =>
    [...this._patients()].sort(
      (a, b) => a.nom.localeCompare(b.nom, 'fr') || a.prenom.localeCompare(b.prenom, 'fr'),
    ),
  );

  constructor() {
    effect(() => this.stockage.ecrire('patients', this._patients()));
  }

  parId(id: number): Patient | undefined {
    return this._patients().find((p) => p.id === id);
  }

  creer(saisie: PatientSaisie): Patient {
    const patient: Patient = {
      ...this.copier(saisie),
      id: Math.max(0, ...this._patients().map((p) => p.id)) + 1,
      creeLe: new Date().toISOString(),
      modifieLe: null,
    };
    this._patients.update((liste) => [...liste, patient]);
    return patient;
  }

  modifier(id: number, saisie: PatientSaisie): Patient {
    const actuel = this.parId(id);
    if (!actuel) {
      throw new Error('Patient introuvable.');
    }
    const patient: Patient = { ...actuel, ...this.copier(saisie), modifieLe: new Date().toISOString() };
    this._patients.update((liste) => liste.map((p) => (p.id === id ? patient : p)));
    return patient;
  }

  /** Deletes the patient and their weekly plans. */
  supprimer(id: number): void {
    this.programmeService.supprimerDuPatient(id);
    this._patients.update((liste) => liste.filter((p) => p.id !== id));
  }

  /** Deep copy, so the stored patient never shares arrays with the form value. */
  private copier(saisie: PatientSaisie): PatientSaisie {
    return {
      ...saisie,
      prenom: saisie.prenom.trim(),
      nom: saisie.nom.trim(),
      notes: saisie.notes.trim(),
      regimes: [...saisie.regimes],
      allergenes: [...saisie.allergenes],
      alimentsExclus: [...saisie.alimentsExclus],
      objectifs: { ...saisie.objectifs },
    };
  }
}
