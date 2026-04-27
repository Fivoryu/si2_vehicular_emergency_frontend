import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe, NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService, AuthResponse, WorkshopProfile } from './core/services/auth.service';
import { DashboardBootstrapResponse, DashboardService } from './core/services/dashboard.service';
import {
  DailyMetric,
  EmergencyItem,
  IncidentDetail,
  RequestFilters,
  WorkshopCatalog,
  WorkshopMetrics,
  WorkerCreatePayload,
  WorkshopService,
} from './core/services/workshop.service';
import { ClientService } from './core/services/client.service';
import { AdminAccountItem, AdminEventItem, AdminService, AdminWorkshopItem } from './core/services/admin.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly dashboardService = inject(DashboardService);
  private readonly workshopService = inject(WorkshopService);
  private readonly clientService = inject(ClientService);
  private readonly adminService = inject(AdminService);

  workshopProfile: WorkshopProfile | null = null; 
  authInfo: AuthResponse | null = null;
  dashboardBootstrap: DashboardBootstrapResponse | null = null;
  requests: EmergencyItem[] = [];
  metrics: WorkshopMetrics | null = null;
  catalog: WorkshopCatalog | null = null;
  dailyMetrics: DailyMetric[] = [];
  selectedIncident: IncidentDetail | null = null;
  adminAccounts: AdminAccountItem[] = [];
  adminWorkshops: AdminWorkshopItem[] = [];
  adminEvents: AdminEventItem[] = [];
  clientVehicles: Array<{ id: number; plate: string; brand: string; model: string }> = [];
  clientIncidents: Array<{ id: number; status: string; priority: string; reported_at: string }> = [];
  feedback = '';
  screen: 'landing' | 'auth' | 'dashboard' = 'landing';
  authView: 'login' | 'register' = 'login';
  registerType: 'client' | 'workshop' = 'workshop';
  panelView = 'overview';
  sidebarCollapsed = false;

  get visibleRequests(): EmergencyItem[] {
    return this.requests.slice(0, 8);
  }

  get pendingRequests(): EmergencyItem[] {
    return this.requests.filter((request) => request.status === 'pendiente').slice(0, 6);
  }

  get activeRequests(): EmergencyItem[] {
    return this.requests
      .filter((request) => ['asignado', 'tecnico_asignado', 'en_camino', 'trabajando'].includes(request.status))
      .slice(0, 6);
  }

  get availableWorkersCount(): number {
    return this.catalog?.workers.filter((worker) => worker.is_available).length ?? 0;
  }

  get latestRevenue(): number {
    return this.metrics?.recent_revenue ?? this.dailyMetrics[0]?.platform_revenue ?? 0;
  }

  get currentRole(): string | null {
    return this.authInfo?.role ?? null;
  }

  get isWorkshopOwner(): boolean {
    return this.currentRole === 'propietario_taller';
  }

  get isWorker(): boolean {
    return this.currentRole === 'trabajador';
  }

  get isAdmin(): boolean {
    return this.currentRole === 'admin';
  }

  get isClient(): boolean {
    return this.currentRole === 'cliente';
  }

  get workshopBranches() {
    return this.catalog?.branches ?? this.workshopProfile?.branches ?? [];
  }

  get currentPermissions(): string[] {
    return this.authInfo?.permissions ?? this.dashboardBootstrap?.permissions ?? [];
  }

  get canAccessDashboard(): boolean {
    return this.authInfo ? this.authService.canAccessWebDashboard(this.authInfo.role) : false;
  }

  get sidebarTitle(): string {
    if (this.sidebarCollapsed) {
      if (this.isWorkshopOwner) {
        return 'TW';
      }
      if (this.isWorker) {
        return 'WK';
      }
      if (this.isAdmin) {
        return 'AD';
      }
      if (this.isClient) {
        return 'CL';
      }
      return 'AV';
    }
    if (this.isWorkshopOwner) {
      return this.workshopProfile?.trade_name || 'Dashboard';
    }
    if (this.isWorker) {
      return this.dashboardBootstrap?.worker_dashboard?.workshop_name || this.authInfo?.display_name || 'Dashboard';
    }
    return this.authInfo?.display_name || 'Dashboard';
  }

  readonly registerForm = this.fb.nonNullable.group({
    owner_first_name: ['', [Validators.required]],
    owner_last_name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    trade_name: ['', [Validators.required]],
    legal_name: [''],
    tax_id: [''],
    address: ['', [Validators.required]],
    city: ['', [Validators.required]],
    coverage_radius_km: [30, [Validators.required, Validators.min(1)]],
    serves_24h: [false, [Validators.required]],
    max_concurrent_capacity: [3, [Validators.required, Validators.min(1)]],
  });

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly clientRegisterForm = this.fb.nonNullable.group({
    first_name: ['', [Validators.required]],
    last_name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly availabilityForm = this.fb.nonNullable.group({
    is_available: [true, [Validators.required]],
    max_concurrent_capacity: [3, [Validators.required, Validators.min(1)]],
  });

  readonly workerCreateForm = this.fb.nonNullable.group({
    first_name: ['', [Validators.required]],
    last_name: ['', [Validators.required]],
    national_id: ['', [Validators.required, Validators.minLength(4)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: ['', [Validators.required, Validators.minLength(6)]],
    branch_id: [''],
    main_specialty: [''],
  });

  readonly vehicleForm = this.fb.nonNullable.group({
    plate: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(20)]],
    brand: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    model: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]],
    year: [new Date().getFullYear(), [Validators.required, Validators.min(1950), Validators.max(2100)]],
    color: ['', []],
    vehicle_type: ['', []],
  });

  readonly emergencyForm = this.fb.nonNullable.group({
    vehicle_id: ['', [Validators.required]],
    priority_name: ['alta', [Validators.required]],
    incident_latitude: ['', [Validators.required]],
    incident_longitude: ['', [Validators.required]],
    address_text: ['', [Validators.required]],
    description_text: ['', [Validators.required]],
    manual_incident_type: ['', []],
  });

  readonly evidenceForm = this.fb.nonNullable.group({
    evidence_type: ['', [Validators.required]],
    resource_url: ['', [Validators.required]],
    audio_transcription: ['', []],
    ai_analysis: ['', []],
    visual_order: [0, []],
  });

  readonly requestFilterForm = this.fb.nonNullable.group({
    search: [''],
    status_name: [''],
    priority_name: [''],
    location: [''],
    reported_from: [''],
    reported_to: [''],
  });

  ngOnInit(): void {
    const storedSession = this.authService.getStoredSession();
    if (!storedSession) {
      return;
    }
    this.authInfo = storedSession;
    this.screen = 'dashboard';
    if (!this.authService.canAccessWebDashboard(storedSession.role)) {
      this.authService.clearSession();
      this.screen = 'landing';
      this.feedback = 'No se pudo restaurar la sesión del panel.';
      return;
    }
    this.loadDashboardForCurrentRole(storedSession);
  }

  registerWorkshop() {
    if (this.registerForm.invalid) {
      this.feedback = 'Completa todos los campos del registro del taller.';
      return;
    }
    const email = this.registerForm.controls.email.getRawValue();
    this.authService.registerWorkshop(this.registerForm.getRawValue()).subscribe({
      next: (profile) => {
        this.workshopProfile = profile;
        this.availabilityForm.patchValue({
          is_available: profile.is_available,
          max_concurrent_capacity: profile.max_concurrent_capacity,
        });
        this.screen = 'auth';
        this.authView = 'login';
        this.registerType = 'workshop';
        this.loginForm.patchValue({ email });
        this.feedback = `Taller registrado con ID ${profile.id}. Ahora inicia sesión para continuar.`;
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo registrar el taller.';
      },
    });
  }

  registerClient() {
    if (this.clientRegisterForm.invalid) {
      this.feedback = 'Completa todos los campos requeridos.';
      return;
    }
    const email = this.clientRegisterForm.controls.email.getRawValue();
    this.authService.registerClient(this.clientRegisterForm.getRawValue()).subscribe({
      next: () => {
        this.screen = 'auth';
        this.authView = 'login';
        this.registerType = 'client';
        this.loginForm.patchValue({ email });
        this.feedback = 'Cliente registrado con éxito. Ahora inicia sesión para continuar.';
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo registrar el cliente.';
      },
    });
  }

  registerVehicle() {
    if (this.vehicleForm.invalid) {
      this.feedback = 'Completa los campos requeridos del vehículo.';
      return;
    }
    if (!this.authInfo?.user_id) {
      this.feedback = 'Debes estar registrado como cliente.';
      return;
    }
    const clientId = this.authInfo.profile_id ?? this.authInfo.user_id;
    const payload = {
      owner_id: clientId,
      ...this.vehicleForm.getRawValue(),
    };
    this.clientService.registerVehicle(payload).subscribe({
      next: (vehicle) => {
        this.clientVehicles.push(vehicle as any);
        this.vehicleForm.reset();
        this.feedback = `Vehículo ${vehicle.brand} ${vehicle.model} registrado con éxito.`;
        this.panelView = 'vehicles';
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo registrar el vehículo.';
      },
    });
  }

  reportEmergency() {
    if (this.emergencyForm.invalid) {
      this.feedback = 'Completa todos los campos requeridos.';
      return;
    }
    const clientId = this.authInfo?.profile_id ?? this.authInfo?.user_id;
    if (!clientId) {
      this.feedback = 'Debes estar registrado como cliente.';
      return;
    }
    const formValue = this.emergencyForm.getRawValue();
    const payload = {
      client_id: clientId,
      vehicle_id: Number(formValue.vehicle_id),
      priority_name: formValue.priority_name,
      incident_latitude: Number(formValue.incident_latitude),
      incident_longitude: Number(formValue.incident_longitude),
      address_text: formValue.address_text,
      description_text: formValue.description_text,
      manual_incident_type: formValue.manual_incident_type || undefined,
    };
    this.clientService.reportEmergency(payload).subscribe({
      next: (incident) => {
        this.clientIncidents.push(incident as any);
        this.emergencyForm.reset();
        this.feedback = 'Emergencia reportada. Un taller será asignado pronto.';
        this.panelView = 'incidents';
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo reportar la emergencia.';
      },
    });
  }

  addEvidence() {
    if (this.evidenceForm.invalid || !this.selectedIncident) {
      this.feedback = 'Completa los campos o selecciona un incidente.';
      return;
    }
    const payload = {
      incident_id: this.selectedIncident.id,
      ...this.evidenceForm.getRawValue(),
    };
    this.clientService.addEvidence(payload).subscribe({
      next: () => {
        this.evidenceForm.reset();
        this.feedback = 'Evidencia adjuntada con éxito.';
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo adjuntar la evidencia.';
      },
    });
  }

  login() {
    if (this.loginForm.invalid) {
      this.feedback = 'Ingresa un correo y contraseña válidos.';
      return;
    }
    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: (auth) => {
        this.authInfo = auth;
        this.screen = 'dashboard';
        this.feedback = `Sesion iniciada como ${auth.role}.`;
        this.panelView = 'overview';
        this.sidebarCollapsed = false;
        this.loadDashboardForCurrentRole(auth);
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo iniciar sesión.';
      },
    });
  }

  saveAvailability() {
    if (!this.canAccessDashboard) {
      this.feedback = 'No tienes permisos para gestionar disponibilidad.';
      return;
    }
    if (!this.workshopProfile) {
      this.feedback = 'Primero registra un taller.';
      return;
    }
    this.workshopService
      .updateAvailability(this.workshopProfile.id, this.availabilityForm.getRawValue())
      .subscribe({
        next: (profile) => {
          this.workshopProfile = profile;
          this.feedback = 'Disponibilidad actualizada.';
        },
        error: (error) => {
          this.feedback = error.error?.detail ?? 'No se pudo actualizar la disponibilidad.';
        },
      });
  }

  loadRequests() {
    if (!this.canAccessDashboard) {
      this.feedback = 'No tienes permisos para ver solicitudes.';
      return;
    }
    if (!this.workshopProfile) {
      this.feedback = 'Primero registra un taller.';
      return;
    }
    this.workshopService.getRequests(this.workshopProfile.id, this.getRequestFilters()).subscribe({
      next: (requests) => {
        this.requests = requests;
        this.feedback = `Se cargaron ${requests.length} solicitudes.`;
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudieron cargar las solicitudes.';
      },
    });
  }

  clearRequestFilters() {
    this.requestFilterForm.reset();
    this.loadRequests();
  }

  loadWorkshopData(workshopId: number) {
    if (!this.canAccessDashboard || !this.isWorkshopOwner) {
      return;
    }
    this.workshopService.getDashboard(workshopId).subscribe((data) => (this.metrics = data));
    this.workshopService.getCatalog(workshopId).subscribe((data) => (this.catalog = data));
    this.workshopService.getDailyMetrics().subscribe((data) => (this.dailyMetrics = data));
    this.workshopService.getRequests(workshopId).subscribe({
      next: (requests) => {
        this.requests = requests;
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudieron cargar las solicitudes.';
      },
    });
  }

  viewIncident(incidentId: number) {
    if (!this.canAccessDashboard) {
      this.feedback = 'No tienes permisos para ver incidentes.';
      return;
    }
    this.workshopService.getIncidentDetail(incidentId).subscribe({
      next: (detail) => {
        this.selectedIncident = detail;
      },
      error: () => {
        this.feedback = 'No se pudo cargar el detalle del incidente.';
      },
    });
  }

  decideRequest(emergencyId: number, accepted: boolean) {
    if (!this.canAccessDashboard) {
      this.feedback = 'No tienes permisos para procesar solicitudes.';
      return;
    }
    if (!this.workshopProfile) {
      return;
    }
    this.workshopService.decideRequest(emergencyId, this.workshopProfile.id, accepted).subscribe({
      next: () => {
        this.feedback = accepted ? 'Solicitud aceptada.' : 'Solicitud rechazada.';
        this.loadRequests();
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo procesar la decisión.';
      },
    });
  }

  advanceStatus(emergencyId: number, status: string) {
    if (!this.canAccessDashboard) {
      this.feedback = 'No tienes permisos para actualizar estado.';
      return;
    }
    this.workshopService.updateStatus(emergencyId, status).subscribe({
      next: () => {
        this.feedback = `Estado actualizado a ${status}.`;
        this.loadRequests();
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo actualizar el estado.';
      },
    });
  }

  loadAdminData() {
    if (!this.isAdmin) {
      return;
    }
    this.adminService.listAccounts().subscribe({
      next: (accounts) => (this.adminAccounts = accounts),
      error: (error) => (this.feedback = error.error?.detail ?? 'No se pudieron cargar las cuentas.'),
    });
    this.adminService.listWorkshops().subscribe({
      next: (workshops) => (this.adminWorkshops = workshops),
      error: (error) => (this.feedback = error.error?.detail ?? 'No se pudieron cargar los talleres.'),
    });
    this.adminService.listEvents().subscribe({
      next: (events) => (this.adminEvents = events),
      error: (error) => (this.feedback = error.error?.detail ?? 'No se pudo cargar la trazabilidad.'),
    });
  }

  toggleAccountStatus(account: AdminAccountItem) {
    this.adminService
      .updateAccountStatus(account.id, !account.is_active, account.is_active ? 'Desactivado desde panel admin' : 'Reactivado desde panel admin')
      .subscribe({
        next: () => {
          this.feedback = account.is_active ? 'Cuenta desactivada.' : 'Cuenta reactivada.';
          this.loadAdminData();
          this.loadDashboardForCurrentRole(this.authInfo!);
        },
        error: (error) => (this.feedback = error.error?.detail ?? 'No se pudo actualizar la cuenta.'),
      });
  }

  setWorkshopApproval(workshop: AdminWorkshopItem, approved: boolean) {
    this.adminService
      .updateWorkshopApproval(workshop.id, approved, approved ? 'Aprobado desde panel admin' : 'Marcado como pendiente desde panel admin')
      .subscribe({
        next: () => {
          this.feedback = approved ? 'Taller aprobado.' : 'Taller marcado como pendiente.';
          this.loadAdminData();
          this.loadDashboardForCurrentRole(this.authInfo!);
        },
        error: (error) => (this.feedback = error.error?.detail ?? 'No se pudo actualizar el taller.'),
      });
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => this.resetSessionState('Sesion cerrada.'),
      error: () => this.resetSessionState('Sesion cerrada.'),
    });
  }

  goToAuth(view: 'login' | 'register') {
    this.authView = view;
    this.screen = 'auth';
  }

  goToLanding() {
    if (this.canAccessDashboard) {
      return;
    }
    this.screen = 'landing';
    this.feedback = '';
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  setAuthView(view: 'login' | 'register') {
    this.authView = view;
  }

  goToAuthClient() {
    this.authView = 'register';
    this.registerType = 'client';
    this.screen = 'auth';
  }

  goToAuthWorkshop() {
    this.authView = 'register';
    this.registerType = 'workshop';
    this.screen = 'auth';
  }

  selectIncident(incident: { id: number; status: string; priority: string; reported_at: string }) {
    this.selectedIncident = incident as any;
  }

  setPanelView(view: string) {
    this.panelView = view;
    if (view === 'requests' && this.requests.length === 0) {
      this.loadRequests();
    }
    if (view === 'team' && this.workshopProfile && !this.catalog) {
      this.workshopService.getCatalog(this.workshopProfile.id).subscribe((data) => (this.catalog = data));
    }
  }

  createWorker() {
    if (!this.canAccessDashboard || !this.isWorkshopOwner) {
      this.feedback = 'No tienes permisos para registrar trabajadores.';
      return;
    }
    if (!this.workshopProfile) {
      this.feedback = 'Primero registra un taller.';
      return;
    }
    if (this.workerCreateForm.invalid) {
      this.feedback = 'Completa los campos requeridos del trabajador.';
      return;
    }

    const raw = this.workerCreateForm.getRawValue();
    const payload: WorkerCreatePayload = {
      first_name: raw.first_name,
      last_name: raw.last_name,
      national_id: raw.national_id,
      email: raw.email,
      phone: raw.phone ? raw.phone : null,
      password: raw.password,
      branch_id: raw.branch_id ? Number(raw.branch_id) : null,
      main_specialty: raw.main_specialty ? raw.main_specialty : null,
    };

    this.workshopService.createWorker(this.workshopProfile.id, payload).subscribe({
      next: (worker) => {
        this.feedback = `Trabajador ${worker.first_name} ${worker.last_name} registrado con éxito.`;
        this.workerCreateForm.reset();
        this.workshopService.getCatalog(this.workshopProfile!.id).subscribe((data) => (this.catalog = data));
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo registrar el trabajador.';
      },
    });
  }

  private getRequestFilters(): RequestFilters {
    return this.requestFilterForm.getRawValue();
  }

  private loadDashboardForCurrentRole(session: AuthResponse, fallbackWorkshopId?: number) {
    this.dashboardBootstrap = null;
    this.workshopProfile = null;
    this.metrics = null;
    this.catalog = null;
    this.dailyMetrics = [];
    this.requests = [];
    this.selectedIncident = null;
      this.adminAccounts = [];
      this.adminWorkshops = [];
      this.adminEvents = [];
    this.sidebarCollapsed = false;
    if (session.role === 'propietario_taller') {
      const workshopId = session.workshop_id ?? fallbackWorkshopId;
      if (!workshopId) {
        this.feedback = 'No se encontró el taller asociado a la sesión.';
        return;
      }
      this.workshopService.getWorkshopProfile(workshopId).subscribe({
        next: (profile) => {
          this.workshopProfile = profile;
          this.availabilityForm.patchValue({
            is_available: profile.is_available,
            max_concurrent_capacity: profile.max_concurrent_capacity,
          });
          this.loadWorkshopData(profile.id);
        },
        error: (error) => {
          this.feedback = error.error?.detail ?? 'No se pudo cargar el perfil del taller.';
        },
      });
      return;
    }

    this.dashboardService.getMyDashboard().subscribe({
      next: (bootstrap) => {
        this.dashboardBootstrap = bootstrap;
        if (bootstrap.role === 'trabajador') {
          this.panelView = 'worker-overview';
        } else if (bootstrap.role === 'admin') {
          this.panelView = 'admin-overview';
          this.loadAdminData();
        } else if (bootstrap.role === 'cliente') {
          this.panelView = 'client-overview';
        }
      },
      error: (error) => {
        this.feedback = error.error?.detail ?? 'No se pudo cargar el dashboard del rol actual.';
      },
    });
  }

  private resetSessionState(message: string) {
    this.authService.clearSession();
    this.authInfo = null;
    this.screen = 'landing';
    this.dashboardBootstrap = null;
    this.workshopProfile = null;
    this.metrics = null;
    this.catalog = null;
    this.dailyMetrics = [];
    this.requests = [];
    this.selectedIncident = null;
    this.panelView = 'overview';
    this.sidebarCollapsed = false;
    this.feedback = message;
  }
}
