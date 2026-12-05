import {
  Bell,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  EyeOff,
  Lock,
  MapPin,
  Plus,
  ThumbsUp,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.ts';
import type {
  AuthUser,
  PageView,
  ReportItem,
  StudentDashboardPayload,
} from '../types.ts';
import {
  formatDateTime,
  formatShortDate,
  IssueProgressTimeline,
  PriorityTag,
  StatusTag,
} from './BrandMark.tsx';

interface StudentDashboardPageProps {
  user: AuthUser | null;
  onNavigate: (page: PageView) => void;
  onOpenReport: (report: ReportItem) => void;
  onRequireAuth: () => void;
  refreshSignal: number;
}

export function StudentDashboardPage({
  user,
  onNavigate,
  onOpenReport,
  onRequireAuth,
  refreshSignal,
}: StudentDashboardPageProps) {
  const [data, setData] = useState<StudentDashboardPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const fetchDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getStudentDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard, refreshSignal]);

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    void fetchDashboard();
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <div className="bg-white rounded-2xl border border-[#101B35]/10 p-8 space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#356DFF]/10 text-[#356DFF] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#101B35]">
            Student Portal
          </h1>
          <p className="text-sm text-[#526079]">
            Sign in or register a student account to track your submitted reports, monitor
            status updates, and view official campus responses.
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="px-6 py-3 rounded-xl bg-[#356DFF] hover:bg-[#2557DB] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Sign In or Register
          </button>
        </div>
      </div>
    );
  }

  const stats = data?.stats ?? {
    totalSubmitted: 0,
    resolvedCount: 0,
    pendingCount: 0,
    totalVotesReceived: 0,
  };

  const unreadCount = (data?.notifications ?? []).filter((n) => !n.isRead).length;
  const filteredReports = (data?.myReports ?? []).filter((r) =>
    statusFilter === 'All' ? true : r.status === statusFilter
  );

  const statCards = [
    { label: 'Total Reports Submitted', value: stats.totalSubmitted, icon: ClipboardList },
    { label: 'Resolved Reports', value: stats.resolvedCount, icon: CheckCircle2 },
    { label: 'Pending Reports', value: stats.pendingCount, icon: Clock },
    { label: 'Support Votes Received', value: stats.totalVotesReceived, icon: ThumbsUp },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101B35]">
            Welcome back, {user.fullName}
          </h1>
          <p className="text-sm text-[#526079]">
            {user.studentId ? `${user.studentId} · ` : ''}
            {user.departmentName || 'NUTECH Student'} · Track your facility reports and
            official administrative updates.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#356DFF] hover:bg-[#2557DB] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Report an Issue</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-[#101B35]/10 p-5 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#526079]">{card.label}</p>
                <p className="font-display text-3xl font-bold text-[#101B35] tabular-nums">
                  {loading && !data ? '—' : card.value}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-[#356DFF]/10 text-[#356DFF] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Split: My Reports + Notifications/Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* My Reports */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#101B35]">
              My Reports ({filteredReports.length})
            </h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter my reports by status"
              className="h-9 px-3 rounded-lg border border-[#101B35]/15 bg-white text-xs font-medium text-[#101B35]"
            >
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {loading && !data ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-xl bg-white border border-[#101B35]/10 animate-pulse"
                />
              ))}
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#101B35]/10 p-8 text-center space-y-3">
              <h3 className="font-display text-base font-bold text-[#101B35]">
                No reports logged yet
              </h3>
              <p className="text-sm text-[#526079] max-w-md mx-auto">
                When you submit a campus issue, you can monitor every status milestone
                and official response right here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="px-4 py-2.5 rounded-lg bg-[#356DFF] text-white text-sm font-semibold hover:bg-[#2557DB] cursor-pointer"
              >
                Submit Your First Report
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReports.map((report) => (
                <article
                  key={report.id}
                  className="bg-white rounded-xl border border-[#101B35]/10 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#526079]">
                        <span className="font-mono-num font-semibold text-[#101B35]">
                          {report.referenceCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{report.departmentName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatShortDate(report.createdAt)}
                        </span>
                        {report.isAnonymous && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#101B35]">
                              <EyeOff className="w-3 h-3" aria-hidden="true" />
                              Anonymous to peers
                            </span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenReport(report)}
                        className="text-left block cursor-pointer group"
                      >
                        <h3 className="font-display text-base font-bold text-[#101B35] group-hover:text-[#356DFF] transition-colors">
                          {report.title}
                        </h3>
                      </button>
                      <p className="text-xs text-[#526079] inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#356DFF]" aria-hidden="true" />
                        <span>{report.location}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <StatusTag status={report.status} />
                      <PriorityTag priority={report.priority} />
                    </div>
                  </div>

                  <IssueProgressTimeline status={report.status} compact />

                  <div className="flex items-center justify-between pt-2 border-t border-[#101B35]/8 text-xs text-[#526079]">
                    <span className="tabular-nums">
                      {report.votesCount} supporting votes · {report.responses.length}{' '}
                      official {report.responses.length === 1 ? 'response' : 'responses'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenReport(report)}
                      className="font-semibold text-[#356DFF] hover:text-[#2557DB] cursor-pointer"
                    >
                      Inspect Details &amp; Responses
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Notifications & Recent Activity */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-xl border border-[#101B35]/10 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#101B35] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#356DFF]" aria-hidden="true" />
                <span>Notifications ({unreadCount} unread)</span>
              </h2>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void handleMarkAllRead()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#356DFF] hover:text-[#2557DB] cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mark read</span>
                </button>
              )}
            </div>

            {(data?.notifications ?? []).length === 0 ? (
              <p className="text-xs text-[#526079]">
                Status updates and official administrator responses will appear here.
              </p>
            ) : (
              <ul className="divide-y divide-[#101B35]/8">
                {(data?.notifications ?? []).slice(0, 6).map((n) => (
                  <li key={n.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-xs font-semibold ${
                          n.isRead ? 'text-[#526079]' : 'text-[#101B35]'
                        }`}
                      >
                        {n.title}
                      </p>
                      {!n.isRead && (
                        <span className="text-[10px] font-semibold text-[#356DFF]">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#526079] leading-relaxed">{n.message}</p>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      {formatDateTime(n.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#101B35]/10 p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#101B35]">
              Recent Activity
            </h2>
            {(data?.recentActivity ?? []).length === 0 ? (
              <p className="text-xs text-[#526079]">No activity recorded yet.</p>
            ) : (
              <ul className="divide-y divide-[#101B35]/8">
                {(data?.recentActivity ?? []).map((act) => (
                  <li key={act.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <p className="text-xs font-semibold text-[#101B35]">{act.title}</p>
                    <p className="text-xs text-[#526079] line-clamp-2">{act.detail}</p>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      {formatDateTime(act.timestamp)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
