import { Injectable } from '@angular/core';

/**
 * Thin wrapper around localStorage. Until the API and login exist, the profile and the orders
 * are kept in the browser. Keeping it in one service means: one place to swap for HTTP later,
 * and one place that handles a full or blocked storage (private browsing) without crashing.
 */
@Injectable({ providedIn: 'root' })
export class StockageService {
  private readonly prefixe = 'hfa.';

  lire<T>(cle: string, defaut: T): T {
    try {
      const brut = localStorage.getItem(this.prefixe + cle);
      return brut === null ? defaut : (JSON.parse(brut) as T);
    } catch {
      return defaut;
    }
  }

  ecrire<T>(cle: string, valeur: T): void {
    try {
      localStorage.setItem(this.prefixe + cle, JSON.stringify(valeur));
    } catch {
      // Storage unavailable: the app keeps working, data just isn't kept after a reload.
    }
  }

  effacer(cle: string): void {
    try {
      localStorage.removeItem(this.prefixe + cle);
    } catch {
      // Nothing to do: if storage is blocked, nothing was saved either.
    }
  }
}
