import { Component, input } from '@angular/core';

@Component({
  selector: 'app-panel-card',
  standalone: true,
  template: `
    <section class="panel-card">
      <header><h3>{{ heading() }}</h3></header>
      <div class="panel-body"><ng-content /></div>
      <footer class="panel-actions"><ng-content select="[panel-actions]" /></footer>
    </section>
  `,
})
export class PanelCardComponent {
  readonly heading = input.required<string>();
}
