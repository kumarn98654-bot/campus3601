import { useMemo, useState } from 'react';
import { CheckCheck } from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { AttendanceStatus } from '../types/campus';

const COURSES_BY_DEPT: Record<string, { code: string; name: string }> = {
  All: { code: 'CS-501', name: 'Core Academic Session' },
  'Computer Science': { code: 'CS-501', name: 'Distributed Systems' },
  BCA: { code: 'BCA-301', name: 'Web & Database Applications' },
  MCA: { code: 'MCA-501', name: 'Enterprise Software Systems' },
  BBA: { code: 'BBA-204', name: 'Principles of Management' },
  MBA: { code: 'MBA-602', name: 'Strategic Management' },
  'Electrical Eng.': { code: 'EE-504', name: 'Power Systems Analysis' },
  'Mechanical Eng.': { code: 'ME-503', name: 'Fluid Mechanics' },
  'Civil Eng.': { code: 'CE-401', name: 'Structural Analysis' },
  'Business Admin': { code: 'BA-302', name: 'Managerial Economics' },
  Biotechnology: { code: 'BT-502', name: 'Genetic Engineering Lab' },
  'Hostel Management': { code: 'HM-101', name: 'Residential Roll Call' },
};

export function AttendanceView() {
  const { state, setAttendanceStatus, bulkMarkAttendance } = useCampus();
  const [selectedDate, setSelectedDate] = useState('2026-12-14');
  const [deptFilter, setDeptFilter] = useState('All');

  const courseInfo = COURSES_BY_DEPT[deptFilter] ?? {
    code: `${deptFilter.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'DEP'}-101`,
    name: `${deptFilter} Core Session`,
  };

  const roster = useMemo(() => {
    return state.students.filter(
      (s) => deptFilter === 'All' || s.department === deptFilter,
    );
  }, [state.students, deptFilter]);

  const getStatusForStudent = (studentId: string): AttendanceStatus => {
    const exact = state.attendance.find(
      (a) =>
        a.studentId === studentId &&
        a.date === selectedDate &&
        (deptFilter === 'All' || a.courseCode === courseInfo.code),
    );
    if (exact) return exact.status;
    const anyOnDate = state.attendance.find(
      (a) => a.studentId === studentId && a.date === selectedDate,
    );
    return anyOnDate ? anyOnDate.status : 'Present';
  };

  const counts = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    roster.forEach((s) => {
      const st = getStatusForStudent(s.id);
      if (st === 'Present') present++;
      else if (st === 'Late') late++;
      else absent++;
    });
    return { present, late, absent };
  }, [roster, state.attendance, selectedDate, deptFilter]);

  return (
    <div className="space-y-5">
      {/* Roll-call Session Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Session Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Department Cohort
            </label>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="All">All Cohorts</option>
              {state.departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden sm:block pl-3 border-l border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Active Course</div>
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {courseInfo.code} · {courseInfo.name}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
              Present: {counts.present}
            </span>
            <span className="text-amber-700 dark:text-amber-400 font-medium">
              Late: {counts.late}
            </span>
            <span className="text-red-700 dark:text-red-400 font-medium">
              Absent: {counts.absent}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              bulkMarkAttendance(roster, selectedDate, courseInfo.code, courseInfo.name, 'Present')
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark All Present
          </button>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4 text-right">Term Avg</th>
                <th className="py-3 px-4 text-right">Mark Session Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {roster.map((student) => {
                const current = getStatusForStudent(student.id);
                return (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {student.rollNo}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {student.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {student.department} · Sem {student.semester}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {student.attendancePct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                        {(['Present', 'Late', 'Absent'] as const).map((statusOption) => {
                          const active = current === statusOption;
                          const activeStyle =
                            statusOption === 'Present'
                              ? 'bg-emerald-600 text-white'
                              : statusOption === 'Late'
                                ? 'bg-amber-600 text-white'
                                : 'bg-red-600 text-white';

                          return (
                            <button
                              key={statusOption}
                              type="button"
                              onClick={() =>
                                setAttendanceStatus(
                                  student,
                                  selectedDate,
                                  courseInfo.code,
                                  courseInfo.name,
                                  statusOption,
                                )
                              }
                              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                                active
                                  ? activeStyle
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                              }`}
                            >
                              {statusOption}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
