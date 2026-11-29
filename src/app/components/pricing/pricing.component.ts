import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { ContentService } from '../../services/content.service';
import { Plan } from '../../models/plan.model';

@Component({
  selector: 'app-pricing',
  imports: [NgFor, NgIf],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.scss',
})
export class PricingComponent {
  readonly plans: Plan[] = inject(ContentService).getPlans();
}
