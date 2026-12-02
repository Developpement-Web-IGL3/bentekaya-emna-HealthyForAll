import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';
import { PrixPipe } from '../../pipes/prix.pipe';

/** Shows the spent / remaining budget. Pure display: all numbers come from the parent. */
@Component({
  selector: 'app-budget-resume',
  imports: [NgIf, PrixPipe],
  templateUrl: './budget-resume.component.html',
  styleUrl: './budget-resume.component.scss',
})
export class BudgetResumeComponent {
  @Input({ required: true }) budget = 0;
  @Input({ required: true }) total = 0;
  @Input() nombrePlats = 0;

  get restant(): number {
    return Math.round((this.budget - this.total) * 1000) / 1000;
  }

  /** Width of the bar, capped at 100 %. */
  get pourcentage(): number {
    return this.budget > 0 ? Math.min(100, (this.total / this.budget) * 100) : 0;
  }
}
