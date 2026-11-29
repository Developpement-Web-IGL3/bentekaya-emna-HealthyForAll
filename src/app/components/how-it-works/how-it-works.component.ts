import { Component, inject } from '@angular/core';
import { NgFor } from '@angular/common';
import { ContentService } from '../../services/content.service';
import { Step } from '../../models/content.model';

@Component({
  selector: 'app-how-it-works',
  imports: [NgFor],
  templateUrl: './how-it-works.component.html',
  styleUrl: './how-it-works.component.scss',
})
export class HowItWorksComponent {
  readonly steps: Step[] = inject(ContentService).getSteps();
}
