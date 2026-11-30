import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { BookingRequest, DifficultyLevel, Resource } from '../shared/models/workshop.models';

@Injectable({ providedIn: 'root' })
export class WorkshopStateService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  private readonly _resources = signal<Resource[]>([]);
  private readonly _selectedResource = signal<Resource | null>(null);
  private readonly _draftQuantity = signal<number>(1);
  private readonly _requests = signal<BookingRequest[]>([]);

  readonly resources = this._resources.asReadonly();
  readonly selectedResource = this._selectedResource.asReadonly();
  readonly draftQuantity = this._draftQuantity.asReadonly();
  readonly requests = this._requests.asReadonly();

  readonly preliminaryTotalMinor = computed(() => {
    const res = this._selectedResource();
    const qty = this._draftQuantity();
    if (!res || qty < 1) return 0;
    return res.priceMinor * qty;
  });

  setResources(items: Resource[]): void {
    this._resources.set(items);
  }

  selectResource(resource: Resource | null): void {
    this._selectedResource.set(resource);
  }

  setDraftQuantity(qty: number): void {
    this._draftQuantity.set(qty);
  }

  updateResourceDifficultyImmutable(id: string, difficulty: DifficultyLevel): void {
    this._resources.update((list) =>
      list.map((item) =>
        item.id === id ? { ...item, details: { ...item.details, difficulty } } : item
      )
    );
  }

  cancelBooking(requestId: string) {
    return this.http
      .post<BookingRequest>(`${this.baseUrl}/requests/${requestId}/cancel`, {})
      .pipe(
        tap((updatedReq) => {
          this._requests.update((list) =>
            list.map((r) => (r.id === updatedReq.id ? updatedReq : r))
          );
          this.refreshResourceById(updatedReq.resourceId).subscribe();
        })
      );
  }

  refreshResourceById(resourceId: string) {
    return this.http.get<Resource>(`${this.baseUrl}/resources/${resourceId}`).pipe(
      tap((fresh) => {
        this._resources.update((list) =>
          list.map((item) => (item.id === fresh.id ? fresh : item))
        );
        if (this._selectedResource()?.id === fresh.id) {
          this._selectedResource.set(fresh);
        }
      })
    );
  }
}
