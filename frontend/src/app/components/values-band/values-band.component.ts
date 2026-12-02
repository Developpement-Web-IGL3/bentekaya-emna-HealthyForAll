import { Component, inject } from '@angular/core';
import { NgFor } from '@angular/common';
import { ContentService } from '../../services/content.service';
import { ValueItem } from '../../models/content.model';

@Component({
  selector: 'app-values-band',
  imports: [NgFor],
  templateUrl: './values-band.component.html',
  styleUrl: './values-band.component.scss',
})
export class ValuesBandComponent {
  readonly values: ValueItem[] = inject(ContentService).getValues();
}
