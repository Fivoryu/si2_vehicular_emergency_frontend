import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { apiConfig } from '../config/api.config';

export interface BranchItem {
  id: number;
  workshop_id: number;
  name: string;
  address: string;
  coverage_radius_km: number;
  serves_24h: boolean;
  max_concurrent_capacity: number;
  is_active: boolean;
}

export interface WorkerDashboardData {
  worker_id: number;
  account_id: number | null;
  workshop_id: number;
  workshop_name: string;
  branch: BranchItem | null;
  operational_status: string | null;
  is_available: boolean;
  average_rating: number;
  assigned_incidents: Array<Record<string, unknown>>;
  unread_notifications: number;
  permissions: string[];
}

export interface AdminDashboardData {
  total_accounts: number;
  total_clients: number;
  total_workshops: number;
  total_branches: number;
  total_workers: number;
  total_incidents: number;
  active_incidents: number;
  pending_incidents: number;
  platform_revenue: number;
  active_sessions: number;
  workshops: Array<Record<string, unknown>>;
  recent_incidents: Array<Record<string, unknown>>;
  admin_events?: Array<Record<string, unknown>>;
}

export interface ClientDashboardData {
  client_id: number;
  account_id: number;
  full_name: string;
  email: string;
  phone: string | null;
  vehicles: Array<Record<string, unknown>>;
  incidents: Array<Record<string, unknown>>;
  payments: Array<Record<string, unknown>>;
  unread_notifications: number;
  permissions: string[];
}

export interface DashboardBootstrapResponse {
  role: string;
  profile_id: number | null;
  profile_type: string | null;
  workshop_id?: number | null;
  branch_id?: number | null;
  display_name?: string | null;
  permissions?: string[];
  worker_dashboard?: WorkerDashboardData | null;
  admin_dashboard?: AdminDashboardData | null;
  client_dashboard?: ClientDashboardData | null;
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly http = inject(HttpClient);

  getMyDashboard() {
    return this.http.get<DashboardBootstrapResponse>(`${apiConfig.baseUrl}/dashboard/me`);
  }
}
