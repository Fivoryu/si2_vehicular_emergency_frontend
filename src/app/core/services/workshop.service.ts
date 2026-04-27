import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

import { apiConfig } from '../config/api.config';
import { WorkshopProfile } from './auth.service';

export interface AvailabilityPayload {
  is_available: boolean;
  max_concurrent_capacity: number;
  availability_state?: string | null;
  current_concurrent_capacity?: number | null;
  accepts_requests?: boolean | null;
  notes?: string | null;
}

export interface EmergencyItem {
  id: number;
  client_name: string;
  client_phone: string;
  vehicle_label: string;
  plate: string;
  city: string | null;
  address_text: string | null;
  manual_incident_type: string | null;
  final_classification: string | null;
  priority: string;
  status: string;
  estimated_cost: number | null;
  final_cost: number | null;
  eta_minutes: number | null;
  workshop_distance_km: number | null;
  reported_at: string;
  assigned_worker_name: string | null;
  evidence_count: number;
}

export interface RequestFilters {
  status_name?: string | null;
  priority_name?: string | null;
  location?: string | null;
  search?: string | null;
  reported_from?: string | null;
  reported_to?: string | null;
}

export interface WorkshopMetrics {
  active_incidents: number;
  pending_incidents: number;
  completed_today: number;
  active_workers: number;
  available_workers: number;
  total_branches: number;
  average_rating: number;
  acceptance_rate: number;
  recent_revenue: number;
  availability_state: string | null;
  current_capacity: number;
  accepts_requests: boolean;
}

export interface WorkerItem {
  id: number;
  account_id: number | null;
  branch_id: number | null;
  first_name: string;
  last_name: string;
  national_id: string;
  phone: string | null;
  email: string | null;
  main_specialty: string | null;
  operational_status: string | null;
  is_available: boolean;
  current_latitude: number | null;
  current_longitude: number | null;
  last_location_at: string | null;
  average_rating: number;
}

export interface WorkerCreatePayload {
  first_name: string;
  last_name: string;
  national_id: string;
  email: string;
  phone?: string | null;
  password: string;
  branch_id?: number | null;
  main_specialty?: string | null;
}

export interface WorkshopCatalog {
  specialties: string[];
  workers: WorkerItem[];
  branches: Array<{
    id: number;
    workshop_id: number;
    name: string;
    address: string;
    coverage_radius_km: number;
    serves_24h: boolean;
    max_concurrent_capacity: number;
    is_active: boolean;
  }>;
  cities: string[];
}

export interface DailyMetric {
  id: number;
  metric_date: string;
  total_incidents: number;
  incidents_by_type: Record<string, number> | null;
  avg_assignment_seconds: number | null;
  avg_service_minutes: number | null;
  workshop_acceptance_rate: number | null;
  platform_revenue: number | null;
}

export interface IncidentDetail {
  id: number;
  client_name: string;
  client_phone: string;
  vehicle: Record<string, unknown>;
  workshop: Record<string, unknown> | null;
  worker: Record<string, unknown> | null;
  branch: Record<string, unknown> | null;
  status: string;
  priority: string;
  description_text: string | null;
  address_text: string | null;
  coordinates: Record<string, unknown>;
  manual_incident_type: string | null;
  ai_incident_type: string | null;
  ai_confidence: number | null;
  final_classification: string | null;
  estimated_cost: number | null;
  final_cost: number | null;
  eta_minutes: number | null;
  eta_at: string | null;
  eta_last_calculated_at: string | null;
  workshop_distance_km: number | null;
  payment_status: string | null;
  payment_method: string | null;
  payment_summary: Record<string, unknown> | null;
  evidences: Array<Record<string, unknown>>;
  history: Array<Record<string, unknown>>;
  assignments: Array<Record<string, unknown>>;
  worker_assignment_history: Array<Record<string, unknown>>;
  notifications: Array<Record<string, unknown>>;
  ai_inferences: Array<Record<string, unknown>>;
}

@Injectable({
  providedIn: 'root',
})
export class WorkshopService {
  private readonly http = inject(HttpClient);

  getWorkshopProfile(workshopId: number) {
    return this.http.get<WorkshopProfile>(`${apiConfig.baseUrl}/workshops/${workshopId}`);
  }

  getBranches(workshopId: number) {
    return this.http.get<WorkshopCatalog['branches']>(`${apiConfig.baseUrl}/workshops/${workshopId}/branches`);
  }

  updateAvailability(workshopId: number, payload: AvailabilityPayload) {
    return this.http.patch<WorkshopProfile>(`${apiConfig.baseUrl}/workshops/${workshopId}/availability`, payload);
  }

  getRequests(workshopId: number, filters: RequestFilters = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && String(value).trim() !== '') {
        params = params.set(key, String(value).trim());
      }
    });
    return this.http.get<EmergencyItem[]>(`${apiConfig.baseUrl}/workshops/${workshopId}/requests`, { params });
  }

  getDashboard(workshopId: number) {
    return this.http.get<WorkshopMetrics>(`${apiConfig.baseUrl}/workshops/${workshopId}/dashboard`);
  }

  getCatalog(workshopId: number) {
    return this.http.get<WorkshopCatalog>(`${apiConfig.baseUrl}/workshops/${workshopId}/catalog`);
  }

  createWorker(workshopId: number, payload: WorkerCreatePayload) {
    return this.http.post<WorkerItem>(`${apiConfig.baseUrl}/workshops/${workshopId}/workers`, payload);
  }

  getDailyMetrics() {
    return this.http.get<DailyMetric[]>(`${apiConfig.baseUrl}/workshops/metrics/daily`);
  }

  getIncidentDetail(incidentId: number) {
    return this.http.get<IncidentDetail>(`${apiConfig.baseUrl}/emergencies/${incidentId}`);
  }

  decideRequest(emergencyId: number, workshopId: number, accepted: boolean) {
    return this.http.patch<EmergencyItem>(`${apiConfig.baseUrl}/emergencies/${emergencyId}/decision`, {
      workshop_id: workshopId,
      accepted,
    });
  }

  updateStatus(emergencyId: number, status: string) {
    return this.http.patch<EmergencyItem>(`${apiConfig.baseUrl}/emergencies/${emergencyId}/status`, {
      status_name: status,
    });
  }
}
