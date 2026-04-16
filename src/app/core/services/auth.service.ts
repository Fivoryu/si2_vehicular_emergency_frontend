import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

import { apiConfig } from '../config/api.config';

export interface WorkshopRegisterPayload {
  owner_first_name: string;
  owner_last_name: string;
  email: string;
  phone: string;
  password: string;
  trade_name: string;
  legal_name?: string | null;
  tax_id?: string | null;
  address: string;
  city: string;
  coverage_radius_km: number;
  serves_24h: boolean;
  max_concurrent_capacity: number;
}

export interface ClientRegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  channel?: string;
  platform?: string | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user_id: number;
  role: string;
  profile_id?: number | null;
  profile_type?: string | null;
  workshop_id?: number | null;
  branch_id?: number | null;
  display_name?: string | null;
  permissions?: string[];
  session_id?: number | null;
}

const AUTH_STORAGE_KEY = 'asistencia_vehicular_auth';

export interface WorkshopProfile {
  id: number;
  trade_name: string;
  legal_name: string | null;
  tax_id: string | null;
  email: string;
  phone: string;
  address: string;
  city: string;
  coverage_radius_km: number;
  serves_24h: boolean;
  max_concurrent_capacity: number;
  is_available: boolean;
  availability_state?: string | null;
  current_concurrent_capacity?: number;
  accepts_requests?: boolean;
  is_admin_approved?: boolean;
  approved_at?: string | null;
  approval_notes?: string | null;
  average_rating: number;
  total_ratings: number;
  primary_owner?: {
    id: number;
    account_id: number;
    first_name: string;
    last_name: string;
    national_id: string;
    email: string;
    phone: string | null;
  } | null;
  branches?: Array<{
    id: number;
    workshop_id: number;
    name: string;
    address: string;
    coverage_radius_km: number;
    serves_24h: boolean;
    max_concurrent_capacity: number;
    is_active: boolean;
  }>;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);

  registerWorkshop(payload: WorkshopRegisterPayload) {
    return this.http.post<WorkshopProfile>(`${apiConfig.baseUrl}/auth/register/workshop`, payload);
  }

  registerClient(payload: ClientRegisterPayload) {
    return this.http.post<{ id: number; email: string; first_name: string; last_name: string }>(
      `${apiConfig.baseUrl}/auth/register/client`,
      payload,
    );
  }

  login(payload: LoginPayload) {
    return this.http
      .post<AuthResponse>(`${apiConfig.baseUrl}/auth/login`, { channel: 'web', platform: 'web', ...payload })
      .pipe(tap((session) => this.saveSession(session)));
  }

  logout() {
    return this.http.post<{ detail: string }>(`${apiConfig.baseUrl}/auth/logout`, { reason: 'logout' }).pipe(
      tap(() => this.clearSession()),
    );
  }

  saveSession(session: AuthResponse): void {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  }

  getStoredSession(): AuthResponse | null {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthResponse;
    } catch {
      this.clearSession();
      return null;
    }
  }

  getAccessToken(): string | null {
    return this.getStoredSession()?.access_token ?? null;
  }

  clearSession(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  canAccessWebDashboard(role: string): boolean {
    return ['propietario_taller', 'trabajador', 'admin', 'cliente'].includes(role);
  }
}
