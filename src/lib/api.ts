import type {
  AdminOverviewPayload,
  AuthUser,
  Department,
  OverviewPayload,
  ReportItem,
  ReportPriority,
  ReportStatus,
  StudentDashboardPayload,
} from '../types.ts';

// Bearer token is stored strictly in JS memory (never localStorage/sessionStorage)
let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string' && data.error
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message);
  }
  return data as T;
}

export const api = {
  getOverview(): Promise<OverviewPayload> {
    return request<OverviewPayload>('/api/overview');
  },

  getDepartments(): Promise<{ departments: Department[] }> {
    return request<{ departments: Department[] }>('/api/departments');
  },

  getMe(): Promise<{ user: AuthUser }> {
    return request<{ user: AuthUser }>('/api/auth/me');
  },

  getAdminStatus(): Promise<{ hasClaimedAdmin: boolean; envPasscodeConfigured: boolean }> {
    return request<{ hasClaimedAdmin: boolean; envPasscodeConfigured: boolean }>(
      '/api/auth/admin-status'
    );
  },

  register(payload: {
    fullName: string;
    email: string;
    studentId?: string;
    departmentName?: string;
    password: string;
  }): Promise<{ user: AuthUser; token: string }> {
    return request<{ user: AuthUser; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }): Promise<{ user: AuthUser; token: string }> {
    return request<{ user: AuthUser; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  claimAdmin(payload: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<{ user: AuthUser; token: string }> {
    return request<{ user: AuthUser; token: string }>('/api/auth/admin-claim', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  loginAdminPasscode(payload: {
    passcode: string;
    email?: string;
    fullName?: string;
  }): Promise<{ user: AuthUser; token: string }> {
    return request<{ user: AuthUser; token: string }>('/api/auth/admin-passcode', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getReports(params: {
    search?: string;
    departmentId?: number | '';
    status?: string;
    priority?: string;
    source?: 'all' | 'live' | 'demo';
  }): Promise<{ reports: ReportItem[] }> {
    const q = new URLSearchParams();
    if (params.search) q.set('search', params.search);
    if (params.departmentId) q.set('departmentId', String(params.departmentId));
    if (params.status && params.status !== 'All') q.set('status', params.status);
    if (params.priority && params.priority !== 'All') q.set('priority', params.priority);
    if (params.source && params.source !== 'all') q.set('source', params.source);
    const qs = q.toString();
    return request<{ reports: ReportItem[] }>(`/api/reports${qs ? `?${qs}` : ''}`);
  },

  getReport(id: number): Promise<{ report: ReportItem }> {
    return request<{ report: ReportItem }>(`/api/reports/${id}`);
  },

  createReport(payload: {
    title: string;
    description: string;
    departmentId: number;
    location: string;
    priority: ReportPriority;
    isAnonymous: boolean;
    imageData?: string;
    imageMime?: string;
    imageName?: string;
  }): Promise<{ report: ReportItem }> {
    return request<{ report: ReportItem }>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  supportReport(id: number): Promise<{ report: ReportItem }> {
    return request<{ report: ReportItem }>(`/api/reports/${id}/vote`, {
      method: 'POST',
    });
  },

  withdrawSupport(id: number): Promise<{ report: ReportItem }> {
    return request<{ report: ReportItem }>(`/api/reports/${id}/vote`, {
      method: 'DELETE',
    });
  },

  getStudentDashboard(): Promise<StudentDashboardPayload> {
    return request<StudentDashboardPayload>('/api/student/dashboard');
  },

  markAllNotificationsRead(): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>('/api/notifications/read-all', {
      method: 'POST',
    });
  },

  markNotificationRead(id: number): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(`/api/notifications/${id}/read`, {
      method: 'POST',
    });
  },

  getAdminOverview(): Promise<AdminOverviewPayload> {
    return request<AdminOverviewPayload>('/api/admin/overview');
  },

  getAdminReports(params: {
    search?: string;
    departmentId?: number | '';
    status?: string;
    priority?: string;
  }): Promise<{ reports: ReportItem[] }> {
    const q = new URLSearchParams();
    if (params.search) q.set('search', params.search);
    if (params.departmentId) q.set('departmentId', String(params.departmentId));
    if (params.status && params.status !== 'All') q.set('status', params.status);
    if (params.priority && params.priority !== 'All') q.set('priority', params.priority);
    const qs = q.toString();
    return request<{ reports: ReportItem[] }>(`/api/admin/reports${qs ? `?${qs}` : ''}`);
  },

  updateReportStatus(
    id: number,
    payload: { status: ReportStatus; responseMessage?: string }
  ): Promise<{ report: ReportItem }> {
    return request<{ report: ReportItem }>(`/api/admin/reports/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  addAdminResponse(id: number, message: string): Promise<{ report: ReportItem }> {
    return request<{ report: ReportItem }>(`/api/admin/reports/${id}/responses`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },

  updateAdminUser(
    id: number,
    payload: { isActive?: boolean; role?: 'student' | 'admin' }
  ): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>(`/api/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
