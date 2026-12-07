import { useCallback, useEffect, useState } from 'react';
import { CampusImage } from './components/Badges';
import { ComplaintDetailPage } from './components/ComplaintDetailPage';
import { DashboardPage } from './components/DashboardPage';
import { DepartmentQueuePage } from './components/DepartmentQueuePage';
import { AppHeader, AuthHeader, Footer } from './components/Headers';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { SubmitComplaintPage } from './components/SubmitComplaintPage';
import {
  CAMPUS_BG_IMAGE,
  DEMO_USERS,
  INITIAL_COMPLAINTS,
  formatCurrentTimestamp,
} from './data/mockData';
import {
  ApiError,
  addComplaintNote,
  getAdminComplaints,
  getAssignedComplaints,
  getComplaint,
  getComplaintHistory,
  getMyComplaints,
  getMyProfile,
  getToken,
  isEndpointUnavailableError,
  loginApi,
  mapDbComplaintToFrontend,
  parseNumericComplaintId,
  registerApi,
  removeToken,
  reopenComplaint,
  resolveComplaint,
  saveToken,
  submitComplaint,
  verifyComplaint,
  type AuthUserDto,
} from './services/api';
import type {
  AppRoute,
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  UserProfile,
  UserRole,
} from './types';

const STORAGE_KEYS = {
  complaints: 'cinec_scms_complaints_v1',
  user: 'cinec_scms_user_v1',
  route: 'cinec_scms_route_v1',
  selectedId: 'cinec_scms_selected_id_v1',
};

function mapBackendRole(roleStr?: string): UserRole {
  const upper = String(roleStr || 'USER').toUpperCase();
  if (upper === 'ADMIN') return 'admin';
  if (upper === 'STAFF') return 'staff';
  return 'student';
}

function mapAuthUserToProfile(dto: AuthUserDto): UserProfile {
  return {
    name: dto.fullName,
    shortId: dto.registrationNo || `USR-${dto.id}`,
    fullId: dto.registrationNo || `USR-${dto.id}`,
    email: dto.email,
    role: mapBackendRole(dto.role),
    faculty: dto.faculty || 'CINEC Campus',
  };
}

function loadStoredComplaints(): Complaint[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.complaints);
    if (!raw) return INITIAL_COMPLAINTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_COMPLAINTS;
  } catch {
    return INITIAL_COMPLAINTS;
  }
}

function loadStoredUser(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return DEMO_USERS.student;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return DEMO_USERS.student;
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('login');
  const [user, setUser] = useState<UserProfile>(loadStoredUser);
  const [complaints, setComplaints] = useState<Complaint[]>(loadStoredComplaints);
  const [selectedId, setSelectedId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.selectedId) || 'SCMS-2026-0142';
    } catch {
      return 'SCMS-2026-0142';
    }
  });

  const [isRestoringSession, setIsRestoringSession] = useState<boolean>(() =>
    Boolean(getToken())
  );
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.complaints, JSON.stringify(complaints));
    } catch {
      // Ignore storage quota errors
    }
  }, [complaints]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } catch {
      // Ignore storage quota errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.route, route);
    } catch {
      // Ignore storage quota errors
    }
  }, [route]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.selectedId, selectedId);
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedId]);

  const handleUnauthorized = useCallback(() => {
    removeToken();
    setUser(DEMO_USERS.student);
    setRoute('login');
  }, []);

  const fetchComplaintsForRole = useCallback(
    async (role: UserRole) => {
      if (!getToken()) return;
      setIsLoadingList(true);
      setListError(null);

      try {
        const res =
          role === 'staff'
            ? await getAssignedComplaints()
            : role === 'admin'
              ? await getAdminComplaints()
              : await getMyComplaints();

        const rawList = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : [];

        const mapped = rawList.map((row: any) => mapDbComplaintToFrontend(row));
        setComplaints(mapped);
        setIsFallbackMode(false);
        if (mapped.length > 0) {
          setSelectedId((prev) =>
            mapped.some((c) => c.id === prev) ? prev : mapped[0].id
          );
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          handleUnauthorized();
          return;
        }
        if (isEndpointUnavailableError(err)) {
          setIsFallbackMode(true);
          setListError(
            'Live backend endpoint unavailable for this view — showing mockData fallback.'
          );
          setComplaints((prev) =>
            prev.length > 0 ? prev : INITIAL_COMPLAINTS
          );
        } else {
          setListError(
            err instanceof Error ? err.message : 'Failed to load complaints.'
          );
        }
      } finally {
        setIsLoadingList(false);
      }
    },
    [handleUnauthorized]
  );

  const loadComplaintDetail = useCallback(
    async (formattedId: string) => {
      const numericId = parseNumericComplaintId(formattedId);
      if (!numericId || !getToken()) return;

      setIsLoadingDetail(true);
      setDetailError(null);

      try {
        const [detailRes, historyRes] = await Promise.all([
          getComplaint(numericId),
          getComplaintHistory(numericId).catch((err) => {
            if (isEndpointUnavailableError(err)) return { data: [] };
            throw err;
          }),
        ]);

        const detailRow = detailRes?.data ?? detailRes;
        if (!detailRow) return;

        const historyRows = Array.isArray(historyRes?.data)
          ? historyRes.data
          : Array.isArray(historyRes)
            ? historyRes
            : [];

        const mapped = mapDbComplaintToFrontend(detailRow, historyRows);

        setComplaints((prev) => {
          const exists = prev.some((c) => c.id === mapped.id);
          if (!exists) return [mapped, ...prev];
          return prev.map((c) => (c.id === mapped.id ? mapped : c));
        });
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          handleUnauthorized();
          return;
        }
        if (!isEndpointUnavailableError(err)) {
          setDetailError(
            err instanceof Error ? err.message : 'Unable to load complaint details.'
          );
        }
      } finally {
        setIsLoadingDetail(false);
      }
    },
    [handleUnauthorized]
  );

  // Restore session from localStorage["scms_token"] on refresh
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsRestoringSession(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await getMyProfile();
        if (cancelled) return;
        const profile = mapAuthUserToProfile(res.user);
        setUser(profile);
        setRoute((current) => {
          if (current === 'login' || current === 'register') {
            return profile.role === 'student' ? 'dashboard' : 'queue';
          }
          return current;
        });
        await fetchComplaintsForRole(profile.role);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          handleUnauthorized();
        } else {
          // Backend offline: stay on stored view with fallback data
          setIsFallbackMode(true);
        }
      } finally {
        if (!cancelled) setIsRestoringSession(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchComplaintsForRole, handleUnauthorized]);

  const selectedComplaint =
    complaints.find((c) => c.id === selectedId) ||
    complaints[0] ||
    INITIAL_COMPLAINTS[0];

  async function handleLogin(
    _selectedRole: UserRole,
    identifier: string,
    password: string,
    _rememberDevice: boolean
  ) {
    const result = await loginApi({ identifier, password });
    saveToken(result.token);

    const loggedUser = mapAuthUserToProfile(result.user);
    setUser(loggedUser);
    setRoute(loggedUser.role === 'student' ? 'dashboard' : 'queue');
    await fetchComplaintsForRole(loggedUser.role);
  }

  async function handleRegister(data: {
    name: string;
    regId: string;
    email: string;
    password: string;
    role: UserRole;
    faculty: string;
  }) {
    await registerApi({
      fullName: data.name,
      registrationNo: data.regId,
      email: data.email,
      faculty: data.faculty,
      accountType: data.role === 'staff' ? 'staff' : 'student',
      password: data.password,
    });

    const result = await loginApi({
      identifier: data.email,
      password: data.password,
    });

    saveToken(result.token);

    const loggedUser = mapAuthUserToProfile(result.user);
    setUser(loggedUser);
    setRoute(loggedUser.role === 'student' ? 'dashboard' : 'queue');
    await fetchComplaintsForRole(loggedUser.role);
  }

  function handleSelectComplaint(id: string) {
    setSelectedId(id);
    setDetailError(null);
    setRoute('detail');
    void loadComplaintDetail(id);
  }

  async function handleCreateComplaint(payload: {
    title: string;
    description: string;
    location: string;
    category: string;
    department: string;
    assignedStaff: string;
    priority: ComplaintPriority;
    file?: File;
    evidenceUrl?: string;
    evidenceName?: string;
  }): Promise<string> {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('description', payload.description);
    formData.append('location', payload.location);
    formData.append('category', payload.category);
    formData.append('priority', payload.priority.toUpperCase());
    if (payload.file) {
      formData.append('attachment', payload.file);
    }

    try {
      const res = await submitComplaint(formData);
      const created = mapDbComplaintToFrontend(res.data ?? res);

      setComplaints((prev) => [created, ...prev]);
      setIsFallbackMode(false);
      setSelectedId(created.id);

      // Refresh list first, then load the newly created complaint so Track Complaint shows it
      await fetchComplaintsForRole(user.role);
      await loadComplaintDetail(created.id);

      window.setTimeout(() => {
        setRoute('detail');
      }, 300);

      return created.id;
    } catch (err) {
      if (err instanceof ApiError && !isEndpointUnavailableError(err)) {
        if (err.status === 401) handleUnauthorized();
        throw err;
      }

      // Fallback to mockData mode when backend is unreachable
      setIsFallbackMode(true);
      const maxNum = complaints.reduce((max, c) => {
        const match = c.id.match(/(\d+)$/);
        const num = match ? Number.parseInt(match[1], 10) : 142;
        return Math.max(max, num);
      }, 142);
      const newId = `SCMS-2026-${String(maxNum + 1).padStart(4, '0')}`;
      const timestamp = formatCurrentTimestamp();
      const dateShort = timestamp.split('•')[0].trim();

      const newItem: Complaint = {
        id: newId,
        title: payload.title,
        description: payload.description,
        location: payload.location,
        category: payload.category,
        department: payload.department,
        priority: payload.priority,
        status: 'Assigned',
        submittedAt: dateShort,
        reporter: `${user.name} (${user.shortId})`,
        assignedStaff: payload.assignedStaff,
        resolutionNote: '',
        hasEvidence: Boolean(payload.evidenceUrl || payload.evidenceName),
        evidenceUrl: payload.evidenceUrl,
        evidenceName: payload.evidenceName,
        timeline: [
          {
            icon: 'assignment_ind',
            title: `Auto-assigned to ${payload.department} (${payload.priority} Priority)`,
            detail: `SCMS classified under ${payload.category} based on location and impact level.`,
            time: timestamp,
          },
          {
            icon: 'note_add',
            title: `Submitted by ${user.name}`,
            detail: payload.description,
            time: timestamp,
          },
        ],
      };

      setComplaints((prev) => [newItem, ...prev]);
      setSelectedId(newId);
      window.setTimeout(() => {
        setRoute('detail');
      }, 350);
      return newId;
    }
  }

  function applyLocalStatusUpdate(
    id: string,
    nextStatus: ComplaintStatus,
    note?: string
  ) {
    const timestamp = formatCurrentTimestamp();
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;

        let timelineEntry = {
          icon: 'update',
          title: `Status updated to ${nextStatus}`,
          detail: note || `Ticket status changed by ${user.name}.`,
          time: timestamp,
        };

        if (nextStatus === 'Verified & Closed') {
          timelineEntry = {
            icon: 'verified',
            title: `Verified & Closed by ${user.name}`,
            detail: 'Reporter confirmed the resolution and closed the ticket.',
            time: timestamp,
          };
        } else if (nextStatus === 'Reopened') {
          timelineEntry = {
            icon: 'replay',
            title: `Reopened by ${user.name}`,
            detail:
              note || `Returned to ${c.department} for follow-up inspection.`,
            time: timestamp,
          };
        } else if (nextStatus === 'In Progress') {
          timelineEntry = {
            icon: 'engineering',
            title: `Work started by ${c.department}`,
            detail: `${user.name} began investigating and resolving this issue.`,
            time: timestamp,
          };
        } else if (nextStatus === 'Verify Fix') {
          timelineEntry = {
            icon: 'engineering',
            title: `Marked as Resolved by ${c.department}`,
            detail: note || 'Fix applied and ready for reporter verification.',
            time: timestamp,
          };
        }

        return {
          ...c,
          status: nextStatus,
          resolutionNote:
            nextStatus === 'Verify Fix' && note ? note : c.resolutionNote,
          timeline: [timelineEntry, ...c.timeline],
        };
      })
    );
  }

  async function handleUpdateStatus(
    id: string,
    nextStatus: ComplaintStatus,
    note?: string
  ) {
    const numericId = parseNumericComplaintId(id);

    if (numericId && getToken()) {
      try {
        if (nextStatus === 'Verified & Closed') {
          await verifyComplaint(numericId);
        } else if (nextStatus === 'Reopened') {
          await reopenComplaint(
            numericId,
            note?.trim() || 'Reopened by reporter: issue not resolved.'
          );
        } else if (nextStatus === 'Verify Fix') {
          await resolveComplaint(
            numericId,
            note?.trim() || 'Resolved and ready for reporter verification.'
          );
        }

        applyLocalStatusUpdate(id, nextStatus, note);
        await loadComplaintDetail(id);
        return;
      } catch (err) {
        if (err instanceof ApiError && !isEndpointUnavailableError(err)) {
          if (err.status === 401) handleUnauthorized();
          throw err;
        }
        setIsFallbackMode(true);
      }
    }

    applyLocalStatusUpdate(id, nextStatus, note);
  }

  function handleAddComment(id: string, note: string) {
    const timestamp = formatCurrentTimestamp();
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        return {
          ...c,
          timeline: [
            {
              icon: 'chat',
              title: `Follow-up note from ${user.name}`,
              detail: note,
              time: timestamp,
            },
            ...c.timeline,
          ],
        };
      })
    );

    const numericId = parseNumericComplaintId(id);
    if (numericId && getToken()) {
      void (async () => {
        try {
          await addComplaintNote(numericId, note);
          await loadComplaintDetail(id);
        } catch {
          // Keep optimistic local timeline update when offline
        }
      })();
    }
  }

  const isAuth = route === 'login' || route === 'register';

  if (isRestoringSession) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-on-surface gap-gutter-sm">
        <span className="material-symbols-outlined text-primary text-[36px] animate-spin">
          progress_activity
        </span>
        <p className="text-body-md text-on-surface-variant">
          Restoring your SCMS session...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface">
      {isAuth ? (
        <AuthHeader mode={route} onNavigate={setRoute} />
      ) : (
        <AppHeader
          route={route}
          user={user}
          onNavigate={setRoute}
          onLogout={handleUnauthorized}
        />
      )}

      {isAuth ? (
        route === 'login' ? (
          <LoginPage onNavigate={setRoute} onLogin={handleLogin} />
        ) : (
          <RegisterPage onNavigate={setRoute} onRegister={handleRegister} />
        )
      ) : (
        <div className="relative flex-1 flex flex-col overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <CampusImage
              src={CAMPUS_BG_IMAGE}
              alt=""
              className="w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-surface/80" />
          </div>

          {route === 'dashboard' && (
            <DashboardPage
              complaints={complaints}
              isLoading={isLoadingList}
              error={listError}
              isFallback={isFallbackMode}
              onRefresh={() => void fetchComplaintsForRole(user.role)}
              onNavigate={setRoute}
              onSelectComplaint={handleSelectComplaint}
            />
          )}
          {route === 'submit' && (
            <SubmitComplaintPage
              onNavigate={setRoute}
              onCreateComplaint={handleCreateComplaint}
            />
          )}
          {route === 'detail' && (
            <ComplaintDetailPage
              complaint={selectedComplaint}
              allComplaints={complaints}
              user={user}
              isLoading={isLoadingDetail}
              error={detailError}
              isFallback={isFallbackMode}
              onRefresh={() => void loadComplaintDetail(selectedComplaint.id)}
              onNavigate={setRoute}
              onSelectComplaint={handleSelectComplaint}
              onUpdateStatus={handleUpdateStatus}
              onAddComment={handleAddComment}
            />
          )}
          {route === 'queue' && (
            <DepartmentQueuePage
              complaints={complaints}
              isLoading={isLoadingList}
              error={listError}
              isFallback={isFallbackMode}
              onRefresh={() => void fetchComplaintsForRole(user.role)}
              onSelectComplaint={handleSelectComplaint}
            />
          )}
        </div>
      )}

      <Footer />
    </div>
  );
}