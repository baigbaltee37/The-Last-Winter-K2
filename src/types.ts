export type UserRole = 'student' | 'admin';

export type ReportPriority = 'Low' | 'Medium' | 'High';

export type ReportStatus =
  | 'Submitted'
  | 'Under Review'
  | 'In Progress'
  | 'Resolved'
  | 'Rejected';

export type PageView =
  | 'home'
  | 'explorer'
  | 'report'
  | 'dashboard'
  | 'admin'
  | 'auth';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  studentId: string | null;
  departmentName: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Department {
  id: number;
  name: string;
  slug: string;
  description: string;
  leadOffice: string;
}

export interface ReportImage {
  id: number;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface AdminResponseItem {
  id: number;
  reportId: number;
  adminName: string;
  statusAtResponse: ReportStatus;
  message: string;
  createdAt: string;
}

export interface ReportItem {
  id: number;
  referenceCode: string;
  departmentId: number;
  departmentName: string;
  title: string;
  description: string;
  location: string;
  priority: ReportPriority;
  status: ReportStatus;
  isAnonymous: boolean;
  isDemo: boolean;
  authorDisplay: string;
  authorDepartment: string | null;
  // Admin-only accountability fields (null for non-admins when anonymous)
  accountabilityName?: string | null;
  accountabilityEmail?: string | null;
  accountabilityStudentId?: string | null;
  isOwner: boolean;
  votesCount: number;
  viewerHasVoted: boolean;
  images: ReportImage[];
  responses: AdminResponseItem[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: number;
  reportId: number | null;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DepartmentStat {
  id: number;
  name: string;
  slug: string;
  leadOffice: string;
  totalCount: number;
  openCount: number;
  resolvedCount: number;
  highPriorityCount: number;
}

export interface TrendPoint {
  date: string;
  label: string;
  submitted: number;
  resolved: number;
}

export interface CampusStats {
  totalReports: number;
  resolvedReports: number;
  pendingReports: number;
  rejectedReports: number;
  highPriorityReports: number;
  activeDepartments: number;
  demoReportsCount: number;
  liveReportsCount: number;
  totalVotesCast: number;
}

export interface OverviewPayload {
  stats: CampusStats;
  departmentStats: DepartmentStat[];
  recentReports: ReportItem[];
  trends: TrendPoint[];
}

export interface StudentDashboardPayload {
  stats: {
    totalSubmitted: number;
    resolvedCount: number;
    pendingCount: number;
    totalVotesReceived: number;
  };
  myReports: ReportItem[];
  notifications: NotificationItem[];
  recentActivity: Array<{
    id: string;
    type: 'status' | 'response' | 'submission';
    title: string;
    detail: string;
    reportId: number | null;
    timestamp: string;
  }>;
}

export interface AdminUserRecord {
  id: number;
  fullName: string;
  email: string;
  studentId: string | null;
  departmentName: string | null;
  role: UserRole;
  isActive: boolean;
  reportsCount: number;
  votesCount: number;
  createdAt: string;
}

export interface AdminOverviewPayload {
  stats: CampusStats;
  departmentStats: DepartmentStat[];
  trends: TrendPoint[];
  statusCounts: Record<ReportStatus, number>;
  users: AdminUserRecord[];
}
