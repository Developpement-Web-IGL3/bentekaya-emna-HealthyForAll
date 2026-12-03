import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { CatalogueComponent } from './components/catalogue/catalogue.component';
import { PlatDetailComponent } from './components/plat-detail/plat-detail.component';
import { EspaceComponent } from './components/espace/espace.component';
import { ComposerComponent } from './components/composer/composer.component';
import { CommandeDetailComponent } from './components/commande-detail/commande-detail.component';
import { AdminPlatsComponent } from './components/admin-plats/admin-plats.component';
import { AdminPlatFormComponent } from './components/admin-plat-form/admin-plat-form.component';
import { profilCompletGuard } from './guards/profil-complet.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Healthy for All · Des repas qui soignent' },
  { path: 'plats', component: CatalogueComponent, title: 'Nos plats · Healthy for All' },
  // Route parameter: the meal's slug (e.g. /plats/lablabi-leger), readable and shareable.
  { path: 'plats/:slug', component: PlatDetailComponent, title: 'Plat · Healthy for All' },
  { path: 'espace', component: EspaceComponent, title: 'Mon espace · Healthy for All' },
  {
    path: 'composer',
    component: ComposerComponent,
    canActivate: [profilCompletGuard],
    title: 'Composer ma semaine · Healthy for All',
  },
  { path: 'commandes/:id', component: CommandeDetailComponent, title: 'Ma commande · Healthy for All' },
  {
    // Same page as /composer, pre-filled with the order.
    path: 'commandes/:id/modifier',
    component: ComposerComponent,
    canActivate: [profilCompletGuard],
    title: 'Modifier ma commande · Healthy for All',
  },
  // Admin: meal CRUD. Open to everyone until login exists; adminGuard will protect it (task 5.3).
  { path: 'admin/plats', component: AdminPlatsComponent, title: 'Gestion des plats · Healthy for All' },
  { path: 'admin/plats/nouveau', component: AdminPlatFormComponent, title: 'Ajouter un plat · Healthy for All' },
  {
    // Route parameter: the meal's id (admin URLs don't need to be readable, and the id never changes).
    path: 'admin/plats/:id/modifier',
    component: AdminPlatFormComponent,
    title: 'Modifier un plat · Healthy for All',
  },
  { path: '**', redirectTo: '' },
];
