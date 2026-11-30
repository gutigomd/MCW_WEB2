import { Component, input, output } from '@angular/core';
import { DifficultyLevel, Resource } from '../shared/models/workshop.models';
import { DifficultyLabelPipe } from '../shared/pipes/difficulty-label.pipe';
import { UtcHintDirective } from '../shared/directives/utc-hint.directive';

@Component({
  selector: 'app-workshop-card',
  standalone: true,
  imports: [DifficultyLabelPipe, UtcHintDirective],
  template: `
    <article class="workshop-card">
      <h3>{{ resource().title }}</h3>
      <p>Складність: <strong>{{ resource().details.difficulty | difficultyLabel }}</strong></p>
      <p appUtcHint>Початок: {{ resource().details.startsAt }}</p>
      <p>Вільних місць учасника: {{ resource().available }}</p>
      <button type="button" (click)="difficultyChange.emit({ id: resource().id, next: 'Advanced' })">
        Підвищити складність
      </button>
    </article>
  `,
})
export class WorkshopCardComponent {
  readonly resource = input.required<Resource>();
  readonly difficultyChange = output<{ id: string; next: DifficultyLevel }>();
}
