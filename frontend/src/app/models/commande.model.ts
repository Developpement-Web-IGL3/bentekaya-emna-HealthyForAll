import { Creneau, Plat } from './plat.model';

/**
 * validee: placed, the client can still change or cancel it.
 * livree: delivered (set by the back office later), read-only.
 * annulee: cancelled by the client, read-only, can be deleted.
 */
export type StatutCommande = 'validee' | 'livree' | 'annulee';

/** One meal in the week. Ordering the same meal twice in the same slot gives quantite = 2. */
export interface LigneCommande {
  /** 0 = Monday … 6 = Sunday. */
  jour: number;
  creneau: Creneau;
  platId: number;
  /** Price when the line was added, so a later price change doesn't alter a placed order. */
  prixUnitaire: number;
  quantite: number;
}

export interface Commande {
  id: number;
  regimeId: string;
  /** Budget the order was checked against. */
  budget: number;
  /** Monday of the delivered week, ISO date (YYYY-MM-DD). */
  semaineDu: string;
  statut: StatutCommande;
  lignes: LigneCommande[];
  total: number;
  /** ISO date-times. */
  creeLe: string;
  modifieLe: string | null;
}

/** A line joined with its meal, for display. */
export interface LigneAffichee {
  plat: Plat;
  quantite: number;
  prixUnitaire: number;
}

export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

export const STATUT_LABELS: Record<StatutCommande, string> = {
  validee: 'Validée',
  livree: 'Livrée',
  annulee: 'Annulée',
};
