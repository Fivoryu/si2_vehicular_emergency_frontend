import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AvailabilityUpdate {
  is_available?: boolean;
  max_concurrent_capacity?: number;
  availability_state?: string;
}

export interface AvailabilityResponse {
  id: number;
  is_available: boolean;
  current_concurrent_capacity: number;
  max_concurrent_capacity: number;
  availability_state: string;
  updated_at: string;
}

@Injectable({
  providedIn: 'root',
})
export class AvailabilityService {
  private readonly http = inject(HttpClient);

  updateWorkshopAvailability(workshopId: number, payload: AvailabilityUpdate): Observable<AvailabilityResponse> {
    return this.http.patch<AvailabilityResponse>(`/api/v1/workshops/${workshopId}/availability`, payload);
  }
}
