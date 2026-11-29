import { Injectable } from '@angular/core';
import { Regime, RegimeCategory, RegimeFilter } from '../models/regime.model';

@Injectable({ providedIn: 'root' })
export class RegimeService {
  private readonly regimes: Regime[] = [
    {
      id: 'diabete',
      name: 'Diabète',
      category: 'chronic',
      description: 'Glucides complexes dosés, index glycémique bas, zéro sucre ajouté.',
      highlight: 'Glucides contrôlés à chaque repas',
    },
    {
      id: 'cardiaque',
      name: 'Cardiaque',
      category: 'chronic',
      description: 'Peu de graisses saturées, oméga-3, fibres : le cœur protégé.',
      highlight: 'Graisses saturées limitées',
    },
    {
      id: 'hypertension',
      name: 'Hypertension',
      category: 'chronic',
      description: 'Saveur par les herbes et épices, pas par le sel.',
      highlight: 'Sodium réduit',
    },
    {
      id: 'renale',
      name: 'Maladie rénale',
      category: 'chronic',
      description: 'Sodium, potassium et phosphore calibrés selon votre stade, dialyse incluse.',
      highlight: 'Selon votre stade',
    },
    {
      id: 'cancer',
      name: 'Cancer & chimiothérapie',
      category: 'support',
      description: "Repas riches en protéines, faciles à manger quand l'appétit manque.",
      highlight: 'Hyperprotéiné',
    },
    {
      id: 'deglutition',
      name: 'Troubles de la déglutition',
      category: 'support',
      description: 'Textures mixées, hachées ou tendres, enrichies pour éviter la dénutrition.',
      highlight: 'Textures IDDSI',
    },
    {
      id: 'fodmap',
      name: 'Côlon irritable (FODMAP)',
      category: 'support',
      description: 'Sans ail ni oignon, ingrédients pauvres en FODMAP pour un ventre apaisé.',
      highlight: 'Low FODMAP',
    },
    {
      id: 'grossesse',
      name: 'Grossesse',
      category: 'women',
      description: 'Fer, folates, calcium, et option diabète gestationnel.',
      highlight: 'Nutriments clés de la grossesse',
    },
    {
      id: 'allaitement',
      name: 'Allaitement',
      category: 'women',
      description: 'Calories et hydratation renforcées pour soutenir la lactation.',
      highlight: '+ énergie, + protéines',
    },
    {
      id: 'post-partum',
      name: 'Post-partum',
      category: 'women',
      description: 'Plats réconfortants pour récupérer : fer, protéines, bonnes graisses.',
      highlight: 'Récupération',
    },
    {
      id: 'menopause',
      name: 'Ménopause',
      category: 'women',
      description: 'Calcium, protéines et IG bas pour les os et la ligne.',
      highlight: 'Os & métabolisme',
    },
  ];

  private readonly filters: RegimeFilter[] = [
    { id: 'all', label: 'Tous les régimes' },
    { id: 'chronic', label: 'Maladies chroniques' },
    { id: 'support', label: 'Accompagnement' },
    { id: 'women', label: 'Femme & maternité' },
  ];

  getAll(): Regime[] {
    return this.regimes;
  }

  getByCategory(category: RegimeCategory | 'all'): Regime[] {
    return category === 'all'
      ? this.regimes
      : this.regimes.filter((regime) => regime.category === category);
  }

  getFilters(): RegimeFilter[] {
    return this.filters;
  }
}
