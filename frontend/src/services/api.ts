
const API_BASE_URL = 'http://localhost:5000/api';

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
    throw new Error(
      result.message || `Request failed: ${response.status}`
    );
  }

  return result as T;
}

// LOGIN

// LOGIN
export async function loginApi(data: {
  identifier: string;
  password: string;
}) {
  return apiRequest<{
    success: boolean;
    token: string;
    user: {
      id: number;
      fullName: string;
      registrationNo: string;
      email: string;
      faculty: string;
      role: string;
    };
  }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// REGISTER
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
    user: {
      id: number;
      fullName: string;
      registrationNo: string;
      email: string;
      faculty: string;
      role: string;
    };
  }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}


// GET LOGGED USER
export async function getMyProfile() {
  return apiRequest<{
    success: boolean;
    user: {
      id: number;
      fullName: string;
      email: string;
      role: string;
    };
  }>('/users/me');
}

// GET STUDENT COMPLAINTS
export async function getMyComplaints() {
  return apiRequest<any>('/complaints/my');
}

// GET STAFF COMPLAINTS
export async function getAssignedComplaints() {
  return apiRequest<any>('/staff/assigned');
}

// GET SINGLE COMPLAINT
export async function getComplaint(id: number) {
  return apiRequest<any>(`/complaints/${id}`);
}

// GET COMPLAINT HISTORY
export async function getComplaintHistory(id: number) {
  return apiRequest<any>(`/complaints/${id}/history`);
}

// VERIFY COMPLAINT
export async function verifyComplaint(id: number) {
  return apiRequest<any>(`/complaints/${id}/verify`, {
    method: 'PUT',
    body: JSON.stringify({}),
  });
}

// REOPEN COMPLAINT
export async function reopenComplaint(id: number, note: string) {
  return apiRequest<any>(`/complaints/${id}/reopen`, {
    method: 'PUT',
    body: JSON.stringify({ note }),
  });
}

// SUBMIT COMPLAINT
export async function submitComplaint(formData: FormData) {
  return apiRequest<any>('/complaints', {
    method: 'POST',
    body: formData,
  });
}
