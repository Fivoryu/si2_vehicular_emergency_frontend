import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { apiConfig } from '../config/api.config';

export interface AdminAccountItem {
  id: number;
  email: string;
  phone: string | null;
  role: string | null;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_access_at: string | null;
}

export interface AdminWorkshopItem {
  id: number;
  trade_name: string;
  city: string;
  email: string;
  is_active: boolean;
  is_available: boolean;
  is_admin_approved: boolean;
  availability_state: string | null;
  approval_notes: string | null;
  registered_at: string;
}

export interface AdminEventItem {
  id: number;
  admin_id: number | null;
  entity: string;
  entity_id: number | null;
  action: string;
  notes: string | null;
  event_at: string;
}

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly http = inject(HttpClient);

  listAccounts() {
    return this.http.get<AdminAccountItem[]>(`${apiConfig.baseUrl}/admin/accounts`);
  }

  updateAccountStatus(accountId: number, isActive: boolean, notes?: string) {
    return this.http.patch<AdminAccountItem>(`${apiConfig.baseUrl}/admin/accounts/${accountId}/status`, {
      is_active: isActive,
      notes,
    });
  }

  listWorkshops() {
    return this.http.get<AdminWorkshopItem[]>(`${apiConfig.baseUrl}/admin/workshops`);
  }

  updateWorkshopApproval(workshopId: number, isApproved: boolean, notes?: string) {
    return this.http.patch<AdminWorkshopItem>(`${apiConfig.baseUrl}/admin/workshops/${workshopId}/approval`, {
      is_admin_approved: isApproved,
      notes,
    });
  }

  listEvents() {
    return this.http.get<AdminEventItem[]>(`${apiConfig.baseUrl}/admin/events`);
  }
}
