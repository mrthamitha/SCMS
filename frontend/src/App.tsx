import { useEffect, useState } from 'react';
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
  loginApi,
  registerApi,
  saveToken,
  removeToken,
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

function loadStoredRoute(): AppRoute {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.route);
    if (
      raw === 'login' ||
      raw === 'register' ||
      raw === 'dashboard' ||
      raw === 'submit' ||
      raw === 'detail' ||
      raw === 'queue'
    ) {
      return raw;
    }
    return 'login';
  } catch {
    return 'login';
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

  const selectedComplaint =
    complaints.find((c) => c.id === selectedId) || complaints[0];

  

async function handleLogin(
  _selectedRole: UserRole,
  identifier: string,
  password: string,
  _rememberDevice: boolean
) {
  const result = await loginApi({
    identifier,
    password,
  });

  saveToken(result.token);

  const backendRole = result.user.role.toUpperCase();

  const role: UserRole =
    backendRole === 'ADMIN'
      ? 'admin'
      : backendRole === 'STAFF'
        ? 'staff'
        : 'student';

  const loggedUser: UserProfile = {
    name: result.user.fullName,
    shortId: String(result.user.id),
    fullId: result.user.registrationNo,
    email: result.user.email,
    role,
    faculty: result.user.faculty,
  };

  setUser(loggedUser);

  setRoute(
    role === 'student' ? 'dashboard' : 'queue'
  );
}



 

async function handleRegister(data: {
  name: string;
  regId: string;
  email: string;
  password: string;
  role: UserRole;
  faculty: string;
}) {
  // Register account
  await registerApi({
    fullName: data.name,
    registrationNo: data.regId,
    email: data.email,
    faculty: data.faculty,
    accountType: data.role === 'staff' ? 'staff' : 'student',
    password: data.password,
  });

  // Automatically login after registration
  const result = await loginApi({
    identifier: data.email,
    password: data.password,
  });

  saveToken(result.token);

  const backendRole = result.user.role.toUpperCase();

  const role: UserRole =
    backendRole === 'STAFF' ? 'staff' : 'student';

  const loggedUser: UserProfile = {
    name: result.user.fullName,
    shortId: String(result.user.id),
    fullId: result.user.registrationNo,
    email: result.user.email,
    role,
    faculty: result.user.faculty,
  };

  setUser(loggedUser);

  setRoute(
    role === 'student' ? 'dashboard' : 'queue'
  );
}


  


  function handleSelectComplaint(id: string) {
    setSelectedId(id);
    setRoute('detail');
  }

  function handleCreateComplaint(payload: {
    title: string;
    description: string;
    location: string;
    category: string;
    department: string;
    assignedStaff: string;
    priority: ComplaintPriority;
    evidenceUrl?: string;
    evidenceName?: string;
  }): string {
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

  function handleUpdateStatus(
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
            detail: `Returned to ${c.department} for follow-up inspection.`,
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
  }

  const isAuth = route === 'login' || route === 'register';

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface">
      {isAuth ? (
        <AuthHeader mode={route} onNavigate={setRoute} />
      ) : (
        <AppHeader
          route={route}
          user={user}
          onNavigate={setRoute}
          onLogout={() => {
  removeToken();
  setUser(DEMO_USERS.student);
  setRoute('login');
}}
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
              onNavigate={setRoute}
              onSelectComplaint={handleSelectComplaint}
              onUpdateStatus={handleUpdateStatus}
              onAddComment={handleAddComment}
            />
          )}
          {route === 'queue' && (
            <DepartmentQueuePage
              complaints={complaints}
              onSelectComplaint={handleSelectComplaint}
            />
          )}
        </div>
      )}

      <Footer />
    </div>
  );
}
