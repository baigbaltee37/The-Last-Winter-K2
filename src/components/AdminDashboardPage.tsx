import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  EyeOff,
  Lock,
  Search,
  Shield,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api, setAuthToken } from '../lib/api.ts';
import type {
  AdminOverviewPayload,
  AuthUser,
  Department,
  PageView,
  ReportItem,
  ReportStatus,
} from '../types.ts';
import { formatShortDate, PriorityTag, StatusTag } from './BrandMark.tsx';

interface AdminDashboardPageProps {
  user: AuthUser | null;
  departments: Department[];
  onAuthenticated: (user: AuthUser) => void;
  onNavigate: (page: PageView) => void;
  onOpenReport: (report: ReportItem) => void;
  onDataChanged: () => void;
  refreshSignal: number;
}

const ALL_STATUSES: ReportStatus[] = [
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
  'Rejected',
];

export function AdminDashboardPage({
  user,
  departments,
  onAuthenticated,
  onNavigate,
  onOpenReport,
  onDataChanged,
  refreshSignal,
}: AdminDashboardPageProps) {
  const [adminStatus, setAdminStatus] = useState<{
    hasClaimedAdmin: boolean;
    envPasscodeConfigured: boolean;
  } | null>(null);
  const [claimName, setClaimName] = useState('');
  const [claimEmail, setClaimEmail] = useState('');
  const [claimPassword, setClaimPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [envPasscode, setEnvPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [activeTab, setActiveTab] = useState<'reports' | 'users'>('reports');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState<number | ''>('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);

  const loadAdminStatus = useCallback(async () => {
    try {
      const s = await api.getAdminStatus();
      setAdminStatus(s);
    } catch {
      setAdminStatus({ hasClaimedAdmin: false, envPasscodeConfigured: false });
    }
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      void loadAdminStatus();
    }
  }, [user, loadAdminStatus]);

  const fetchAdminData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setLoadingData(true);
    setDataError(null);
    try {
      const [ov, rep] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminReports({
          search,
          departmentId,
          status: statusFilter,
          priority: priorityFilter,
        }),
      ]);
      setOverview(ov);
      setReports(rep.reports);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load admin console.');
    } finally {
      setLoadingData(false);
    }
  }, [user, search, departmentId, statusFilter, priorityFilter]);

  useEffect(() => {
    if (!search) {
      void fetchAdminData();
      return;
    }
    const t = setTimeout(() => {
      void fetchAdminData();
    }, 120);
    return () => clearTimeout(t);
  }, [fetchAdminData, refreshSignal, search]);

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await api.claimAdmin({
        fullName: claimName.trim(),
        email: claimEmail.trim(),
        password: claimPassword,
      });
      setAuthToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to claim admin account.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEnvPasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await api.loginAdminPasscode({
        passcode: envPasscode,
        email: loginEmail.trim() || undefined,
        fullName: claimName.trim() || undefined,
      });
      setAuthToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid administrator passcode.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await api.login({ email: loginEmail.trim(), password: loginPassword });
      if (res.user.role !== 'admin') {
        setAuthError('This account does not have campus administrator privileges.');
        return;
      }
      setAuthToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Administrator sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleQuickStatusChange = async (reportId: number, nextStatus: ReportStatus) => {
    try {
      await api.updateReportStatus(reportId, { status: nextStatus });
      onDataChanged();
      void fetchAdminData();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleToggleUserActive = async (targetId: number, currentActive: boolean) => {
    try {
      await api.updateAdminUser(targetId, { isActive: !currentActive });
      void fetchAdminData();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update user status.');
    }
  };

  const handleToggleUserRole = async (targetId: number, currentRole: 'student' | 'admin') => {
    try {
      await api.updateAdminUser(targetId, {
        role: currentRole === 'admin' ? 'student' : 'admin',
      });
      void fetchAdminData();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update user role.');
    }
  };

  // Unauthorized student gate
  if (user && user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white rounded-2xl border border-[#101B35]/10 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#101B35]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#526079]">
            You are signed in as a student ({user.email}). Only authorized NUTECH Campus
            Pulse administrators may view accountability logs, change report statuses, or
            manage user accounts.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-5 py-2.5 rounded-xl bg-[#356DFF] text-white text-sm font-semibold hover:bg-[#2557DB] cursor-pointer"
            >
              Return to Student Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Unauthenticated admin gate (first-run claim, env passcode, or admin sign-in)
  if (!user) {
    const showClaimForm =
      adminStatus && !adminStatus.envPasscodeConfigured && !adminStatus.hasClaimedAdmin;
    const showEnvPasscodeForm = adminStatus?.envPasscodeConfigured;

    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#101B35] text-[#36C9D8] flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101B35]">
            {showClaimForm
              ? 'Claim Campus Administrator Account'
              : 'Administrator Console Sign In'}
          </h1>
          <p className="text-sm text-[#526079]">
            {showClaimForm
              ? 'First-run setup: establish the primary campus administrator credentials to manage NUTECH reports and users.'
              : 'Sign in with authorized CAMPUS PULSE administrator credentials.'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#101B35]/10 p-6 sm:p-8">
          {!adminStatus ? (
            <div className="h-40 animate-pulse bg-[#F5F7FB] rounded-xl" />
          ) : showEnvPasscodeForm ? (
            <form onSubmit={handleEnvPasscodeLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-passcode-input"
                  className="block text-xs font-semibold text-[#101B35]"
                >
                  Administrator Passcode
                </label>
                <input
                  id="admin-passcode-input"
                  type="password"
                  required
                  value={envPasscode}
                  onChange={(e) => setEnvPasscode(e.target.value)}
                  placeholder="Enter configured administrator passcode"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-passcode-email"
                  className="block text-xs font-semibold text-[#101B35]"
                >
                  Administrator Email (optional)
                </label>
                <input
                  id="admin-passcode-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@nutech.edu.pk"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm"
                />
              </div>
              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-11 rounded-xl bg-[#101B35] hover:bg-[#1a2950] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>{authLoading ? 'Verifying...' : 'Unlock Admin Console'}</span>
              </button>
            </form>
          ) : showClaimForm ? (
            <form onSubmit={handleClaimAdmin} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="claim-admin-name"
                  className="block text-xs font-semibold text-[#101B35]"
                >
                  Administrator Full Name
                </label>
                <input
                  id="claim-admin-name"
                  type="text"
                  required
                  value={claimName}
                  onChange={(e) => setClaimName(e.target.value)}
                  placeholder="e.g., Dr. Tariq Mahmood"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="claim-admin-email"
                  className="block text-xs font-semibold text-[#101B35]"
                >
                  Administrator Email
                </label>
                <input
                  id="claim-admin-email"
                  type="email"
                  required
                  value={claimEmail}
                  onChange={(e) => setClaimEmail(e.target.value)}
                  placeholder="operations.admin@nutech.edu.pk"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="claim-admin-pass"
                  className="block text-xs font-semibold text-[#101B35]"
                >
                  Choose Administrator Password (min 8 characters)
                </label>
                <input
                  id="claim-admin-pass"
                  type="password"
                  required
                  minLength={8}
                  value={claimPassword}
                  onChange={(e) => setClaimPassword(e.target.value)}
                  placeholder="Create strong password"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm"
                />
              </div>
              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-11 rounded-xl bg-[#101B35] hover:bg-[#1a2950] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Shield className="w-4 h-4 text-[#36C9D8]" aria-hidden="true" />
                <span>
                  {authLoading ? 'Provisioning Admin...' : 'Claim & Open Admin Console'}
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminSignIn} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-login-email"
                  className="block text-xs font-semibold text-[#101B35]"
                >
                  Administrator Email
                </label>
                <input
                  id="admin-login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="operations.admin@nutech.edu.pk"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-login-pass"
                  className="block text-xs font-semibold text-[#101B35]"
                >
                  Password
                </label>
                <input
                  id="admin-login-pass"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm"
                />
              </div>
              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-11 rounded-xl bg-[#101B35] hover:bg-[#1a2950] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>{authLoading ? 'Signing In...' : 'Sign In to Admin Console'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const stats = overview?.stats ?? {
    totalReports: 0,
    resolvedReports: 0,
    pendingReports: 0,
    rejectedReports: 0,
    highPriorityReports: 0,
    activeDepartments: 9,
    demoReportsCount: 0,
    liveReportsCount: 0,
    totalVotesCast: 0,
  };

  const trends = overview?.trends ?? [];
  const maxTrendVal = Math.max(
    1,
    ...trends.map((t) => Math.max(t.submitted, t.resolved))
  );

  const adminKpis = [
    { label: 'Total Reports', value: stats.totalReports, icon: ClipboardList },
    { label: 'Pending Reports', value: stats.pendingReports, icon: Clock },
    { label: 'Resolved Reports', value: stats.resolvedReports, icon: CheckCircle2 },
    { label: 'High-Priority Open', value: stats.highPriorityReports, icon: AlertTriangle },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101B35]">
            Campus Operations Admin Console
          </h1>
          <p className="text-sm text-[#526079]">
            Signed in as {user.fullName} ({user.email}) · Full accountability, triage,
            and departmental analytics.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Admin workspace sections"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#101B35]/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reports'}
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'reports'
                ? 'bg-[#101B35] text-white'
                : 'text-[#526079] hover:text-[#101B35]'
            }`}
          >
            Manage Reports ({reports.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'users'}
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'users'
                ? 'bg-[#101B35] text-white'
                : 'text-[#526079] hover:text-[#101B35]'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Manage Users ({overview?.users.length ?? 0})</span>
          </button>
        </div>
      </div>

      {dataError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {dataError}
        </div>
      )}

      {/* Admin KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {adminKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-xl border border-[#101B35]/10 p-5 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#526079]">{kpi.label}</p>
                <p className="font-display text-3xl font-bold text-[#101B35] tabular-nums">
                  {loadingData && !overview ? '—' : kpi.value}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-[#101B35] text-[#36C9D8] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Row: 14-Day Issue Trends Chart & Department Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 14-Day Issue Trends Chart */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#101B35]/10 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#101B35]">
                14-Day Issue Trends
              </h2>
              <p className="text-xs text-[#526079]">
                Daily submitted vs. resolved reports from SQL records
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#526079]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#356DFF]" />
                <span>Submitted</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#36C9D8]" />
                <span>Resolved</span>
              </span>
            </div>
          </div>

          <div className="h-48 flex items-end gap-1.5 pt-4 border-b border-[#101B35]/10 pb-2">
            {trends.map((pt, idx) => {
              const subHeight = Math.round((pt.submitted / maxTrendVal) * 100);
              const resHeight = Math.round((pt.resolved / maxTrendVal) * 100);
              const active = hoveredTrendIdx === idx;
              return (
                <div
                  key={pt.date}
                  onMouseEnter={() => setHoveredTrendIdx(idx)}
                  onMouseLeave={() => setHoveredTrendIdx(null)}
                  className="flex-1 h-full flex flex-col justify-end items-center gap-1 group cursor-default"
                  title={`${pt.label}: ${pt.submitted} submitted, ${pt.resolved} resolved`}
                >
                  <div className="w-full h-full flex items-end justify-center gap-0.5">
                    <div
                      style={{ height: `${Math.max(subHeight, pt.submitted > 0 ? 10 : 3)}%` }}
                      className={`w-2 sm:w-2.5 rounded-t transition-opacity ${
                        pt.submitted > 0 ? 'bg-[#356DFF]' : 'bg-slate-200'
                      } ${active ? 'opacity-100' : 'opacity-90'}`}
                    />
                    <div
                      style={{ height: `${Math.max(resHeight, pt.resolved > 0 ? 10 : 3)}%` }}
                      className={`w-2 sm:w-2.5 rounded-t transition-opacity ${
                        pt.resolved > 0 ? 'bg-[#36C9D8]' : 'bg-slate-100'
                      } ${active ? 'opacity-100' : 'opacity-90'}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#526079] tabular-nums">
            <span>{trends[0]?.label ?? ''}</span>
            <span>
              {hoveredTrendIdx !== null && trends[hoveredTrendIdx]
                ? `${trends[hoveredTrendIdx].label}: ${trends[hoveredTrendIdx].submitted} submitted · ${trends[hoveredTrendIdx].resolved} resolved`
                : 'Hover any day bar to inspect counts'}
            </span>
            <span>{trends[trends.length - 1]?.label ?? ''}</span>
          </div>
        </div>

        {/* Department Statistics */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#101B35]/10 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#101B35]">
                Department-Wise Statistics
              </h2>
              <p className="text-xs text-[#526079]">
                Live workload distribution across campus units
              </p>
            </div>
            <span className="text-xs font-mono-num text-[#526079] tabular-nums">
              {stats.activeDepartments} units
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#101B35]/10 text-[#526079]">
                  <th className="pb-2 font-semibold">Department</th>
                  <th className="pb-2 font-semibold text-right">Open</th>
                  <th className="pb-2 font-semibold text-right">Resolved</th>
                  <th className="pb-2 font-semibold text-right">High</th>
                  <th className="pb-2 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101B35]/8">
                {(overview?.departmentStats ?? []).map((dept) => (
                  <tr key={dept.id} className="hover:bg-[#F5F7FB]">
                    <td className="py-2 font-medium text-[#101B35]">{dept.name}</td>
                    <td className="py-2 text-right tabular-nums text-[#526079]">
                      {dept.openCount}
                    </td>
                    <td className="py-2 text-right tabular-nums text-emerald-700 font-medium">
                      {dept.resolvedCount}
                    </td>
                    <td className="py-2 text-right tabular-nums text-rose-700 font-medium">
                      {dept.highPriorityCount}
                    </td>
                    <td className="py-2 text-right tabular-nums font-semibold text-[#101B35]">
                      {dept.totalCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Reports Management or Users Management */}
      {activeTab === 'reports' ? (
        <div className="bg-white rounded-xl border border-[#101B35]/10 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search
                className="w-4 h-4 text-[#526079] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by title, reference code, or location..."
                className="w-full h-10 pl-10 pr-3 rounded-lg border border-[#101B35]/15 bg-[#F5F7FB] text-sm text-[#101B35]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={departmentId}
                onChange={(e) =>
                  setDepartmentId(e.target.value ? Number(e.target.value) : '')
                }
                aria-label="Filter admin reports by department"
                className="w-full h-10 px-3 rounded-lg border border-[#101B35]/15 bg-[#F5F7FB] text-sm text-[#101B35]"
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter admin reports by status"
                className="w-full h-10 px-3 rounded-lg border border-[#101B35]/15 bg-[#F5F7FB] text-sm text-[#101B35]"
              >
                <option value="All">All Statuses</option>
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter admin reports by priority"
                className="w-full h-10 px-3 rounded-lg border border-[#101B35]/15 bg-[#F5F7FB] text-sm text-[#101B35]"
              >
                <option value="All">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#101B35]/10 text-xs text-[#526079]">
                  <th className="pb-3 font-semibold pr-4">Report</th>
                  <th className="pb-3 font-semibold pr-4">Department &amp; Location</th>
                  <th className="pb-3 font-semibold pr-4">Accountability</th>
                  <th className="pb-3 font-semibold pr-4">Priority</th>
                  <th className="pb-3 font-semibold pr-4">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101B35]/8">
                {reports.map((report) => (
                  <tr key={report.id} className="hover:bg-[#F5F7FB]/70 align-top">
                    <td className="py-3.5 pr-4 max-w-xs">
                      <div className="text-[11px] font-mono-num text-[#526079]">
                        {report.referenceCode} · {formatShortDate(report.createdAt)} ·{' '}
                        {report.isDemo ? 'Demo' : 'Live'}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenReport(report)}
                        className="text-left font-semibold text-[#101B35] hover:text-[#356DFF] line-clamp-2 mt-0.5 cursor-pointer"
                      >
                        {report.title}
                      </button>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#526079]">
                      <div className="font-semibold text-[#101B35]">
                        {report.departmentName}
                      </div>
                      <div className="mt-0.5">{report.location}</div>
                    </td>
                    <td className="py-3.5 pr-4 text-xs">
                      <div className="font-medium text-[#101B35]">
                        {report.accountabilityName || report.authorDisplay}
                      </div>
                      {report.accountabilityEmail && (
                        <div className="text-[#526079]">{report.accountabilityEmail}</div>
                      )}
                      {report.isAnonymous && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#356DFF] font-medium mt-0.5">
                          <EyeOff className="w-3 h-3" aria-hidden="true" />
                          Anonymous to peers
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4">
                      <PriorityTag priority={report.priority} />
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="space-y-1.5">
                        <StatusTag status={report.status} />
                        <select
                          aria-label={`Change status for ${report.referenceCode}`}
                          value={report.status}
                          onChange={(e) =>
                            void handleQuickStatusChange(
                              report.id,
                              e.target.value as ReportStatus
                            )
                          }
                          className="block h-8 px-2 rounded border border-[#101B35]/15 bg-white text-xs text-[#101B35]"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenReport(report)}
                        className="px-3 py-2 rounded-lg bg-[#101B35] hover:bg-[#1a2950] text-white text-xs font-semibold cursor-pointer"
                      >
                        Respond
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#101B35]/10 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#101B35]">
              Registered Accounts
            </h2>
            <span className="text-xs text-[#526079] tabular-nums">
              {overview?.users.length ?? 0} registered accounts
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#101B35]/10 text-xs text-[#526079]">
                  <th className="pb-3 font-semibold pr-4">User</th>
                  <th className="pb-3 font-semibold pr-4">Student ID / Dept</th>
                  <th className="pb-3 font-semibold pr-4">Role</th>
                  <th className="pb-3 font-semibold pr-4 text-right">Reports</th>
                  <th className="pb-3 font-semibold pr-4 text-right">Votes</th>
                  <th className="pb-3 font-semibold pr-4">Status</th>
                  <th className="pb-3 font-semibold text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101B35]/8">
                {(overview?.users ?? []).map((u) => {
                  const isSelf = u.id === user.id;
                  return (
                    <tr key={u.id} className="hover:bg-[#F5F7FB]/70">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-[#101B35]">{u.fullName}</div>
                        <div className="text-xs text-[#526079]">{u.email}</div>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#526079]">
                        <div>{u.studentId || '—'}</div>
                        <div>{u.departmentName || '—'}</div>
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-[#101B35] capitalize">
                        {u.role}
                      </td>
                      <td className="py-3.5 pr-4 text-right tabular-nums text-xs">
                        {u.reportsCount}
                      </td>
                      <td className="py-3.5 pr-4 text-right tabular-nums text-xs">
                        {u.votesCount}
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-medium">
                        <span
                          className={
                            u.isActive ? 'text-emerald-700' : 'text-rose-700'
                          }
                        >
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap space-x-2">
                        {isSelf ? (
                          <span className="text-xs text-[#526079]">Current Session</span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleToggleUserRole(u.id, u.role)}
                              className="px-2.5 py-1.5 rounded border border-[#101B35]/15 text-xs font-semibold text-[#101B35] hover:bg-[#F5F7FB] cursor-pointer"
                            >
                              {u.role === 'admin' ? 'Set Student' : 'Promote Admin'}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleToggleUserActive(u.id, u.isActive)}
                              className={`px-2.5 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                                u.isActive
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              }`}
                            >
                              {u.isActive ? 'Suspend' : 'Activate'}
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
