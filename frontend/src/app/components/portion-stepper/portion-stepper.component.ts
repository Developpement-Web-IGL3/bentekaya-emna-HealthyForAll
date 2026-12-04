import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIf } from '@angular/common';

/**
 * Child component: the amount of one ingredient (e.g. "Blanc de poulet 130 g") with − / + buttons.
 * It doesn't know the rules: min, max and step come in through @Input (from PortionService), and
 * it only reports the wanted amount through @Output. The service clamps it again anyway.
 */
@Component({
  selector: 'app-portion-stepper',
  imports: [NgIf],
  templateUrl: './portion-stepper.component.html',
  styleUrl: './portion-stepper.component.scss',
})
export class PortionStepperComponent {
  /** Kind shown before the ingredient: "Protéine" or "Glucide". */
  @Input({ required: true }) type = '';
  @Input({ required: true }) ingredient = '';
  @Input({ required: true }) grammes = 0;
  /** Standard amount of the meal, to show when the amount was changed. */
  @Input({ required: true }) reference = 0;
  @Input({ required: true }) min = 0;
  @Input({ required: true }) max = 0;
  @Input() pas = 10;

  @Output() grammesChange = new EventEmitter<number>();

  get modifie(): boolean {
    return this.grammes !== this.reference;
  }

  moins(): void {
    this.grammesChange.emit(this.grammes - this.pas);
  }

  plus(): void {
    this.grammesChange.emit(this.grammes + this.pas);
  }
}
