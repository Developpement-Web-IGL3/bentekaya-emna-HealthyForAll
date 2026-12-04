import { Component, Input } from '@angular/core';
import { DecimalPipe, NgFor } from '@angular/common';
import { Objectifs } from '../../models/patient.model';
import { Apports } from '../../models/programme.model';
import { TOLERANCE } from '../../services/nutrition.service';

interface Jauge {
  cle: keyof Objectifs;
  label: string;
  unite: string;
  valeur: number;
  cible: number;
  /** Bar width in %, capped at 100. */
  largeur: number;
  etat: 'bas' | 'ok' | 'haut';
}

const LIGNES: { cle: keyof Objectifs; label: string; unite: string }[] = [
  { cle: 'calories', label: 'Énergie', unite: 'kcal' },
  { cle: 'proteines', label: 'Protéines', unite: 'g' },
  { cle: 'glucides', label: 'Glucides', unite: 'g' },
  { cle: 'lipides', label: 'Lipides', unite: 'g' },
];

/**
 * Child component: one bar per target (energy, protein, carbs, fat) comparing what the day
 * brings with the patient's target. Display only: values come in through @Input.
 * The state is written in words too ("trop bas"), not only in colour.
 */
@Component({
  selector: 'app-objectifs-jauges',
  imports: [NgFor, DecimalPipe],
  templateUrl: './objectifs-jauges.component.html',
  styleUrl: './objectifs-jauges.component.scss',
})
export class ObjectifsJaugesComponent {
  @Input({ required: true }) objectifs!: Objectifs;
  @Input({ required: true }) apports!: Apports;

  readonly etatLabels = { bas: 'trop bas', ok: 'dans la cible', haut: 'trop haut' };

  get jauges(): Jauge[] {
    return LIGNES.map(({ cle, label, unite }) => {
      const valeur = this.apports[cle];
      const cible = this.objectifs[cle];
      const ratio = cible > 0 ? valeur / cible : 0;
      return {
        cle,
        label,
        unite,
        valeur,
        cible,
        largeur: Math.min(100, ratio * 100),
        etat: ratio < 1 - TOLERANCE ? 'bas' : ratio > 1 + TOLERANCE ? 'haut' : 'ok',
      };
    });
  }

  trackByCle(_: number, jauge: Jauge): string {
    return jauge.cle;
  }
}
