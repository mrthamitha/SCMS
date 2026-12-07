import type {
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  TimelineEvent,
} from '../types';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function isEndpointUnavailableError(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.status === 404 || error.status >= 500;
  }
  return error instanceof TypeError;
}

export function getToken(): string | null {
  return localStorage.getItem('scms_token');
}

export function saveToken(token: string): void {
  localStorage.setItem('scms_token', token);
}

export function removeToken(): void {
  localStorage.removeItem('scms_token');
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      result.message || `Request failed: ${response.status}`,
      response.status
    );
  }

  return result as T;
}

// =====================================
// ID & STATUS MAPPING HELPERS
// =====================================

export function formatComplaintId(id: number | string): string {
  const raw = String(id).trim();
  if (raw.startsWith('SCMS-')) return raw;
  return `SCMS-2026-${raw.padStart(4, '0')}`;
}

export function parseNumericComplaintId(idOrFormatted: string | number): number | null {
  if (typeof idOrFormatted === 'number' && Number.isFinite(idOrFormatted)) {
    return idOrFormatted;
  }
  const match = String(idOrFormatted).match(/(\d+)$/);
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function mapDbStatusToFrontend(
  dbStatus?: string | null,
  note?: string | null
): ComplaintStatus {
  const normalized = String(dbStatus || 'ASSIGNED').toUpperCase();
  if (normalized === 'VERIFIED_CLOSED') return 'Verified & Closed';
  if (normalized === 'RESOLVED') return 'Verify Fix';
  if (normalized === 'IN_PROGRESS') {
    if (note && note.toLowerCase().includes('reopen')) {
      return 'Reopened';
    }
    return 'In Progress';
  }
  return 'Assigned';
}

export function mapFrontendStatusToDb(status: ComplaintStatus): string {
  switch (status) {
    case 'Assigned':
      return 'ASSIGNED';
    case 'In Progress':
      return 'IN_PROGRESS';
    case 'Verify Fix':
      return 'RESOLVED';
    case 'Verified & Closed':
      return 'VERIFIED_CLOSED';
    case 'Reopened':
      return 'IN_PROGRESS';
  }
}

export function mapDbPriorityToFrontend(priority?: string | null): ComplaintPriority {
  const normalized = String(priority || 'MEDIUM').toUpperCase();
  if (normalized === 'HIGH') return 'High';
  if (normalized === 'LOW') return 'Low';
  return 'Medium';
}

function formatDbTimestamp(value?: string | null, includeTime = false): string {
  if (!value) return 'Recently';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const datePart = `${months[parsed.getMonth()]} ${String(parsed.getDate()).padStart(2, '0')}, ${parsed.getFullYear()}`;
  if (!includeTime) return datePart;

  const hours = String(parsed.getHours()).padStart(2, '0');
  const mins = String(parsed.getMinutes()).padStart(2, '0');
  return `${datePart} • ${hours}:${mins}`;
}

function normalizeEvidenceUrl(rawPath?: string | null): string | undefined {
  if (!rawPath) return undefined;
  if (/^https?:\/\//i.test(rawPath) || rawPath.startsWith('data:')) {
    return rawPath;
  }
  const cleaned = rawPath.replace(/\\/g, '/').replace(/^\/+/, '');
  return `${BACKEND_ORIGIN}/${cleaned}`;
}

export function mapHistoryRowToTimeline(row: any): TimelineEvent {
  const oldStatus = String(row.old_status ?? row.oldStatus ?? '').toUpperCase();
  const newStatus = String(row.new_status ?? row.newStatus ?? '').toUpperCase();
  const changedBy =
    row.changed_by_name ?? row.changedByName ?? row.user_name ?? 'SCMS';
  const note = row.note ?? '';
  const time = formatDbTimestamp(row.created_at ?? row.createdAt, true);

  if (oldStatus && oldStatus === newStatus) {
    return {
      icon: 'chat',
      title: `Follow-up note from ${changedBy}`,
      detail: note || 'Follow-up update posted.',
      time,
    };
  }

  if (newStatus === 'VERIFIED_CLOSED') {
    return {
      icon: 'verified',
      title: `Verified & Closed by ${changedBy}`,
      detail: note || 'Reporter confirmed the resolution and closed the ticket.',
      time,
    };
  }
  if (newStatus === 'RESOLVED') {
    return {
      icon: 'engineering',
      title: `Marked as Resolved by ${changedBy}`,
      detail: note || 'Fix applied and ready for reporter verification.',
      time,
    };
  }
  if (newStatus === 'IN_PROGRESS') {
    const isReopened =
      oldStatus === 'RESOLVED' ||
      oldStatus === 'VERIFIED_CLOSED' ||
      String(note).toLowerCase().includes('reopen');
    return {
      icon: isReopened ? 'replay' : 'engineering',
      title: isReopened
        ? `Reopened by ${changedBy}`
        : `Work in progress (${changedBy})`,
      detail: note || 'Ticket is being investigated.',
      time,
    };
  }
  if (newStatus === 'ASSIGNED') {
    return {
      icon: 'assignment_ind',
      title: 'Assigned to department',
      detail: note || 'Complaint routed for department review.',
      time,
    };
  }
  if (newStatus === 'SUBMITTED') {
    return {
      icon: 'note_add',
      title: `Submitted by ${changedBy}`,
      detail: note || 'Complaint registered in SCMS.',
      time,
    };
  }

  return {
    icon: 'update',
    title: newStatus ? `Status updated to ${newStatus}` : 'Status updated',
    detail: note || `Updated by ${changedBy}`,
    time,
  };
}

export function mapDbComplaintToFrontend(
  row: any,
  historyRows?: any[]
): Complaint {
  const rawAttachment =
    row.attachment ?? row.evidence ?? row.evidence_url ?? row.evidenceUrl ?? null;
  const evidenceUrl = normalizeEvidenceUrl(rawAttachment);
  const evidenceName = rawAttachment
    ? String(rawAttachment).replace(/\\/g, '/').split('/').pop()
    : undefined;

  const history = Array.isArray(historyRows) ? historyRows : [];
  const latestTransition = history.find(
    (h: any) =>
      String(h?.old_status ?? '') !== String(h?.new_status ?? '') || !h?.old_status
  );
  const wasReopenedFromTransition =
    String(latestTransition?.new_status ?? '').toUpperCase() === 'IN_PROGRESS' &&
    ['RESOLVED', 'VERIFIED_CLOSED'].includes(
      String(latestTransition?.old_status ?? '').toUpperCase()
    );
  const latestNote =
    history.length > 0
      ? history[0]?.note ?? history[history.length - 1]?.note
      : row.resolution_note ?? row.resolutionNote ?? row.note;

  const status: ComplaintStatus = wasReopenedFromTransition
    ? 'Reopened'
    : mapDbStatusToFrontend(row.status, latestNote);
  const priority = mapDbPriorityToFrontend(row.priority);
  const department =
    row.department_name ?? row.departmentName ?? row.department ?? 'General';
  const createdAt = row.created_at ?? row.createdAt;
  const reporter =
    row.reporter_name ??
    row.reporterName ??
    row.reporter ??
    (row.user_id || row.userId ? `User #${row.user_id ?? row.userId}` : 'CINEC User');

  const assignedStaff =
    row.assigned_to_name ??
    row.assignedToName ??
    row.assigned_staff ??
    row.assignedStaff ??
    (row.assigned_to || row.assignedTo
      ? `Staff #${row.assigned_to ?? row.assignedTo}`
      : 'Auto-assign pending');

  const timeline: TimelineEvent[] =
    history.length > 0
      ? history.map(mapHistoryRowToTimeline)
      : [
          {
            icon: status === 'Verified & Closed' ? 'verified' : 'assignment_ind',
            title:
              status === 'Assigned'
                ? `Routed to ${department} (${priority} Priority)`
                : `Current status: ${status}`,
            detail: row.description || 'Complaint recorded in SCMS.',
            time: formatDbTimestamp(createdAt, true),
          },
          {
            icon: 'note_add',
            title: `Submitted by ${reporter}`,
            detail: row.description || row.title || '',
            time: formatDbTimestamp(createdAt, true),
          },
        ];

  return {
    id: formatComplaintId(row.id),
    title: row.title || 'Untitled Complaint',
    description: row.description || '',
    location: row.location || 'CINEC Campus',
    category: row.category || 'General',
    department,
    priority,
    status,
    submittedAt: formatDbTimestamp(createdAt, false),
    reporter,
    assignedStaff,
    resolutionNote: row.resolution_note ?? row.resolutionNote ?? '',
    hasEvidence: Boolean(rawAttachment),
    evidenceUrl,
    evidenceName,
    timeline,
  };
}

// =====================================
// AUTH & USER APIs
// =====================================

export interface AuthUserDto {
  id: number;
  fullName: string;
  registrationNo?: string;
  email: string;
  faculty?: string;
  role: string;
}

export async function loginApi(data: {
  identifier: string;
  password: string;
}): Promise<{ success: boolean; token: string; user: AuthUserDto }> {
  const result = await apiRequest<any>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  // Supports both { token, user } and { success, data: { token, user } }
  const payload = result?.data?.token ? result.data : result;
  return {
    success: Boolean(result?.success ?? true),
    token: payload.token,
    user: payload.user,
  };
}

export async function registerApi(data: {
  fullName: string;
  registrationNo: string;
  email: string;
  faculty: string;
  accountType: 'student' | 'staff';
  password: string;
}) {
  return apiRequest<{
    success: boolean;
    message: string;
    user: AuthUserDto;
  }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getMyProfile(): Promise<{
  success: boolean;
  user: AuthUserDto;
}> {
  const result = await apiRequest<any>('/users/me');
  return {
    success: Boolean(result?.success ?? true),
    user: result?.data ?? result?.user,
  };
}

// =====================================
// COMPLAINTS, STAFF, TRACKING, ENGINE APIs
// =====================================

export async function getMyComplaints() {
  return apiRequest<{ success: boolean; data: any[] }>('/complaints/my');
}

export async function getAssignedComplaints() {
  return apiRequest<{ success: boolean; data: any[] }>('/staff/assigned');
}

export async function getAdminComplaints() {
  return apiRequest<{ success: boolean; data: any[] }>('/admin/complaints');
}

export async function getComplaint(id: number) {
  return apiRequest<{ success: boolean; data: any }>(`/complaints/${id}`);
}

export async function getComplaintHistory(id: number) {
  return apiRequest<{ success: boolean; data: any[] }>(`/complaints/${id}/history`);
}

export async function submitComplaint(formData: FormData) {
  return apiRequest<{ success: boolean; data: any }>('/complaints', {
    method: 'POST',
    body: formData,
  });
}

export async function verifyComplaint(id: number) {
  return apiRequest<any>(`/complaints/${id}/verify`, {
    method: 'PUT',
    body: JSON.stringify({}),
  });
}

export async function reopenComplaint(id: number, note: string) {
  return apiRequest<any>(`/complaints/${id}/reopen`, {
    method: 'PUT',
    body: JSON.stringify({ note }),
  });
}

export async function addComplaintNote(id: number, note: string) {
  return apiRequest<any>(`/complaints/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify({ note }),
  });
}

export async function resolveComplaint(id: number, resolutionNote: string) {
  return apiRequest<any>(`/staff/complaints/${id}/resolve`, {
    method: 'PUT',
    body: JSON.stringify({
      resolution_note: resolutionNote,
      resolutionNote,
    }),
  });
}

export async function analyzeComplaintText(text: string) {
  return apiRequest<{
    success: boolean;
    data?: { category: string; priority: string; department: string };
    category?: string;
    priority?: string;
    department?: string;
  }>('/engine/analyze', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}