import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { DifficultyLevel, Resource } from '../shared/models/workshop.models';

export function tagsArrayValidator(control: AbstractControl): ValidationErrors | null {
  const values = control.value as string[];
  if (!Array.isArray(values)) return { invalidTags: true };
  if (values.length > 5) return { maxTagsExceeded: true };
  const normalized = values.map((v) => v.trim().toLowerCase());
  if (normalized.some((v) => v.length < 1 || v.length > 24)) return { emptyOrLongTag: true };
  if (new Set(normalized).size !== normalized.length) return { duplicateTag: true };
  return null;
}

@Component({
  selector: 'app-workshop-editor',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSave()">
      <input formControlName="title" aria-label="Назва заняття" />
      <input type="number" formControlName="priceMinor" aria-label="Ціна в копійках" />
      <select formControlName="difficulty" aria-label="Складність">
        <option value="Beginner">Початковий рівень</option>
        <option value="Intermediate">Середній рівень</option>
        <option value="Advanced">Просунутий рівень</option>
      </select>
      <button type="submit">Зберегти</button>
    </form>
  `,
})
export class WorkshopEditorComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly isConflict409 = signal(false);
  readonly savedSuccessfully = signal(false);

  readonly form = this.fb.group({
    title: this.fb.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    priceMinor: this.fb.control(0, [Validators.required, Validators.min(0), Validators.max(100000000)]),
    available: this.fb.control(1, [Validators.required, Validators.min(0), Validators.max(10000)]),
    startsAt: this.fb.control('2026-12-01T10:00:00Z', [Validators.required]),
    difficulty: this.fb.control<DifficultyLevel>('Beginner', [Validators.required]),
    tags: this.fb.array<string>([], [tagsArrayValidator]),
  });

  resetFromDto(dto: Resource): void {
    this.form.reset({
      title: dto.title,
      priceMinor: dto.priceMinor,
      available: dto.available,
      startsAt: dto.details.startsAt,
      difficulty: dto.details.difficulty,
    });
    this.form.controls.tags.clear();
    dto.tags.forEach((t) => this.form.controls.tags.push(this.fb.control(t)));
    this.form.markAsPristine();
    this.savedSuccessfully.set(false);
    this.isConflict409.set(false);
  }

  onSave(): void {
    if (this.form.invalid) return;
    this.savedSuccessfully.set(true);
    this.form.markAsPristine();
  }

  canDeactivate(): boolean {
    if (this.savedSuccessfully()) return true;
    if (this.isConflict409() || this.form.dirty) {
      return window.confirm('Є незбережені зміни форми творчого заняття. Вийти без збереження?');
    }
    return true;
  }
}
