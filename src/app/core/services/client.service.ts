import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { apiConfig } from '../config/api.config';

export interface VehicleCreate {
  owner_id: number;
  plate: string;
  brand: string;
  model: string;
  year?: number | null;
  color?: string | null;
  vehicle_type?: string | null;
}

export interface VehicleResponse {
  id: number;
  owner_id: number;
  plate: string;
  brand: string;
  model: string;
  year?: number | null;
  color?: string | null;
  vehicle_type?: string | null;
  registered_at: string;
}

export interface EmergencyCreate {
  client_id: number;
  vehicle_id: number;
  priority_name: string;
  incident_latitude: number;
  incident_longitude: number;
  address_text: string;
  description_text: string;
  manual_incident_type?: string | null;
}

export interface EmergencyResponse {
  id: number;
  client_id: number;
  vehicle_id: number;
  status: string;
  priority: string;
  reported_at: string;
}

export interface EvidenceCreate {
  incident_id: number;
  evidence_type: string;
  resource_url: string;
  audio_transcription?: string | null;
  ai_analysis?: string | null;
  visual_order?: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private readonly http = inject(HttpClient);

  registerVehicle(payload: VehicleCreate) {
    return this.http.post<VehicleResponse>(`${apiConfig.baseUrl}/clients/vehicles`, payload);
  }

  reportEmergency(payload: EmergencyCreate) {
    return this.http.post<EmergencyResponse>(`${apiConfig.baseUrl}/emergencies`, payload);
  }

  addEvidence(payload: EvidenceCreate) {
    return this.http.post<{ id: number; resource_url: string }>(`${apiConfig.baseUrl}/emergencies/${payload.incident_id}/evidences`, {
      evidence_type: payload.evidence_type,
      resource_url: payload.resource_url,
      audio_transcription: payload.audio_transcription,
      ai_analysis: payload.ai_analysis,
      visual_order: payload.visual_order,
    });
  }
}
