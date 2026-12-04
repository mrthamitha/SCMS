import type {
  CampusLocationKey,
  Complaint,
  ImpactLevelKey,
  RoutingMeta,
  UserProfile,
  UserRole,
} from '../types';

export const CAMPUS_BG_IMAGE = '/src/assets/images/cinec_bg_campus_1796367094193.jpg';
export const CAMPUS_HUB_IMAGE = '/src/assets/images/cinec_campus_hub_1796367095088.jpg';
export const LAB_HDMI_EVIDENCE_IMAGE = '/src/assets/images/lab_hdmi_evidence_1796367095421.jpg';

export const DEMO_USERS: Record<UserRole, UserProfile> = {
  student: {
    name: 'N. P. Chandrarathna',
    shortId: 'B004/0015',
    fullId: 'OTH/IT/IT_IFLS_001/B004/0015',
    email: 'chandrarathna@cinec.edu',
    role: 'student',
    faculty: 'Faculty of Computing',
  },
  staff: {
    name: 'K. Perera',
    shortId: 'EMP/IT/0241',
    fullId: 'EMP/IT/0241',
    email: 'k.perera@cinec.edu',
    role: 'staff',
    faculty: 'IT Services & Computing',
  },
  admin: {
    name: 'S. Jayawardena',
    shortId: 'ADM/FAC/012',
    fullId: 'ADM/FAC/012',
    email: 'dept.admin@cinec.edu',
    role: 'admin',
    faculty: 'Campus Operations & SCMS',
  },
};

export const LOCATION_ROUTING_MAP: Record<CampusLocationKey, RoutingMeta> = {
  'it-lab': {
    cat: 'IT & Lab Equipment',
    dept: 'IT Services',
    label: 'IT Block & Computer Labs',
    staff: 'K. Perera',
  },
  library: {
    cat: 'Library & Study Space',
    dept: 'Library Operations',
    label: 'Main Library',
    staff: 'R. Senanayake',
  },
  engineering: {
    cat: 'Workshop & Safety',
    dept: 'Engineering Maintenance',
    label: 'Engineering Workshops',
    staff: 'A. Wijesinghe',
  },
  auditorium: {
    cat: 'AV & Lecture Halls',
    dept: 'Facilities & AV Unit',
    label: 'Auditorium & Lecture Halls',
    staff: 'M. Fernando',
  },
  cafeteria: {
    cat: 'Campus Amenities',
    dept: 'Facilities & Maintenance',
    label: 'Cafeteria & Common Areas',
    staff: 'S. Jayawardena',
  },
};

export function inferSmartRouting(
  locationKey: CampusLocationKey,
  impact: ImpactLevelKey,
  title: string
): {
  category: string;
  department: string;
  locationLabel: string;
  assignedStaff: string;
  priority: 'High' | 'Medium' | 'Low';
} {
  const base = LOCATION_ROUTING_MAP[locationKey];
  const lower = title.toLowerCase();

  let category = base.cat;
  let department = base.dept;
  let assignedStaff = base.staff;

  if (lower.includes('lms') || lower.includes('enroll') || lower.includes('grade') || lower.includes('exam')) {
    category = 'Academic Systems';
    department = 'Academic Affairs';
    assignedStaff = 'M. Fernando';
  } else if (
    lower.includes('wifi') ||
    lower.includes('network') ||
    lower.includes('hdmi') ||
    lower.includes('projector') ||
    lower.includes('pc') ||
    lower.includes('computer')
  ) {
    if (locationKey === 'library' || locationKey === 'auditorium') {
      category = 'IT & AV Systems';
      department = 'IT Services';
      assignedStaff = 'K. Perera';
    }
  } else if (lower.includes('ac') || lower.includes('air condition') || lower.includes('leak') || lower.includes('light')) {
    if (locationKey !== 'it-lab') {
      category = 'Facilities';
      department = 'Facilities & Maintenance';
      assignedStaff = 'S. Jayawardena';
    }
  }

  const priority =
    impact === 'blocking' ? 'High' : impact === 'minor' ? 'Low' : 'Medium';

  return {
    category,
    department,
    locationLabel: base.label,
    assignedStaff,
    priority,
  };
}

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'SCMS-2026-0142',
    title: 'Projector & HDMI port failure in IT Lab 04',
    description:
      'Projector displays "No Signal" when connected to podium HDMI port in IT Lab 04.',
    location: 'IT Lab 04, Malabe',
    category: 'IT & Lab Equipment',
    department: 'IT Services',
    priority: 'High',
    status: 'Verify Fix',
    submittedAt: 'Dec 02, 2026',
    reporter: 'N. P. Chandrarathna (B004/0015)',
    assignedStaff: 'K. Perera',
    resolutionNote:
      'Replaced faulty wall HDMI coupler in IT Lab 04 and tested projector output with laptop.',
    hasEvidence: true,
    evidenceUrl: LAB_HDMI_EVIDENCE_IMAGE,
    evidenceName: 'lab_hdmi_evidence.jpg',
    timeline: [
      {
        icon: 'engineering',
        title: 'Marked as Resolved by IT Services',
        detail:
          'Wall HDMI coupler replaced and tested before SE2204 afternoon lab session.',
        time: 'Dec 03, 2026 • 14:20',
      },
      {
        icon: 'assignment_ind',
        title: 'Auto-assigned to IT Services (High Priority)',
        detail:
          'SCMS classified under IT & Lab Equipment based on lab location and lecture impact.',
        time: 'Dec 02, 2026 • 09:15',
      },
      {
        icon: 'note_add',
        title: 'Submitted by N. P. Chandrarathna',
        detail:
          'Projector displays "No Signal" when connected to podium HDMI port in IT Lab 04.',
        time: 'Dec 02, 2026 • 09:14',
      },
    ],
  },
  {
    id: 'SCMS-2026-0139',
    title: 'Air conditioning leak near Library Level 2',
    description:
      'Water dripping from AC vent above quiet study tables on Library Level 2.',
    location: 'Main Library, Level 2',
    category: 'Facilities',
    department: 'Facilities & Maintenance',
    priority: 'Medium',
    status: 'In Progress',
    submittedAt: 'Nov 30, 2026',
    reporter: 'D. H. N. Weerakoon (B004/0044)',
    assignedStaff: 'S. Jayawardena',
    resolutionNote: '',
    hasEvidence: false,
    timeline: [
      {
        icon: 'assignment_ind',
        title: 'Assigned to Facilities & Maintenance',
        detail: 'Technician scheduled to clear condensate drain line.',
        time: 'Nov 30, 2026 • 11:05',
      },
      {
        icon: 'note_add',
        title: 'Submitted by D. H. N. Weerakoon',
        detail: 'Water dripping from AC vent above quiet study tables.',
        time: 'Nov 30, 2026 • 10:42',
      },
    ],
  },
  {
    id: 'SCMS-2026-0134',
    title: 'SE2204 module enrollment sync error on LMS',
    description:
      'Batch 004 students are unable to view SE2204 assignment submission link on LMS.',
    location: 'Academic LMS Portal',
    category: 'Academic Systems',
    department: 'Academic Affairs',
    priority: 'High',
    status: 'Assigned',
    submittedAt: 'Nov 28, 2026',
    reporter: 'W. T. D. Rajarathna (B004/0023)',
    assignedStaff: 'M. Fernando',
    resolutionNote: '',
    hasEvidence: false,
    timeline: [
      {
        icon: 'assignment_ind',
        title: 'Auto-assigned to Academic Affairs (High Priority)',
        detail: 'Flagged as High Priority due to upcoming assignment deadline.',
        time: 'Nov 28, 2026 • 16:10',
      },
      {
        icon: 'note_add',
        title: 'Submitted by W. T. D. Rajarathna',
        detail:
          'Batch 004 students are unable to view SE2204 assignment submission link on LMS.',
        time: 'Nov 28, 2026 • 16:08',
      },
    ],
  },
  {
    id: 'SCMS-2026-0128',
    title: 'Cafeteria seating area lighting replacement',
    description:
      'Two LED ceiling panels flickering near the east entrance of the main cafeteria.',
    location: 'Main Cafeteria',
    category: 'Facilities',
    department: 'Facilities & Maintenance',
    priority: 'Low',
    status: 'Verified & Closed',
    submittedAt: 'Nov 21, 2026',
    reporter: 'K. C. P. Dewmini (B004/0059)',
    assignedStaff: 'R. Silva',
    resolutionNote: 'Replaced both LED driver units and verified illumination.',
    hasEvidence: false,
    timeline: [
      {
        icon: 'verified',
        title: 'Verified & Closed by Reporter',
        detail: 'Confirmed lighting is working properly.',
        time: 'Nov 22, 2026 • 09:30',
      },
      {
        icon: 'engineering',
        title: 'Marked as Resolved by Facilities & Maintenance',
        detail: 'Replaced both LED driver units and verified illumination.',
        time: 'Nov 21, 2026 • 16:45',
      },
      {
        icon: 'note_add',
        title: 'Submitted by K. C. P. Dewmini',
        detail:
          'Two LED ceiling panels flickering near the east entrance of the main cafeteria.',
        time: 'Nov 21, 2026 • 11:15',
      },
    ],
  },
];

export function formatCurrentTimestamp(): string {
  const now = new Date();
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const month = months[now.getMonth()];
  const day = String(now.getDate()).padStart(2, '0');
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  return `${month} ${day}, ${year} • ${hours}:${mins}`;
}
