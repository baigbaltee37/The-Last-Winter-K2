import {
  Check,
  EyeOff,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  ThumbsUp,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.ts';
import type {
  AuthUser,
  Department,
  PageView,
  ReportItem,
} from '../types.ts';
import {
  formatShortDate,
  PriorityTag,
  StatusTag,
} from './BrandMark.tsx';

interface ExplorerPageProps {
  departments: Department[];
  initialDepartmentId: number | '';
  user: AuthUser | null;
  onNavigate: (page: PageView) => void;
  onOpenReport: (report: ReportItem) => void;
  onRequireAuth: () => void;
  refreshSignal: number;
}

const STATUS_TABS = [
  'All',
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
  'Rejected',
] as const;

export function ExplorerPage({
  departments,
  initialDepartmentId,
  user,
  onNavigate,
  onOpenReport,
  onRequireAuth,
  refreshSignal,
}: ExplorerPageProps) {
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState<number | ''>(initialDepartmentId);
  const [status, setStatus] = useState<string>('All');
  const [priority, setPriority] = useState<string>('All');
  const [source, setSource] = useState<'all' | 'live' | 'demo'>('all');
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [votingId, setVotingId] = useState<number | null>(null);

  useEffect(() => {
    setDepartmentId(initialDepartmentId);
  }, [initialDepartmentId]);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getReports({
        search,
        departmentId,
        status,
        priority,
        source,
      });
      setReports(res.reports);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reports.');
    } finally {
      setLoading(false);
    }
  }, [search, departmentId, status, priority, source]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchReports();
    }, 150);
    return () => clearTimeout(t);
  }, [fetchReports, refreshSignal]);

  const handleSupport = async (report: ReportItem) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setVotingId(report.id);
    try {
      const res = report.viewerHasVoted
        ? await api.withdrawSupport(report.id)
        : await api.supportReport(report.id);
      setReports((prev) => prev.map((r) => (r.id === report.id ? res.report : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update support vote.');
    } finally {
      setVotingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101B35]">
            Campus Reports Explorer
          </h1>
          <p className="text-sm text-[#526079]">
            Search reported campus issues, verify progress timelines, and support peer priorities.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#356DFF] hover:bg-[#2557DB] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Report an Issue</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-[#101B35]/10 p-4 space-y-4">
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
              placeholder="Search by title, location, or reference code..."
              aria-label="Search campus reports"
              className="w-full h-10 pl-10 pr-3 rounded-lg border border-[#101B35]/15 bg-[#F5F7FB] text-sm text-[#101B35] focus:bg-white"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={departmentId}
              onChange={(e) =>
                setDepartmentId(e.target.value ? Number(e.target.value) : '')
              }
              aria-label="Filter by department"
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
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Filter by priority"
              className="w-full h-10 px-3 rounded-lg border border-[#101B35]/15 bg-[#F5F7FB] text-sm text-[#101B35]"
            >
              <option value="All">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as 'all' | 'live' | 'demo')}
              aria-label="Filter by data source"
              className="w-full h-10 px-3 rounded-lg border border-[#101B35]/15 bg-[#F5F7FB] text-sm text-[#101B35]"
            >
              <option value="all">All Records</option>
              <option value="live">Verified Live</option>
              <option value="demo">Demo Samples</option>
            </select>
          </div>
        </div>

        {/* Status Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            role="tablist"
            aria-label="Filter reports by status"
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F5F7FB]"
          >
            {STATUS_TABS.map((tab) => {
              const active = status === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatus(tab)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#101B35] shadow-xs'
                      : 'text-[#526079] hover:text-[#101B35]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#526079] tabular-nums">
            Showing {reports.length} {reports.length === 1 ? 'report' : 'reports'}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-56 rounded-xl bg-white border border-[#101B35]/10 animate-pulse"
            />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#101B35]/10 p-10 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-[#101B35]">
            No matching campus reports found
          </h2>
          <p className="text-sm text-[#526079] max-w-md mx-auto">
            Try clearing your search filter or submit a new campus issue if this problem has
            not been logged yet.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDepartmentId('');
                setStatus('All');
                setPriority('All');
                setSource('all');
              }}
              className="px-4 py-2 rounded-lg border border-[#101B35]/15 text-sm font-medium text-[#101B35] hover:bg-[#F5F7FB] cursor-pointer"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="px-4 py-2 rounded-lg bg-[#356DFF] text-white text-sm font-semibold hover:bg-[#2557DB] cursor-pointer"
            >
              Report New Issue
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reports.map((report) => (
            <article
              key={report.id}
              className="bg-white rounded-xl border border-[#101B35]/10 p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#356DFF]/40 transition-colors"
            >
              <div className="space-y-3">
                {/* Unboxed metadata header */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526079]">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="font-mono-num font-semibold text-[#101B35]">
                      {report.referenceCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#101B35]">{report.departmentName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatShortDate(report.createdAt)}</span>
                  </div>
                  <span className="text-[11px] font-medium text-[#526079] shrink-0">
                    {report.isDemo ? 'Demo Sample' : 'Verified Submission'}
                  </span>
                </div>

                {/* Title */}
                <button
                  type="button"
                  onClick={() => onOpenReport(report)}
                  className="text-left block w-full cursor-pointer group"
                >
                  <h2 className="font-display text-lg font-bold text-[#101B35] group-hover:text-[#356DFF] transition-colors leading-snug">
                    {report.title}
                  </h2>
                </button>

                {/* Description */}
                <p className="text-sm text-[#526079] line-clamp-2 leading-relaxed">
                  {report.description}
                </p>

                {/* Location & Author */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#526079]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#356DFF] shrink-0" aria-hidden="true" />
                    <span>{report.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    {report.isAnonymous && (
                      <EyeOff className="w-3.5 h-3.5 text-[#526079]" aria-hidden="true" />
                    )}
                    <span>By {report.authorDisplay}</span>
                  </span>
                  {report.responses.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[#356DFF] font-medium">
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{report.responses.length} Official Response</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Footer actions */}
              <div className="pt-4 border-t border-[#101B35]/8 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusTag status={report.status} />
                  <PriorityTag priority={report.priority} />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleSupport(report)}
                    disabled={votingId === report.id}
                    aria-pressed={report.viewerHasVoted}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      report.viewerHasVoted
                        ? 'bg-[#356DFF] text-white hover:bg-[#2557DB]'
                        : 'bg-[#F5F7FB] text-[#101B35] border border-[#101B35]/15 hover:border-[#356DFF]'
                    }`}
                  >
                    {report.viewerHasVoted ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span className="tabular-nums">
                      {report.viewerHasVoted ? 'Supported' : 'Support'} ({report.votesCount})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenReport(report)}
                    className="px-3 py-2 rounded-lg border border-[#101B35]/15 text-xs font-semibold text-[#101B35] hover:bg-[#F5F7FB] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
