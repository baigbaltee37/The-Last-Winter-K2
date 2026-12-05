import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  ThumbsUp,
} from 'lucide-react';
import { useState } from 'react';
import type { OverviewPayload, PageView, ReportItem } from '../types.ts';
import { formatShortDate, PriorityTag, StatusTag } from './BrandMark.tsx';

interface HomePageProps {
  overview: OverviewPayload | null;
  loading: boolean;
  onNavigate: (page: PageView) => void;
  onExploreDepartment: (departmentId: number) => void;
  onOpenReport: (report: ReportItem) => void;
}

const HERO_CAMPUS_IMG = '/src/assets/images/campus_pulse_hero_1796475474777.jpg';

export function HomePage({
  overview,
  loading,
  onNavigate,
  onExploreDepartment,
  onOpenReport,
}: HomePageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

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

  const kpiCards = [
    {
      label: 'Total Reports',
      value: stats.totalReports,
      sub: `${stats.liveReportsCount} live · ${stats.demoReportsCount} demo`,
      icon: ClipboardList,
    },
    {
      label: 'Resolved Issues',
      value: stats.resolvedReports,
      sub:
        stats.totalReports > 0
          ? `${Math.round((stats.resolvedReports / stats.totalReports) * 100)}% resolution rate`
          : '0% resolution rate',
      icon: CheckCircle2,
    },
    {
      label: 'Pending Issues',
      value: stats.pendingReports,
      sub: `${stats.highPriorityReports} high-priority active`,
      icon: Clock,
    },
    {
      label: 'Active Departments',
      value: stats.activeDepartments,
      sub: 'Dedicated campus response units',
      icon: Building2,
    },
  ];

  const howItWorks = [
    {
      step: '01',
      title: 'Document & Submit',
      body: 'Log facility, lab, transport, or utility issues with building location, priority level, optional photo evidence, and optional student anonymity.',
    },
    {
      step: '02',
      title: 'Peer Support & Triage',
      body: 'Students across campus can verify and support pressing reports once per account, helping operations teams surface urgent priorities quickly.',
    },
    {
      step: '03',
      title: 'Track Verified Resolution',
      body: 'Every submission moves transparently from Submitted to Under Review, In Progress, and Resolved with official administrative responses.',
    },
  ];

  return (
    <div className="space-y-16 pb-6">
      {/* Hero Split */}
      <section className="pt-8 sm:pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#356DFF] tracking-wide">
                  Your Campus. Your Voice. Your Impact.
                </p>
                <h1
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
                  className="font-display font-bold text-[#101B35] leading-[1.08] tracking-tight"
                >
                  Your Voice Can Change Your Campus.
                </h1>
                <p className="text-base sm:text-lg text-[#526079] leading-relaxed max-w-xl">
                  CAMPUS PULSE connects NUTECH University students directly with campus
                  operations. Report infrastructure faults, rally peer support, and follow
                  verified progress until every facility issue is resolved.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#356DFF] hover:bg-[#2557DB] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Report an Issue</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('explorer')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#EAEFF7] text-[#101B35] border border-[#101B35]/15 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Campus Reports</span>
                </button>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#526079]">
                <span>NUTECH University Facility Portal</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>Anonymous Reporting Enabled</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>Live Database Metrics</span>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full min-h-[280px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-[#101B35]/10 bg-[#101B35] shadow-sm">
                {!heroImgFailed ? (
                  <img
                    src={HERO_CAMPUS_IMG}
                    alt="Modern engineering university courtyard and academic wing at NUTECH Islamabad"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#101B35] via-[#17284E] to-[#1D3B6E]" />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#101B35]/85 via-[#101B35]/20 to-transparent"
                />
                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#36C9D8]">
                      NUTECH Campus Operations
                    </p>
                    <p className="font-display text-lg font-semibold leading-snug">
                      Transparent tracking across 9 campus service departments
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="font-mono-num text-xl font-bold tabular-nums">
                      {stats.totalVotesCast}
                    </p>
                    <p className="text-xs text-slate-300">Student endorsements</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Live Statistics Strip */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpiCards.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="bg-white rounded-xl border border-[#101B35]/10 p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#526079]">{kpi.label}</p>
                    <p className="font-display text-3xl font-bold text-[#101B35] tabular-nums">
                      {loading && !overview ? '—' : kpi.value}
                    </p>
                    <p className="text-xs text-[#526079] tabular-nums">{kpi.sub}</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-[#356DFF]/10 text-[#356DFF] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Campus Reports */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101B35]">
              Recent Campus Reports
            </h2>
            <p className="text-sm text-[#526079]">
              Live submissions and initial demonstration records from the CAMPUS PULSE database.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#356DFF] hover:text-[#2557DB] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All Reports</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {loading && !overview ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-52 rounded-xl bg-white border border-[#101B35]/10 animate-pulse p-5"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(overview?.recentReports ?? []).map((report) => (
              <article
                key={report.id}
                className="bg-white rounded-xl border border-[#101B35]/10 p-5 flex flex-col justify-between gap-4 hover:border-[#356DFF]/40 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#526079]">
                    <span className="truncate">
                      {report.departmentName} ·{' '}
                      <span className="tabular-nums">{formatShortDate(report.createdAt)}</span>
                    </span>
                    <span className="font-mono-num text-[11px] font-medium shrink-0">
                      {report.isDemo ? 'Demo Sample' : report.referenceCode}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenReport(report)}
                    className="text-left block w-full cursor-pointer group"
                  >
                    <h3 className="font-display text-base font-bold text-[#101B35] group-hover:text-[#356DFF] transition-colors line-clamp-2 leading-snug">
                      {report.title}
                    </h3>
                  </button>

                  <p className="text-sm text-[#526079] line-clamp-2 leading-relaxed">
                    {report.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#101B35]/8">
                  <div className="flex items-center gap-1.5 text-xs text-[#526079]">
                    <MapPin className="w-3.5 h-3.5 text-[#356DFF] shrink-0" aria-hidden="true" />
                    <span className="truncate">{report.location}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <StatusTag status={report.status} />
                      <PriorityTag priority={report.priority} />
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#101B35] tabular-nums shrink-0">
                      <ThumbsUp className="w-3.5 h-3.5 text-[#356DFF]" aria-hidden="true" />
                      {report.votesCount}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Department-Wise Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101B35]">
            Department-Wise Issue Overview
          </h2>
          <p className="text-sm text-[#526079]">
            Select any campus service unit to inspect open tickets and resolution metrics.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(overview?.departmentStats ?? []).map((dept) => {
            const resolvedPct =
              dept.totalCount > 0
                ? Math.round((dept.resolvedCount / dept.totalCount) * 100)
                : 0;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => onExploreDepartment(dept.id)}
                className="text-left bg-white rounded-xl border border-[#101B35]/10 p-5 hover:border-[#356DFF]/45 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#101B35]">
                      {dept.name}
                    </h3>
                    <p className="text-xs text-[#526079] mt-0.5">{dept.leadOffice}</p>
                  </div>
                  <span className="font-mono-num text-sm font-bold text-[#356DFF] tabular-nums">
                    {dept.totalCount} total
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="h-1.5 w-full rounded-full bg-[#F5F7FB] overflow-hidden">
                    <div
                      className="h-full bg-[#36C9D8] rounded-full transition-all"
                      style={{ width: `${resolvedPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#526079] tabular-nums">
                    <span>{dept.openCount} active</span>
                    <span>{dept.resolvedCount} resolved</span>
                    <span>{dept.highPriorityCount} high priority</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* How the Platform Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-[#101B35]/10 p-6 sm:p-10 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101B35]">
              How CAMPUS PULSE Works
            </h2>
            <p className="text-sm sm:text-base text-[#526079]">
              Built for operational clarity between students and NUTECH campus departments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2 border-t border-[#101B35]/10">
            {howItWorks.map((item) => (
              <div key={item.step} className="space-y-2.5 pt-2">
                <span className="font-mono-num text-xs font-semibold text-[#356DFF]">
                  Step {item.step}
                </span>
                <h3 className="font-display text-lg font-bold text-[#101B35]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#526079] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
