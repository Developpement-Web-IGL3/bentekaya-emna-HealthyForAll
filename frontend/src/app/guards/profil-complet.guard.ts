import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ProfilService } from '../services/profil.service';

/** The composer needs a diet and a budget: without them, send the client to "Mon espace". */
export const profilCompletGuard: CanActivateFn = () => {
  const profil = inject(ProfilService);
  const router = inject(Router);
  return profil.complet()
    ? true
    : router.createUrlTree(['/espace'], { queryParams: { profil: 'incomplet' } });
};
