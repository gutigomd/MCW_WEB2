export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  Beginner: 'Початковий рівень',
  Intermediate: 'Середній рівень',
  Advanced: 'Просунутий рівень',
};

export interface Category {
  id: string;
  name: string;
}

export interface WorkshopDetails {
  startsAt: string;
  difficulty: DifficultyLevel;
}

export interface Resource {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  priceMinor: number;
  available: number;
  isActive: boolean;
  version: number;
  tags: string[];
  details: WorkshopDetails;
}

export type RequestStatus = 'Active' | 'Cancelled';

export interface BookingRequest {
  id: string;
  resourceId: string;
  quantity: number;
  status: RequestStatus;
  unitPriceMinor: number;
  totalMinor: number;
  customerCode: string;
  createdAt: string;
}

export interface SummaryDto {
  resourceCount: number;
  activeResourceCount: number;
  availableUnits: number;
  activeRequestCount: number;
  cancelledRequestCount: number;
  reservedUnits: number;
  activeAmountMinor: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ResourceQueryParams {
  q?: string;
  categoryId?: string;
  minPriceMinor?: number;
  maxPriceMinor?: number;
  minAvailable?: number;
  dateFrom?: string;
  dateTo?: string;
  field?: 'difficulty';
  value?: DifficultyLevel;
  sort?: 'title' | 'priceAsc' | 'priceDesc' | 'dateAsc';
  page?: number;
  pageSize?: number;
  includeInactive?: boolean;
}
