import { Directive, ElementRef, inject, OnInit } from '@angular/core';

@Directive({ selector: '[appUtcHint]', standalone: true })
export class UtcHintDirective implements OnInit {
  private readonly el = inject(ElementRef<HTMLElement>);

  ngOnInit(): void {
    this.el.nativeElement.setAttribute('title', 'Час відображено у стандарті UTC (ISO 8601)');
  }
}
