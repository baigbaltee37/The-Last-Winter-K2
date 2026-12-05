import {
  Check,
  EyeOff,
  MapPin,
  MessageSquare,
  ShieldCheck,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AuthUser, ReportItem, ReportStatus } from '../types.ts';
import {
  formatDateTime,
  IssueProgressTimeline,
  PriorityTag,
  StatusTag,
} from './BrandMark.tsx';

interface ReportDetailModalProps {
  report: ReportItem | null;
  user: AuthUser | null;
  onClose: () => void;
  onToggleVote: (report: ReportItem) => Promise<void>;
  onAdminUpdate?: (
    reportId: number,
    status: ReportStatus,
    responseMessage: string
  ) => Promise<void>;
  onRequireAuth: () => void;
}

const ALL_STATUSES: ReportStatus[] = [
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
  'Rejected',
];

export function ReportDetailModal({
  report,
  user,
  onClose,
  onToggleVote,
  onAdminUpdate,
  onRequireAuth,
}: ReportDetailModalProps) {
  const [adminStatus, setAdminStatus] = useState<ReportStatus>('Submitted');
  const [adminNote, setAdminNote] = useState('');
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [voting, setVoting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (report) {
      setAdminStatus(report.status);
      setAdminNote('');
      setActionError(null);
      setActionSuccess(null);
    }
  }, [report]);

  useEffect(() => {
    if (!report) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [report, onClose]);

  if (!report) return null;

  const handleVoteClick = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setActionError(null);
    setVoting(true);
    try {
      await onToggleVote(report);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update vote.');
    } finally {
      setVoting(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAdminUpdate) return;
    setActionError(null);
    setActionSuccess(null);
    setSavingAdmin(true);
    try {
      await onAdminUpdate(report.id, adminStatus, adminNote);
      setAdminNote('');
      setActionSuccess('Status and official response saved.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save admin update.');
    } finally {
      setSavingAdmin(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101B35]/60 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white rounded-2xl border border-[#101B35]/10 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#101B35]/10 flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#526079]">
              <span className="font-mono-num font-semibold text-[#101B35]">
                {report.referenceCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{report.departmentName}</span>
              <span aria-hidden="true">·</span>
              <span>{report.isDemo ? 'Demo Sample' : 'Verified Submission'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatDateTime(report.createdAt)}</span>
            </div>
            <h2
              id="report-detail-title"
              className="font-display text-xl sm:text-2xl font-bold text-[#101B35] leading-snug"
            >
              {report.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close report details"
            className="w-10 h-10 rounded-lg border border-[#101B35]/10 flex items-center justify-center text-[#526079] hover:text-[#101B35] hover:bg-[#F5F7FB] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6 overflow-y-auto space-y-6">
          {/* Status & Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#101B35]/10">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusTag status={report.status} />
              <PriorityTag priority={report.priority} />
              <span className="inline-flex items-center gap-1.5 text-xs text-[#526079] ml-1">
                <MapPin className="w-3.5 h-3.5 text-[#356DFF]" aria-hidden="true" />
                <span>{report.location}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleVoteClick}
              disabled={voting}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                report.viewerHasVoted
                  ? 'bg-[#356DFF] text-white hover:bg-[#2557DB]'
                  : 'bg-[#F5F7FB] text-[#101B35] border border-[#101B35]/15 hover:border-[#356DFF]'
              }`}
            >
              {report.viewerHasVoted ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ThumbsUp className="w-4 h-4" aria-hidden="true" />
              )}
              <span className="tabular-nums">
                {report.viewerHasVoted ? 'Supported' : 'Support Issue'} ({report.votesCount})
              </span>
            </button>
          </div>

          {/* Visual Progress Timeline */}
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-semibold text-[#101B35]">
              Resolution Progress Timeline
            </h3>
            <IssueProgressTimeline status={report.status} />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-display text-sm font-semibold text-[#101B35]">
              Issue Description
            </h3>
            <p className="text-sm text-[#101B35]/85 leading-relaxed whitespace-pre-line">
              {report.description}
            </p>
          </div>

          {/* Reporter Visibility & Admin Accountability */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 px-4 rounded-xl bg-[#F5F7FB] border border-[#101B35]/8 text-xs text-[#526079]">
            <div className="flex items-center gap-2">
              {report.isAnonymous && <EyeOff className="w-4 h-4 text-[#101B35]" aria-hidden="true" />}
              <span>
                Reported by <strong className="text-[#101B35]">{report.authorDisplay}</strong>
                {report.authorDepartment ? ` · ${report.authorDepartment}` : ''}
              </span>
            </div>
            {user?.role === 'admin' && report.accountabilityName && (
              <div className="flex items-center gap-1.5 text-[#101B35] font-medium">
                <ShieldCheck className="w-4 h-4 text-[#356DFF]" aria-hidden="true" />
                <span>
                  Admin Audit: {report.accountabilityName} ({report.accountabilityEmail}
                  {report.accountabilityStudentId ? ` · ${report.accountabilityStudentId}` : ''})
                </span>
              </div>
            )}
          </div>

          {/* Uploaded Image Evidence */}
          {report.images.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold text-[#101B35]">
                Attached Evidence
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {report.images.map((img) => (
                  <div
                    key={img.id}
                    className="rounded-xl overflow-hidden border border-[#101B35]/10 bg-[#F5F7FB]"
                  >
                    <img
                      src={img.url}
                      alt={`Attachment for ${report.referenceCode}: ${img.fileName}`}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-80 object-contain bg-[#101B35]/5"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Official Admin Responses */}
          <div className="space-y-3 pt-2 border-t border-[#101B35]/10">
            <h3 className="font-display text-sm font-semibold text-[#101B35] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#356DFF]" aria-hidden="true" />
              <span>Official Campus Responses ({report.responses.length})</span>
            </h3>

            {report.responses.length === 0 ? (
              <p className="text-sm text-[#526079]">
                No official administrative response has been posted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {report.responses.map((resp) => (
                  <div
                    key={resp.id}
                    className="p-4 rounded-xl bg-[#F5F7FB] border border-[#101B35]/10 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526079]">
                      <span className="font-semibold text-[#101B35]">
                        {resp.adminName} · Status: {resp.statusAtResponse}
                      </span>
                      <span className="tabular-nums">{formatDateTime(resp.createdAt)}</span>
                    </div>
                    <p className="text-sm text-[#101B35]/90 leading-relaxed">{resp.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Inline Admin Action Panel */}
          {user?.role === 'admin' && onAdminUpdate && (
            <form
              onSubmit={handleAdminSubmit}
              className="pt-5 border-t border-[#101B35]/10 space-y-4"
            >
              <h3 className="font-display text-sm font-semibold text-[#101B35]">
                Update Status &amp; Post Official Response
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="modal-admin-status"
                    className="block text-xs font-medium text-[#526079] mb-1.5"
                  >
                    Report Status
                  </label>
                  <select
                    id="modal-admin-status"
                    value={adminStatus}
                    onChange={(e) => setAdminStatus(e.target.value as ReportStatus)}
                    className="w-full h-10 px-3 rounded-lg border border-[#101B35]/15 bg-white text-sm text-[#101B35]"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="modal-admin-note"
                    className="block text-xs font-medium text-[#526079] mb-1.5"
                  >
                    Official Response (notifies submitting student)
                  </label>
                  <input
                    id="modal-admin-note"
                    type="text"
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="Explain action taken, maintenance schedule, or resolution..."
                    className="w-full h-10 px-3 rounded-lg border border-[#101B35]/15 bg-white text-sm text-[#101B35]"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs">
                  {actionError && <span className="text-rose-700 font-medium">{actionError}</span>}
                  {actionSuccess && (
                    <span className="text-emerald-700 font-medium">{actionSuccess}</span>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={savingAdmin}
                  className="px-4 py-2.5 rounded-lg bg-[#101B35] hover:bg-[#1a2950] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {savingAdmin ? 'Saving Update...' : 'Apply Status Update'}
                </button>
              </div>
            </form>
          )}

          {user?.role !== 'admin' && actionError && (
            <p className="text-xs text-rose-700 font-medium">{actionError}</p>
          )}
        </div>
      </div>
    </div>
  );
}
