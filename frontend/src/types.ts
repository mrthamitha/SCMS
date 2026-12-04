export type UserRole = 'student' | 'staff' | 'admin';

export type AppRoute =
  | 'login'
  | 'register'
  | 'dashboard'
  | 'submit'
  | 'detail'
  | 'queue';

export type ComplaintPriority = 'High' | 'Medium' | 'Low';

export type ComplaintStatus =
  | 'Assigned'
  | 'In Progress'
  | 'Verify Fix'
  | 'Reopened'
  | 'Verified & Closed';

export interface UserProfile {
  name: string;
  shortId: string;
  fullId: string;
  email: string;
  role: UserRole;
  faculty: string;
}

export interface TimelineEvent {
  icon: string;
  title: string;
  detail: string;
  time: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  department: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  submittedAt: string;
  reporter: string;
  assignedStaff: string;
  resolutionNote: string;
  hasEvidence: boolean;
  evidenceUrl?: string;
  evidenceName?: string;
  timeline: TimelineEvent[];
}

export type CampusLocationKey =
  | 'it-lab'
  | 'library'
  | 'engineering'
  | 'auditorium'
  | 'cafeteria';

export type ImpactLevelKey = 'blocking' | 'disruptive' | 'minor';

export interface RoutingMeta {
  cat: string;
  dept: string;
  label: string;
  staff: string;
}
