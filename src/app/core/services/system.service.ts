import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { apiConfig } from '../config/api.config';

export interface SystemInfo {
  service: string;
  environment: string;
  aws_region: string;
  storage_bucket: string;
}

@Injectable({
  providedIn: 'root',
})
export class SystemService {
  private readonly http = inject(HttpClient);

  getSystemInfo() {
    return this.http.get<SystemInfo>(`${apiConfig.baseUrl}/system/info`);
  }
}
