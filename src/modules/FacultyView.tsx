import React, { useMemo, useRef, useState } from 'react';
import { Camera, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { DepartmentSelect } from '../components/DepartmentSelect';
import { Modal } from '../components/Modal';
import { useCampus } from '../context/CampusContext';
import { Department, FacultyMember, FacultyStatus } from '../types/campus';

const EMPTY_FACULTY = {
  empCode: '',
  name: '',
  email: '',
  department: 'Computer Science' as Department,
  designation: 'Assistant Professor',
  specialization: '',
  coursesCount: 2,
  weeklyHours: 12,
  status: 'Active' as FacultyStatus,
  officeRoom: 'Block A-201',
  avatarUrl: '',
};

function resizeImageToDataUrl(file: File, size = 240): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function FacultyView() {
  const { state, addFaculty, updateFaculty, deleteFaculty, showToast } = useCampus();
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FACULTY);

  const [photoTarget, setPhotoTarget] = useState<FacultyMember | null>(null);
  const [photoDraft, setPhotoDraft] = useState('');
  const addFileInputRef = useRef<HTMLInputElement | null>(null);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.faculty.filter((f) => {
      const matchesDept = deptFilter === 'All' || f.department === deptFilter;
      const matchesQuery =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.empCode.toLowerCase().includes(q) ||
        f.specialization.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [state.faculty, query, deptFilter]);

  const totalHours = state.faculty.reduce((acc, f) => acc + f.weeklyHours, 0);
  const activeCount = state.faculty.filter((f) => f.status === 'Active').length;

  const openCreate = () => {
    setForm({
      ...EMPTY_FACULTY,
      empCode: `FAC-${Math.floor(140 + Math.random() * 60)}`,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addFaculty({
      ...form,
      avatarUrl: form.avatarUrl.trim() || undefined,
    });
    setModalOpen(false);
  };

  const handleAddFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setForm((prev) => ({ ...prev, avatarUrl: dataUrl }));
    } catch {
      showToast('Could not process the selected image file', 'warning');
    }
  };

  const openPhotoModal = (member: FacultyMember) => {
    setPhotoTarget(member);
    setPhotoDraft(member.avatarUrl ?? '');
  };

  const handleEditFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setPhotoDraft(dataUrl);
    } catch {
      showToast('Could not process the selected image file', 'warning');
    }
  };

  const handleSavePhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoTarget) return;
    updateFaculty(photoTarget.id, {
      avatarUrl: photoDraft.trim() || undefined,
    });
    setPhotoTarget(null);
  };

  const cycleStatus = (id: string, current: FacultyStatus) => {
    const next: FacultyStatus =
      current === 'Active' ? 'On Leave' : current === 'On Leave' ? 'Visiting' : 'Active';
    updateFaculty(id, { status: next });
  };

  return (
    <div className="space-y-5">
      {/* Faculty Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Teaching Staff</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {state.faculty.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {activeCount} active on campus
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Weekly Instructional Load</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {totalHours} hrs
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Across {state.faculty.reduce((sum, f) => sum + f.coursesCount, 0)} assigned courses
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Student-to-Faculty Ratio</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {state.faculty.length > 0
              ? `${Math.max(1, Math.round(state.students.length / state.faculty.length))}:1`
              : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Current active cohort sample
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search faculty name, ID, or specialization..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter faculty by department"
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
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Faculty
        </button>
      </div>

      {/* Faculty Roster Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Faculty</th>
                <th className="py-3 px-4">Department &amp; Rank</th>
                <th className="py-3 px-4">Specialization</th>
                <th className="py-3 px-4 text-right">Weekly Load</th>
                <th className="py-3 px-4">Office</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filtered.map((member) => {
                const initials = member.name
                  .split(' ')
                  .filter((p) => !p.endsWith('.'))
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('');

                return (
                  <tr
                    key={member.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openPhotoModal(member)}
                          aria-label={`Add or update profile photo for ${member.name}`}
                          title="Add or update profile photo"
                          className="group relative w-9 h-9 rounded-full shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        >
                          {member.avatarUrl ? (
                            <img
                              src={member.avatarUrl}
                              alt={member.name}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                              {initials}
                            </div>
                          )}
                          {!member.avatarUrl && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-blue-700 text-white border border-white dark:border-slate-900 flex items-center justify-center">
                              <Camera className="w-2.5 h-2.5" />
                            </span>
                          )}
                          <span className="absolute inset-0 rounded-full bg-slate-950/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                            <Camera className="w-3.5 h-3.5" />
                          </span>
                        </button>
                        <div>
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {member.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                            {member.empCode} · {member.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {member.department}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {member.designation}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-[240px] truncate">
                      {member.specialization}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {member.weeklyHours}h · {member.coursesCount} courses
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {member.officeRoom}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => cycleStatus(member.id, member.status)}
                        title="Click to cycle status"
                        className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                          member.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                            : member.status === 'On Leave'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                              : 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400'
                        }`}
                      >
                        {member.status}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => deleteFaculty(member.id)}
                        aria-label={`Remove ${member.name}`}
                        className="p-1.5 rounded-md text-slate-500 hover:text-red-700 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Faculty Member"
        subtitle="Register an instructor to the academic roster."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Employee Code
              </label>
              <input
                required
                value={form.empCode}
                onChange={(e) => setForm({ ...form, empCode: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name &amp; Title
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Dr. Samuel Chen"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="s.chen@campus360.edu"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Department
              </label>
              <DepartmentSelect
                value={form.department}
                onChange={(department) => setForm({ ...form, department })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Designation
              </label>
              <input
                required
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Office Room
              </label>
              <input
                required
                value={form.officeRoom}
                onChange={(e) => setForm({ ...form, officeRoom: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Research / Teaching Specialization
            </label>
            <input
              required
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              placeholder="e.g. Embedded Real-Time Systems"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Profile Photo (Optional)
            </label>
            <div className="flex items-center gap-3">
              {form.avatarUrl ? (
                <img
                  src={form.avatarUrl}
                  alt="Faculty preview"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 shrink-0">
                  <Camera className="w-4 h-4" />
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={addFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAddFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => addFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Photo
                </button>
                {form.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, avatarUrl: '' }))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg text-slate-500 hover:text-red-700 dark:hover:text-red-400"
                  >
                    <X className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>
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
              Save Faculty
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Profile Photo Modal */}
      <Modal
        open={Boolean(photoTarget)}
        onClose={() => setPhotoTarget(null)}
        title="Profile Photo"
        subtitle={
          photoTarget
            ? `${photoTarget.name} · ${photoTarget.empCode}`
            : undefined
        }
      >
        {photoTarget && (
          <form onSubmit={handleSavePhoto} className="space-y-4">
            <div className="flex items-center gap-4">
              {photoDraft ? (
                <img
                  src={photoDraft}
                  alt={photoTarget.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-base font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                  {photoTarget.name
                    .split(' ')
                    .filter((p) => !p.endsWith('.'))
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('')}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={editFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleEditFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => editFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Choose Image File
                </button>
                {photoDraft && (
                  <button
                    type="button"
                    onClick={() => setPhotoDraft('')}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-red-700 dark:hover:text-red-400"
                  >
                    <X className="w-3.5 h-3.5" />
                    Remove Photo
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Or Paste Image URL
              </label>
              <input
                type="text"
                value={photoDraft}
                onChange={(e) => setPhotoDraft(e.target.value)}
                placeholder="https://... or upload an image above"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPhotoTarget(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600"
              >
                Save Photo
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
