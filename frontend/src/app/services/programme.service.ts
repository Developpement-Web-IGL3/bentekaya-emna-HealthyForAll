import { Injectable, effect, inject, signal } from '@angular/core';
import { LigneProgramme, Programme } from '../models/programme.model';
import { StockageService } from './stockage.service';

/**
 * Weekly meal plans written by the nutritionist: create, read, update, delete.
 * Kept in the browser for now (key `hfa.programmes`); with the API each method becomes an
 * HttpClient call (/api/patients/:id/programmes) and the components don't change.
 */
@Injectable({ providedIn: 'root' })
export class ProgrammeService {
  private readonly stockage = inject(StockageService);

  private readonly _programmes = signal<Programme[]>(this.stockage.lire<Programme[]>('programmes', []));

  readonly programmes = this._programmes.asReadonly();

  constructor() {
    effect(() => this.stockage.ecrire('programmes', this._programmes()));
  }

  parId(id: number): Programme | undefined {
    return this._programmes().find((p) => p.id === id);
  }

  /** Plans of one patient, most recent week first. */
  duPatient(patientId: number): Programme[] {
    return this._programmes()
      .filter((p) => p.patientId === patientId)
      .sort((a, b) => b.semaineDu.localeCompare(a.semaineDu));
  }

  /** Business rule: one plan per patient and week (the kitchen prepares one week per person). */
  semaineLibre(patientId: number, semaineDu: string, saufId: number | null = null): boolean {
    return !this._programmes().some((p) => p.patientId === patientId && p.semaineDu === semaineDu && p.id !== saufId);
  }

  creer(patientId: number, semaineDu: string, lignes: LigneProgramme[]): Programme {
    if (!this.semaineLibre(patientId, semaineDu)) {
      throw new Error('Ce patient a déjà un programme pour cette semaine.');
    }
    const programme: Programme = {
      id: Math.max(0, ...this._programmes().map((p) => p.id)) + 1,
      patientId,
      semaineDu,
      lignes: lignes.map((l) => ({ ...l })),
      creeLe: new Date().toISOString(),
      modifieLe: null,
    };
    this._programmes.update((liste) => [...liste, programme]);
    return programme;
  }

  modifier(id: number, semaineDu: string, lignes: LigneProgramme[]): Programme {
    const actuel = this.parId(id);
    if (!actuel) {
      throw new Error('Programme introuvable.');
    }
    if (!this.semaineLibre(actuel.patientId, semaineDu, id)) {
      throw new Error('Ce patient a déjà un programme pour cette semaine.');
    }
    const programme: Programme = {
      ...actuel,
      semaineDu,
      lignes: lignes.map((l) => ({ ...l })),
      modifieLe: new Date().toISOString(),
    };
    this._programmes.update((liste) => liste.map((p) => (p.id === id ? programme : p)));
    return programme;
  }

  supprimer(id: number): void {
    this._programmes.update((liste) => liste.filter((p) => p.id !== id));
  }

  /** Called when a patient is deleted: their plans go with them. */
  supprimerDuPatient(patientId: number): void {
    this._programmes.update((liste) => liste.filter((p) => p.patientId !== patientId));
  }
}
