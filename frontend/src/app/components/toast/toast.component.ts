import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';

/**
 * Short message pinned at the bottom of the screen, e.g. after "Ajouter à ma semaine".
 * Announced by screen readers through role="status" (or "alert" for an error).
 * It doesn't disappear on its own: the client closes it, or the next message replaces it.
 */
@Component({
  selector: 'app-toast',
  imports: [NgIf, RouterLink],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
})
export class ToastComponent {
  @Input() message: string | null = null;
  @Input() erreur = false;
  /** Optional link shown after the message (router commands, e.g. ['/composer']). */
  @Input() lien: string[] | null = null;
  @Input() lienTexte = '';

  @Output() fermer = new EventEmitter<void>();
}
