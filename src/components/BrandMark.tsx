import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { ReportPriority, ReportStatus } from '../types.ts';

export function CampusPulseLogo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={inverted ? '#356DFF' : '#101B35'}
        />
        <path
          d="M5.5 17H10L12.75 10.25L16.25 22.25L19.5 13.75L21.75 17H26.5"
          stroke={inverted ? '#FFFFFF' : '#36C9D8'}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="26.5"
          cy="17"
          r="1.75"
          fill={inverted ? '#36C9D8' : '#356DFF'}
        />
      </svg>
      <span
        className={`font-display text-[17px] font-bold tracking-tight ${
          inverted ? 'text-white' : 'text-[#101B35]'
        }`}
      >
        CAMPUS PULSE
      </span>
    </span>
  );
}

const STATUS_STYLES: Record<
  ReportStatus,
  { bg: string; text: string; border: string; icon: typeof Inbox }
> = {
  Submitted: {
    bg: 'bg-slate-100',
    text: 'text-[#101B35]',
    border: 'border-slate-200',
    icon: Inbox,
  },
  'Under Review': {
    bg: 'bg-[#356DFF]/10',
    text: 'text-[#2557DB]',
    border: 'border-[#356DFF]/20',
    icon: Eye,
  },
  'In Progress': {
    bg: 'bg-[#36C9D8]/15',
    text: 'text-[#0E7481]',
    border: 'border-[#36C9D8]/35',
    icon: Wrench,
  },
  Resolved: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    icon: CheckCircle2,
  },
  Rejected: {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    icon: XCircle,
  },
};

export function StatusTag({ status }: { status: ReportStatus }) {
  const cfg = STATUS_STYLES[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

const PRIORITY_STYLES: Record<
  ReportPriority,
  { text: string; bg: string; border: string }
> = {
  Low: {
    text: 'text-slate-600',
    bg: 'bg-slate-50',
    border: 'border-slate-200',
  },
  Medium: {
    text: 'text-amber-800',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  High: {
    text: 'text-rose-800',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
  },
};

export function PriorityTag({ priority }: { priority: ReportPriority }) {
  const cfg = PRIORITY_STYLES[priority];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-medium whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      {priority === 'High' ? (
        <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
      ) : (
        <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
      )}
      <span>{priority} Priority</span>
    </span>
  );
}

const TIMELINE_STEPS: ReportStatus[] = [
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
];

export function IssueProgressTimeline({
  status,
  compact = false,
}: {
  status: ReportStatus;
  compact?: boolean;
}) {
  const isRejected = status === 'Rejected';
  const steps: ReportStatus[] = isRejected
    ? ['Submitted', 'Under Review', 'Rejected']
    : TIMELINE_STEPS;

  const activeIndex = steps.indexOf(status);

  return (
    <div aria-label={`Issue status timeline: ${status}`} className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 sm:gap-3">
        {steps.map((step, index) => {
          const isCompleted = !isRejected && index < activeIndex;
          const isCurrent = index === activeIndex;
          const isTerminalRejected = isRejected && step === 'Rejected';
          const isBeforeRejected = isRejected && index < activeIndex;

          let barColor = 'bg-slate-200';
          let textColor = 'text-slate-400';
          let labelSub = 'Pending';

          if (isTerminalRejected) {
            barColor = 'bg-rose-600';
            textColor = 'text-rose-700';
            labelSub = 'Closed';
          } else if (isCurrent) {
            barColor = step === 'Resolved' ? 'bg-emerald-600' : 'bg-[#356DFF]';
            textColor = step === 'Resolved' ? 'text-emerald-700' : 'text-[#101B35]';
            labelSub = step === 'Resolved' ? 'Completed' : 'Current Stage';
          } else if (isCompleted || isBeforeRejected) {
            barColor = 'bg-[#36C9D8]';
            textColor = 'text-[#101B35]';
            labelSub = 'Completed';
          }

          return (
            <div key={step} className="flex flex-col gap-1.5">
              <div className={`h-1.5 w-full rounded-full ${barColor} transition-colors`} />
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-semibold ${textColor} truncate`}>
                  {index + 1}. {step}
                </span>
                {!compact && (
                  <span className="text-[11px] text-[#526079] whitespace-nowrap">
                    {labelSub}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
