export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export const DIFFICULTY_UA: Record<DifficultyLevel, string> = {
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

export interface BookingRequest {
  id: string;
  resourceId: string;
  quantity: number;
  status: 'Active' | 'Cancelled';
  unitPriceMinor: number;
  totalMinor: number;
  customerCode: string;
  createdAt: string;
}
