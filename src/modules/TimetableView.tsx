import React, { useMemo, useState } from 'react';
import { CalendarDays, ListFilter, Pencil, Plus, Search, Sparkles, Table2, Trash2 } from 'lucide-react';
import { DepartmentSelect } from '../components/DepartmentSelect';
import { Modal } from '../components/Modal';
import { useCampus } from '../context/CampusContext';
import {
  Department,
  TIME_SLOTS,
  TimeSlot,
  TimetableSlot,
  WEEKDAYS,
  Weekday,
} from '../types/campus';

type SessionFilter = 'All' | 'Lecture' | 'Lab' | 'Seminar';
type TableViewMode = 'matrix' | 'tabular';

const SESSION_CARD_STYLES: Record<
  TimetableSlot['sessionType'],
  { card: string; code: string; tag: string; cellText: string }
> = {
  Lecture: {
    card: 'border-blue-200/90 dark:border-blue-800/60 bg-blue-50/75 dark:bg-blue-950/30 hover:border-blue-400 dark:hover:border-blue-500',
    code: 'text-blue-700 dark:text-blue-400',
    tag: 'text-blue-700/85 dark:text-blue-300/90',
    cellText: 'text-blue-700 dark:text-blue-400',
  },
  Lab: {
    card: 'border-emerald-200/90 dark:border-emerald-800/60 bg-emerald-50/75 dark:bg-emerald-950/30 hover:border-emerald-400 dark:hover:border-emerald-500',
    code: 'text-emerald-700 dark:text-emerald-400',
    tag: 'text-emerald-700/85 dark:text-emerald-300/90',
    cellText: 'text-emerald-700 dark:text-emerald-400',
  },
  Seminar: {
    card: 'border-amber-200/90 dark:border-amber-800/60 bg-amber-50/75 dark:bg-amber-950/30 hover:border-amber-400 dark:hover:border-amber-500',
    code: 'text-amber-700 dark:text-amber-400',
    tag: 'text-amber-700/85 dark:text-amber-300/90',
    cellText: 'text-amber-700 dark:text-amber-400',
  },
};

export function TimetableView() {
  const {
    state,
    addTimetableSlot,
    updateTimetableSlot,
    fillDepartmentTimetable,
    deleteTimetableSlot,
  } = useCampus();

  const [deptFilter, setDeptFilter] = useState<string>('Computer Science');
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<TableViewMode>('matrix');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    day: 'Mon' as Weekday,
    timeSlot: TIME_SLOTS[0] as TimeSlot,
    department: 'Computer Science' as Department,
    semester: 5,
    courseCode: 'CS-515',
    courseName: 'Operating Systems Design',
    facultyName: state.faculty[0]?.name ?? 'Dr. Kavita Menon',
    room: 'LH-302',
    sessionType: 'Lecture' as 'Lecture' | 'Lab' | 'Seminar',
  });

  const deptScopedSlots = useMemo(() => {
    return state.timetable.filter(
      (slot) => deptFilter === 'All' || slot.department === deptFilter,
    );
  }, [state.timetable, deptFilter]);

  const filteredSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deptScopedSlots
      .filter((slot) => {
        const matchesSession =
          sessionFilter === 'All' || slot.sessionType === sessionFilter;
        const matchesQuery =
          !q ||
          slot.courseCode.toLowerCase().includes(q) ||
          slot.courseName.toLowerCase().includes(q) ||
          slot.facultyName.toLowerCase().includes(q) ||
          slot.room.toLowerCase().includes(q) ||
          slot.department.toLowerCase().includes(q);
        return matchesSession && matchesQuery;
      })
      .sort((a, b) => {
        const dayDiff = WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day);
        if (dayDiff !== 0) return dayDiff;
        return TIME_SLOTS.indexOf(a.timeSlot) - TIME_SLOTS.indexOf(b.timeSlot);
      });
  }, [deptScopedSlots, sessionFilter, searchQuery]);

  const totalGridCells =
    (deptFilter === 'All' ? state.departments.length : 1) *
    WEEKDAYS.length *
    TIME_SLOTS.length;
  const filledCellKeys = new Set(
    deptScopedSlots.map((s) => `${s.department}::${s.day}::${s.timeSlot}`),
  );
  const coveragePct =
    totalGridCells > 0
      ? Math.min(100, Math.round((filledCellKeys.size / totalGridCells) * 100))
      : 0;
  const hasMissingCells = filledCellKeys.size < totalGridCells;

  const lectureCount = deptScopedSlots.filter((s) => s.sessionType === 'Lecture').length;
  const labCount = deptScopedSlots.filter((s) => s.sessionType === 'Lab').length;
  const seminarCount = deptScopedSlots.filter((s) => s.sessionType === 'Seminar').length;
  const uniqueRoomsCount = new Set(deptScopedSlots.map((s) => s.room)).size;

  const openCreateModal = (presetDay?: Weekday, presetTime?: TimeSlot) => {
    setEditingId(null);
    const targetDept =
      deptFilter === 'All' ? state.departments[0] ?? 'Computer Science' : deptFilter;
    const deptFaculty =
      state.faculty.find((f) => f.department === targetDept)?.name ??
      state.faculty[0]?.name ??
      'Dr. Kavita Menon';

    setForm({
      day: presetDay ?? 'Mon',
      timeSlot: presetTime ?? TIME_SLOTS[0],
      department: targetDept,
      semester: 5,
      courseCode: `${targetDept.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'DEP'}-520`,
      courseName: `${targetDept} Special Topics`,
      facultyName: deptFaculty,
      room: 'LH-302',
      sessionType: 'Lecture',
    });
    setModalOpen(true);
  };

  const openEditModal = (slot: TimetableSlot) => {
    setEditingId(slot.id);
    setForm({
      day: slot.day,
      timeSlot: slot.timeSlot,
      department: slot.department,
      semester: slot.semester,
      courseCode: slot.courseCode,
      courseName: slot.courseName,
      facultyName: slot.facultyName,
      room: slot.room,
      sessionType: slot.sessionType,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.courseCode.trim() || !form.courseName.trim()) return;
    if (editingId) {
      updateTimetableSlot(editingId, form);
    } else {
      addTimetableSlot(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Executive Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Scheduled Sessions
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {deptScopedSlots.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {deptFilter === 'All' ? `Across ${state.departments.length} departments` : deptFilter}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Weekly Matrix Coverage
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {coveragePct}%
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {filledCellKeys.size} of {totalGridCells} slots assigned
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Session Mix
          </div>
          <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {lectureCount}L · {labCount}Lab · {seminarCount}S
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Lectures · Labs · Seminars
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Classrooms &amp; Labs
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {uniqueRoomsCount}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Fall 2026 weekly allocation
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Select department timetable"
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Departments ({state.departments.length})</option>
              {state.departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <div
              role="tablist"
              aria-label="Filter by session type"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              {(['All', 'Lecture', 'Lab', 'Seminar'] as SessionFilter[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={sessionFilter === type}
                  onClick={() => setSessionFilter(type)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    sessionFilter === type
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div
              role="tablist"
              aria-label="Timetable layout format"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'matrix'}
                onClick={() => setViewMode('matrix')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'matrix'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Weekly Table
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'tabular'}
                onClick={() => setViewMode('tabular')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'tabular'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                Schedule Table
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasMissingCells && (
              <button
                type="button"
                onClick={() => fillDepartmentTimetable(deptFilter)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Fill Empty Slots
              </button>
            )}
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Schedule Class
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter course code, subject, faculty, or room..."
              aria-label="Filter timetable classes"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder:text-slate-400"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <ListFilter className="w-3.5 h-3.5" />
            Showing {filteredSlots.length} of {deptScopedSlots.length} scheduled sessions · Click any entry to edit
          </span>
        </div>
      </div>

      {/* View 1: Weekly Matrix Table (always visible across all screen widths via clean horizontal scroll) */}
      {viewMode === 'matrix' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left border-collapse table-fixed">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <th className="sticky left-0 z-20 w-36 py-3.5 px-4 bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800">
                    Time Slot
                  </th>
                  {WEEKDAYS.map((day) => {
                    const dayCount = filteredSlots.filter((s) => s.day === day).length;
                    return (
                      <th
                        key={day}
                        className="py-3.5 px-3.5 border-l border-slate-200/70 dark:border-slate-800/80"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span>{day}</span>
                          <span className="font-mono tabular-nums text-[10px] font-medium text-slate-400 dark:text-slate-500">
                            {dayCount}
                          </span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80 text-xs">
                {TIME_SLOTS.map((time) => (
                  <tr key={time} className="align-top">
                    <td className="sticky left-0 z-10 py-3.5 px-4 font-mono tabular-nums text-[11px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap bg-slate-50/95 dark:bg-slate-950/95 border-r border-slate-200 dark:border-slate-800">
                      {time}
                    </td>
                    {WEEKDAYS.map((day) => {
                      const cellSlots = filteredSlots.filter(
                        (s) => s.day === day && s.timeSlot === time,
                      );
                      return (
                        <td
                          key={day}
                          className="p-2 border-l border-slate-200/70 dark:border-slate-800/70 min-h-[100px]"
                        >
                          {cellSlots.length === 0 ? (
                            <button
                              type="button"
                              onClick={() => openCreateModal(day, time)}
                              className="w-full h-20 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center gap-1 text-[11px] text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                              {sessionFilter === 'All' ? 'Assign' : '—'}
                            </button>
                          ) : (
                            <div
                              className={`space-y-2 ${
                                cellSlots.length > 2 ? 'max-h-[210px] overflow-y-auto pr-0.5' : ''
                              }`}
                            >
                              {cellSlots.map((slot) => {
                                const styles = SESSION_CARD_STYLES[slot.sessionType];
                                return (
                                  <div
                                    key={slot.id}
                                    onClick={() => openEditModal(slot)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        openEditModal(slot);
                                      }
                                    }}
                                    className={`group relative p-2.5 rounded-lg border transition-colors cursor-pointer ${styles.card}`}
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className={`font-mono text-[11px] font-semibold ${styles.code}`}>
                                        {slot.courseCode}
                                      </span>
                                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            openEditModal(slot);
                                          }}
                                          aria-label={`Edit ${slot.courseCode}`}
                                          className="p-0.5 text-slate-500 hover:text-blue-700 dark:hover:text-blue-400"
                                        >
                                          <Pencil className="w-3 h-3" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            deleteTimetableSlot(slot.id);
                                          }}
                                          aria-label={`Remove ${slot.courseCode}`}
                                          className="p-0.5 text-slate-500 hover:text-red-600"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>

                                    <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 leading-snug">
                                      {slot.courseName}
                                    </div>

                                    <div className={`text-[11px] font-medium mt-1 ${styles.tag}`}>
                                      {slot.room} · {slot.sessionType}
                                      {deptFilter === 'All' ? ` · ${slot.department}` : ''}
                                    </div>

                                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                                      {slot.facultyName}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* View 2: Structured Chronological Schedule Table */
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-4">Day</th>
                  <th className="py-3 px-4">Time Slot</th>
                  <th className="py-3 px-4">Course</th>
                  {deptFilter === 'All' && <th className="py-3 px-4">Department</th>}
                  <th className="py-3 px-4">Instructor</th>
                  <th className="py-3 px-4">Room</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {filteredSlots.length === 0 ? (
                  <tr>
                    <td
                      colSpan={deptFilter === 'All' ? 8 : 7}
                      className="py-8 px-4 text-center text-slate-500 dark:text-slate-400"
                    >
                      No timetable entries match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredSlots.map((slot) => {
                    const styles = SESSION_CARD_STYLES[slot.sessionType];
                    return (
                      <tr
                        key={slot.id}
                        onClick={() => openEditModal(slot)}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          {slot.day}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {slot.timeSlot}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`font-mono font-semibold mr-2 ${styles.code}`}>
                            {slot.courseCode}
                          </span>
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {slot.courseName}
                          </span>
                        </td>
                        {deptFilter === 'All' && (
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {slot.department}
                          </td>
                        )}
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {slot.facultyName}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {slot.room}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className={`font-medium ${styles.cellText}`}>
                            {slot.sessionType}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(slot);
                              }}
                              aria-label={`Edit ${slot.courseCode}`}
                              className="p-1 rounded text-slate-400 hover:text-blue-700 dark:hover:text-blue-400"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteTimetableSlot(slot.id);
                              }}
                              aria-label={`Delete ${slot.courseCode}`}
                              className="p-1 rounded text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Timetable Slot Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Timetable Class' : 'Schedule Timetable Class'}
        subtitle={
          editingId
            ? 'Modify room, instructor, schedule slot, or course details.'
            : 'Assign a lecture, lab, or seminar to the weekly grid.'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Weekday
              </label>
              <select
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value as Weekday })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {WEEKDAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Time Slot
              </label>
              <select
                value={form.timeSlot}
                onChange={(e) => setForm({ ...form, timeSlot: e.target.value as TimeSlot })}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {TIME_SLOTS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Department
              </label>
              <DepartmentSelect
                value={form.department}
                onChange={(department) => setForm({ ...form, department })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Instructor
              </label>
              <select
                value={form.facultyName}
                onChange={(e) => setForm({ ...form, facultyName: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {state.faculty.map((f) => (
                  <option key={f.id} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Course Code
              </label>
              <input
                required
                value={form.courseCode}
                onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Course Title
              </label>
              <input
                required
                value={form.courseName}
                onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Room / Lab
              </label>
              <input
                required
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Session Type
              </label>
              <select
                value={form.sessionType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sessionType: e.target.value as 'Lecture' | 'Lab' | 'Seminar',
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="Lecture">Lecture</option>
                <option value="Lab">Lab</option>
                <option value="Seminar">Seminar</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600"
            >
              {editingId ? 'Save Changes' : 'Add to Timetable'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
