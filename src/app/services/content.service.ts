import { Injectable } from '@angular/core';
import { NavLink, Step, ValueItem } from '../models/content.model';
import { Plan } from '../models/plan.model';

@Injectable({ providedIn: 'root' })
export class ContentService {
  getNavLinks(): NavLink[] {
    return [
      { label: 'Spécialités', anchor: 'specialites' },
      { label: 'Comment ça marche', anchor: 'comment-ca-marche' },
      { label: 'Formules', anchor: 'formules' },
      { label: 'Professionnels de santé', anchor: 'professionnels' },
    ];
  }

  getSteps(): Step[] {
    return [
      {
        number: '01',
        title: 'Choisissez votre profil',
        description: 'Un ou plusieurs régimes : diabète et hypertension se combinent.',
      },
      {
        number: '02',
        title: 'Bilan avec une diététicienne',
        description: 'Ordonnance, analyses, allergies : on ajuste calories, sel, potassium, textures.',
      },
      {
        number: '03',
        title: 'On cuisine pour vous',
        description: 'Recettes tunisiennes revisitées, pesées et étiquetées une par une.',
      },
      {
        number: '04',
        title: 'Livré frais, prêt à réchauffer',
        description: 'Chaîne du froid respectée, livraison [JOURS / CRÉNEAUX].',
      },
    ];
  }

  getValues(): ValueItem[] {
    return [
      {
        title: 'Cuisine tunisienne revisitée',
        description: 'Couscous, mloukhia, chorba : réinventés pour votre régime, jamais fades.',
      },
      {
        title: 'Transparence totale',
        description: 'Calories, glucides, sel, potassium, phosphore affichés sur chaque plat.',
      },
      {
        title: 'Toute la famille à table',
        description: 'Un même menu décliné : version diabétique pour papa, version grossesse pour maman.',
      },
      {
        title: 'Textures sécurisées',
        description: 'Mixé, haché, tendre : textures conformes au référentiel international IDDSI.',
      },
    ];
  }

  getPlans(): Plan[] {
    return [
      {
        id: 'essentiel',
        name: 'Essentiel',
        description: 'Le déjeuner adapté, 5 jours / semaine.',
        price: '[PRIX]',
        unit: 'DT / sem.',
        featured: false,
      },
      {
        id: 'equilibre',
        name: 'Équilibré',
        description: 'Déjeuner + dîner + suivi diététique mensuel.',
        price: '[PRIX]',
        unit: 'DT / sem.',
        featured: true,
        badge: 'Le plus choisi',
      },
      {
        id: 'premium',
        name: 'Premium',
        description: 'Journée complète, collations, suivi hebdomadaire.',
        price: '[PRIX]',
        unit: 'DT / sem.',
        featured: false,
      },
    ];
  }
}
