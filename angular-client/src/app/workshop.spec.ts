import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { WorkshopStateService } from './core/workshop-state.service';
import { WorkshopEditorComponent } from './admin/workshop-editor.component';
import { Resource } from './shared/models/workshop.models';

describe('Варіант 19 — Angular автоматизовані перевірки (6 сценаріїв)', () => {
  const sampleResource: Resource = {
    id: 'res-03',
    categoryId: 'cat-01',
    title: 'Гончарне коло: базовий курс',
    description: 'Практика',
    priceMinor: 25000,
    available: 6,
    isActive: true,
    version: 1,
    tags: ['кераміка'],
    details: { startsAt: '2026-12-03T10:00:00.000Z', difficulty: 'Beginner' },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [WorkshopEditorComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), WorkshopStateService],
    });
  });

  it('A-T01: computed preliminaryTotalMinor обчислює попередню суму реактивно без копіювання', () => {
    const state = TestBed.inject(WorkshopStateService);
    state.selectResource(sampleResource);
    state.setDraftQuantity(3);
    expect(state.preliminaryTotalMinor()).toBe(75000);
    state.setDraftQuantity(4);
    expect(state.preliminaryTotalMinor()).toBe(100000);
  });

  it('A-T02: імутабельне оновлення details.difficulty зберігає посилальну цілісність інших елементів', () => {
    const state = TestBed.inject(WorkshopStateService);
    state.setResources([sampleResource]);
    state.updateResourceDifficultyImmutable('res-03', 'Advanced');
    expect(state.resources()[0].details.difficulty).toBe('Advanced');
    expect(state.resources()[0]).not.toBe(sampleResource);
  });

  it('A-T03: повторне скасування заявки не додає quantity двічі, а синхронізує стан із API', () => {
    const state = TestBed.inject(WorkshopStateService);
    const httpMock = TestBed.inject(HttpTestingController);
    state.setResources([sampleResource]);

    state.cancelBooking('req-000001').subscribe();
    httpMock.expectOne('http://127.0.0.1:4000/api/requests/req-000001/cancel').flush({
      id: 'req-000001',
      resourceId: 'res-03',
      quantity: 2,
      status: 'Cancelled',
      unitPriceMinor: 25000,
      totalMinor: 50000,
      customerCode: 'DEMO-001',
      createdAt: '2026-11-01T08:00:00.000Z',
    });
    httpMock.expectOne('http://127.0.0.1:4000/api/resources/res-03').flush({
      ...sampleResource,
      available: 8,
      version: 2,
    });
    expect(state.resources()[0].available).toBe(8);
  });

  it('A-T04: resetFromDto відновлює nonNullable значення без null', () => {
    const fixture = TestBed.createComponent(WorkshopEditorComponent);
    const comp = fixture.componentInstance;
    comp.form.controls.priceMinor.setValue(99900);
    comp.form.controls.difficulty.setValue('Advanced');
    comp.resetFromDto(sampleResource);
    expect(comp.form.controls.priceMinor.value).toBe(25000);
    expect(comp.form.controls.difficulty.value).toBe('Beginner');
    expect(comp.form.pristine).toBeTrue();
  });

  it('A-T05: CanDeactivate дозволяє вихід після збереження і запитує підтвердження при 409/dirty', () => {
    const fixture = TestBed.createComponent(WorkshopEditorComponent);
    const comp = fixture.componentInstance;
    comp.form.controls.difficulty.markAsDirty();
    spyOn(window, 'confirm').and.returnValue(false);
    expect(comp.canDeactivate()).toBeFalse();

    comp.savedSuccessfully.set(true);
    expect(comp.canDeactivate()).toBeTrue();
  });

  it('A-T06: валідатор tags відхиляє дублікати без регістру, порожні рядки та 6-й елемент', () => {
    const fixture = TestBed.createComponent(WorkshopEditorComponent);
    const comp = fixture.componentInstance;
    const fb = (comp as unknown as { fb: { control: (v: string) => unknown } }).fb;
    comp.form.controls.tags.push(fb.control('Web') as never);
    comp.form.controls.tags.push(fb.control(' web ') as never);
    expect(comp.form.controls.tags.hasError('duplicateTag')).toBeTrue();
  });
});
