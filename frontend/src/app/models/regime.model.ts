export type RegimeCategory = 'chronic' | 'support' | 'women';

export interface Regime {
  id: string;
  name: string;
  category: RegimeCategory;
  description: string;
  highlight: string;
}

export interface RegimeFilter {
  id: RegimeCategory | 'all';
  label: string;
}

export const REGIME_CATEGORY_LABELS: Record<RegimeCategory, string> = {
  chronic: 'Maladies chroniques',
  support: 'Accompagnement',
  women: 'Femme & maternité',
};
