import React, { useMemo, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { ExamGradeDistributionChart } from '../components/Charts';
import { Modal } from '../components/Modal';
import { useCampus } from '../context/CampusContext';
import { ExamResult } from '../types/campus';

export function ExamsView() {
  const { state, addExamResult, updateExamMarks } = useCampus();
  const [deptFilter, setDeptFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [editResult, setEditResult] = useState<ExamResult | null>(null);
  const [editInternal, setEditInternal] = useState(0);
  const [editExternal, setEditExternal] = useState(0);

  const [newForm, setNewForm] = useState({
    studentId: state.students[0]?.id ?? '',
    examTitle: 'Mid-Term Fall 2026',
    courseCode: 'CS-504',
    courseName: 'Machine Learning Foundations',
    internalMarks: 26,
    externalMarks: 58,
  });

  const filtered = useMemo(() => {
    return state.examResults.filter(
      (r) => deptFilter === 'All' || r.department === deptFilter,
    );
  }, [state.examResults, deptFilter]);

  const stats = useMemo(() => {
    if (filtered.length === 0) return { passRate: 0, avgScore: '0.0', topScore: 0 };
    const passed = filtered.filter((r) => r.status === 'Pass').length;
    const avg = (filtered.reduce((s, r) => s + r.totalMarks, 0) / filtered.length).toFixed(1);
    const top = Math.max(...filtered.map((r) => r.totalMarks));
    return {
      passRate: Math.round((passed / filtered.length) * 100),
      avgScore: avg,
      topScore: top,
    };
  }, [filtered]);

  const openEdit = (row: ExamResult) => {
    setEditResult(row);
    setEditInternal(row.internalMarks);
    setEditExternal(row.externalMarks);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editResult) return;
    updateExamMarks(editResult.id, editInternal, editExternal);
    setEditResult(null);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = state.students.find((s) => s.id === newForm.studentId) ?? state.students[0];
    if (!stu) return;
    addExamResult({
      examTitle: newForm.examTitle,
      semester: stu.semester,
      department: stu.department,
      courseCode: newForm.courseCode,
      courseName: newForm.courseName,
      studentId: stu.id,
      studentName: stu.name,
      rollNo: stu.rollNo,
      internalMarks: newForm.internalMarks,
      externalMarks: newForm.externalMarks,
      publishedDate: new Date().toISOString().slice(0, 10),
    });
    setCreateOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Top Row: KPIs + Grade Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Pass Rate</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                {stats.passRate}%
              </div>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {filtered.length} scripts
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Cohort Average</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {stats.avgScore} / 100
              </div>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              Top: {stats.topScore}
            </span>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Grade Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Live breakdown across published assessment records
              </p>
            </div>
          </div>
          <ExamGradeDistributionChart results={filtered} />
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter exam results by department"
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200"
          >
            <option value="All">All Departments</option>
            {state.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Publish Result
        </button>
      </div>

      {/* Results Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Examination</th>
                <th className="py-3 px-4 text-right">Internal (/30)</th>
                <th className="py-3 px-4 text-right">External (/70)</th>
                <th className="py-3 px-4 text-right">Total (/100)</th>
                <th className="py-3 px-4 text-center">Grade</th>
                <th className="py-3 px-4">Result</th>
                <th className="py-3 px-4 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filtered.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {row.studentName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      {row.rollNo} · {row.department}
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-mono text-slate-700 dark:text-slate-300">
                      {row.courseCode}
                    </span>{' '}
                    <span className="text-slate-500 dark:text-slate-400">· {row.courseName}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {row.examTitle}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {row.internalMarks}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {row.externalMarks}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {row.totalMarks}
                  </td>
                  <td className="py-3 px-4 text-center font-mono font-bold text-slate-900 dark:text-slate-100">
                    {row.grade}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                        row.status === 'Pass'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                          : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      aria-label={`Edit marks for ${row.studentName}`}
                      className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Marks Modal */}
      <Modal
        open={Boolean(editResult)}
        onClose={() => setEditResult(null)}
        title="Update Assessment Marks"
        subtitle={
          editResult
            ? `${editResult.studentName} · ${editResult.courseCode} ${editResult.courseName}`
            : undefined
        }
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Internal Marks (0–30)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                required
                value={editInternal}
                onChange={(e) => setEditInternal(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                External Marks (0–70)
              </label>
              <input
                type="number"
                min={0}
                max={70}
                required
                value={editExternal}
                onChange={(e) => setEditExternal(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setEditResult(null)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600"
            >
              Recalculate &amp; Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Publish Result Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Publish Examination Result"
        subtitle="Letter grade and Pass/Fail status calculate automatically."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Student
            </label>
            <select
              value={newForm.studentId}
              onChange={(e) => setNewForm({ ...newForm, studentId: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              {state.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.rollNo} — {s.name} ({s.department})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Course Code
              </label>
              <input
                required
                value={newForm.courseCode}
                onChange={(e) => setNewForm({ ...newForm, courseCode: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Course Name
              </label>
              <input
                required
                value={newForm.courseName}
                onChange={(e) => setNewForm({ ...newForm, courseName: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Internal (/30)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                required
                value={newForm.internalMarks}
                onChange={(e) =>
                  setNewForm({ ...newForm, internalMarks: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                External (/70)
              </label>
              <input
                type="number"
                min={0}
                max={70}
                required
                value={newForm.externalMarks}
                onChange={(e) =>
                  setNewForm({ ...newForm, externalMarks: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600"
            >
              Publish Grade
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
