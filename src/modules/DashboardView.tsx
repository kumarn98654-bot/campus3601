import { ArrowRight, CalendarClock, Megaphone, UserPlus } from 'lucide-react';
import {
  AttendanceTrendChart,
  DepartmentDistributionChart,
  FeeCollectionChart,
} from '../components/Charts';
import { useCampus } from '../context/CampusContext';
import { ModuleId } from '../types/campus';

interface DashboardViewProps {
  onNavigate: (module: ModuleId) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const { state } = useCampus();

  const totalStudents = state.students.length;
  const activeStudents = state.students.filter((s) => s.status === 'Active').length;
  const activeFaculty = state.faculty.filter((f) => f.status === 'Active').length;

  const avgAttendance =
    totalStudents > 0
      ? (
          state.students.reduce((sum, s) => sum + s.attendancePct, 0) / totalStudents
        ).toFixed(1)
      : '0.0';

  const totalDue = state.fees.reduce((sum, f) => sum + f.amountDue, 0);
  const totalPaid = state.fees.reduce((sum, f) => sum + f.amountPaid, 0);
  const collectionRate = totalDue > 0 ? Math.round((totalPaid / totalDue) * 100) : 0;
  const overdueInvoices = state.fees.filter((f) => f.status === 'Overdue');
  const pinnedNotices = state.notices.filter((n) => n.pinned).slice(0, 3);

  const kpis = [
    {
      label: 'Enrolled Students',
      value: totalStudents.toString(),
      detail: `${activeStudents} active · Fall 2026`,
      actionLabel: 'Directory',
      target: 'students' as ModuleId,
    },
    {
      label: 'Faculty Members',
      value: state.faculty.length.toString(),
      detail: `${activeFaculty} active across ${state.departments.length} depts`,
      actionLabel: 'Roster',
      target: 'faculty' as ModuleId,
    },
    {
      label: 'Mean Attendance',
      value: `${avgAttendance}%`,
      detail: 'Target threshold 75.0%',
      actionLabel: 'Roll Call',
      target: 'attendance' as ModuleId,
    },
    {
      label: 'Tuition & Fee Collected',
      value: `$${totalPaid.toLocaleString()}`,
      detail: `${collectionRate}% of $${totalDue.toLocaleString()} billed`,
      actionLabel: 'Ledger',
      target: 'fees' as ModuleId,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Campus Banner Overview */}
      <section className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900">
        <img
          src="/src/assets/images/campus_aerial_banner_1797267227258.jpg"
          alt="CAMPUS360 main university courtyard and academic buildings"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20" />
        <div className="relative z-10 flex flex-col justify-end min-h-44 sm:min-h-52 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl min-w-0">
              <p className="text-xs font-medium text-slate-200">
                Academic Session 2026–2027 · Fall Semester
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1 text-balance">
                Institutional Operations &amp; Academic Overview
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <UserPlus className="w-3.5 h-3.5" />
                New Admission
              </button>
              <button
                type="button"
                onClick={() => onNavigate('attendance')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-900/80 text-white border border-white/20 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <CalendarClock className="w-3.5 h-3.5" />
                Mark Attendance
              </button>
              <button
                type="button"
                onClick={() => onNavigate('notices')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-blue-700 text-white hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Megaphone className="w-3.5 h-3.5" />
                Post Notice
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Statistics Strip */}
      <section aria-label="Key institutional statistics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {kpi.label}
              </span>
              <button
                type="button"
                onClick={() => onNavigate(kpi.target)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                {kpi.actionLabel}
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {kpi.value}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {kpi.detail}
            </p>
          </div>
        ))}
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-950 via-[#081523] to-[#061D22] text-white p-5 sm:p-6 shadow-[0_18px_42px_-16px_rgba(2,6,23,0.75)]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />
          <div className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-emerald-500/[0.12] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-56 h-56 rounded-full bg-cyan-500/[0.10] blur-3xl" />
          <div className="relative z-10 h-full">
            <AttendanceTrendChart />
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-slate-900/95 p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_34px_-14px_rgba(15,23,42,0.09)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_18px_40px_-14px_rgba(0,0,0,0.6)]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/45 to-transparent dark:via-sky-400/40" />
          <div className="pointer-events-none absolute -top-24 -right-24 w-56 h-56 rounded-full bg-blue-500/[0.04] dark:bg-sky-400/[0.06] blur-2xl" />
          <div className="relative z-10 h-full">
            <FeeCollectionChart />
          </div>
        </div>
      </section>

      {/* Operational Insights Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-amber-500/20 dark:border-slate-800 bg-gradient-to-b from-[#14111B] via-[#10121C] to-[#090D16] text-white p-5 sm:p-6 shadow-[0_18px_42px_-16px_rgba(2,6,23,0.75)]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/65 to-transparent" />
          <div className="pointer-events-none absolute -top-20 -right-16 w-60 h-60 rounded-full bg-amber-500/[0.11] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-52 h-52 rounded-full bg-rose-500/[0.07] blur-3xl" />
          <div className="relative z-10">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h3 className="text-base font-semibold tracking-tight text-white">
                  Department Enrollment
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cohort distribution, faculty &amp; mean CGPA
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('students')}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 hover:text-amber-200 hover:underline whitespace-nowrap shrink-0 pt-0.5"
              >
                Add member
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <DepartmentDistributionChart
              students={state.students}
              faculty={state.faculty}
              departments={state.departments}
            />
          </div>
        </div>

        {/* Overdue Fee Watchlist Table */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Priority Fee Dues &amp; Pinned Notices
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Action items requiring administrative follow-up
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              View full ledger
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4">Invoice</th>
                  <th className="py-2 pr-4">Student</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4 text-right">Balance</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {overdueInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-slate-500 dark:text-slate-400">
                      All fee invoices are currently settled or within due dates.
                    </td>
                  </tr>
                ) : (
                  overdueInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {inv.invoiceNo}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {inv.studentName}
                        <span className="text-slate-400 dark:text-slate-500 font-normal ml-1.5 font-mono">
                          {inv.rollNo}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {inv.category}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                        ${(inv.amountDue - inv.amountPaid).toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400">
                          Overdue
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Pinned Campus Notices
              </span>
              <button
                type="button"
                onClick={() => onNavigate('notices')}
                className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Notice board
              </button>
            </div>
            {pinnedNotices.map((notice) => (
              <div
                key={notice.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs py-1"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {notice.title}
                </span>
                <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                  {notice.category} · {notice.publishedAt}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
