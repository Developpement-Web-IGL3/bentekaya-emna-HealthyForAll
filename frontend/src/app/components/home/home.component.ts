import { Component } from '@angular/core';
import { HeroComponent } from '../hero/hero.component';
import { SpecialtiesComponent } from '../specialties/specialties.component';
import { HowItWorksComponent } from '../how-it-works/how-it-works.component';
import { ValuesBandComponent } from '../values-band/values-band.component';
import { PricingComponent } from '../pricing/pricing.component';
import { ProBannerComponent } from '../pro-banner/pro-banner.component';

@Component({
  selector: 'app-home',
  imports: [
    HeroComponent,
    SpecialtiesComponent,
    HowItWorksComponent,
    ValuesBandComponent,
    PricingComponent,
    ProBannerComponent,
  ],
  template: `
    <app-hero />
    <app-specialties />
    <app-how-it-works />
    <app-values-band />
    <app-pricing />
    <app-pro-banner />
  `,
})
export class HomeComponent {}
