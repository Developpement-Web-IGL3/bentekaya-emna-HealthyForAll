import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Commande, LigneCommande } from '../models/commande.model';
import { StockageService } from './stockage.service';

export type NouvelleCommande = Pick<Commande, 'regimeId' | 'budget' | 'semaineDu' | 'lignes' | 'total'>;
export type ModificationCommande = Pick<Commande, 'regimeId' | 'budget' | 'lignes' | 'total'>;

/**
 * The client's orders: create, read, update, cancel, delete.
 * For now they are kept in the browser (StockageService). When the API exists, each method
 * becomes an HttpClient call (POST/GET/PUT/DELETE /api/commandes) and the signal is refreshed
 * from the response; components don't change.
 */
@Injectable({ providedIn: 'root' })
export class CommandeService {
  private readonly stockage = inject(StockageService);

  private readonly _commandes = signal<Commande[]>(this.stockage.lire<Commande[]>('commandes', []));

  /** Most recent first. */
  readonly commandes = computed(() =>
    [...this._commandes()].sort((a, b) => b.creeLe.localeCompare(a.creeLe)),
  );

  constructor() {
    effect(() => this.stockage.ecrire('commandes', this._commandes()));
  }

  parId(id: number): Commande | undefined {
    return this._commandes().find((commande) => commande.id === id);
  }

  /** Business rule: only an order that is placed but not delivered or cancelled can change. */
  estModifiable(commande: Commande): boolean {
    return commande.statut === 'validee';
  }

  creer(donnees: NouvelleCommande): Commande {
    const commande: Commande = {
      ...donnees,
      lignes: this.copier(donnees.lignes),
      id: Math.max(0, ...this._commandes().map((c) => c.id)) + 1,
      statut: 'validee',
      creeLe: new Date().toISOString(),
      modifieLe: null,
    };
    this._commandes.update((liste) => [...liste, commande]);
    return commande;
  }

  modifier(id: number, changements: ModificationCommande): Commande {
    const commande = this.exiger(id);
    if (!this.estModifiable(commande)) {
      throw new Error('Cette commande ne peut plus être modifiée.');
    }
    const modifiee: Commande = {
      ...commande,
      ...changements,
      lignes: this.copier(changements.lignes),
      modifieLe: new Date().toISOString(),
    };
    this._commandes.update((liste) => liste.map((c) => (c.id === id ? modifiee : c)));
    return modifiee;
  }

  annuler(id: number): void {
    const commande = this.exiger(id);
    if (!this.estModifiable(commande)) {
      throw new Error('Cette commande ne peut plus être annulée.');
    }
    this._commandes.update((liste) =>
      liste.map((c) =>
        c.id === id ? { ...c, statut: 'annulee', modifieLe: new Date().toISOString() } : c,
      ),
    );
  }

  /** Only cancelled orders can be deleted: a placed or delivered order stays in the history. */
  supprimer(id: number): void {
    if (this.exiger(id).statut !== 'annulee') {
      throw new Error("Annulez la commande avant de la supprimer.");
    }
    this._commandes.update((liste) => liste.filter((c) => c.id !== id));
  }

  private exiger(id: number): Commande {
    const commande = this.parId(id);
    if (!commande) {
      throw new Error('Commande introuvable.');
    }
    return commande;
  }

  private copier(lignes: LigneCommande[]): LigneCommande[] {
    return lignes.map((ligne) => ({ ...ligne }));
  }
}
