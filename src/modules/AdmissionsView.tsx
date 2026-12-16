import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  FileText,
  GraduationCap,
  Home,
  Layers,
  Mail,
  MapPin,
  Paperclip,
  PauseCircle,
  Phone,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { DepartmentSelect } from '../components/DepartmentSelect';
import { Modal } from '../components/Modal';
import { useCampus } from '../context/CampusContext';
import {
  AdmissionApplication,
  AdmissionStatus,
  COLLEGE_CONTACT_INFO,
  Department,
  REQUIRED_ADMISSION_DOCUMENTS,
} from '../types/campus';

const STATUS_META: Record<
  AdmissionStatus,
  { textClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  'Pending Review': {
    textClass: 'text-amber-700 dark:text-amber-400',
    Icon: Clock,
  },
  'Docs Verified': {
    textClass: 'text-blue-700 dark:text-blue-400',
    Icon: FileCheck2,
  },
  Enrolled: {
    textClass: 'text-emerald-700 dark:text-emerald-400',
    Icon: CheckCircle2,
  },
  Waitlisted: {
    textClass: 'text-slate-600 dark:text-slate-400',
    Icon: PauseCircle,
  },
};

const STATUS_FILTER_OPTIONS: Array<'All' | AdmissionStatus> = [
  'All',
  'Pending Review',
  'Docs Verified',
  'Enrolled',
  'Waitlisted',
];

const FORM_STEPS = [
  { id: 'identity', num: '01', label: 'Identity' },
  { id: 'program', num: '02', label: 'Program' },
  { id: 'guardian', num: '03', label: 'Academics' },
  { id: 'documents', num: '04', label: 'Uploads' },
] as const;

function compressAvatarImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const size = 220;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-950/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-blue-600 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/15';

export function AdmissionsView() {
  const {
    state,
    addAdmission,
    updateAdmission,
    enrollAdmissionAsStudent,
    deleteAdmission,
    showToast,
  } = useCampus();

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const docsFileInputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AdmissionStatus>('All');
  const [inspectApp, setInspectApp] = useState<AdmissionApplication | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [stepDirection, setStepDirection] = useState(1);
  const [studioTab, setStudioTab] = useState<'intake' | 'checklist'>('intake');
  const [viewAllSteps, setViewAllSteps] = useState(false);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const [form, setForm] = useState({
    applicantName: '',
    email: '',
    phone: '',
    dob: '2007-06-15',
    gender: 'Male' as 'Male' | 'Female' | 'Other',
    department: 'Computer Science' as Department,
    semester: 1,
    hostelRequired: false,
    guardianName: '',
    guardianPhone: '',
    address: '',
    previousSchool: '',
    previousScore: '',
    submittedDocs: ['doc-marksheets', 'doc-gov-id', 'doc-photos'] as string[],
    attachedFiles: [] as string[],
    photoUrl: '',
  });

  const admissions = state.admissions ?? [];

  const mandatoryIds = REQUIRED_ADMISSION_DOCUMENTS.filter((d) => d.mandatory).map(
    (d) => d.id,
  );
  const mandatoryDoneCount = mandatoryIds.filter((id) =>
    form.submittedDocs.includes(id),
  ).length;
  const allMandatoryChecked = mandatoryDoneCount === mandatoryIds.length;
  const docProgressPct = Math.round(
    (mandatoryDoneCount / Math.max(1, mandatoryIds.length)) * 100,
  );

  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (docProgressPct / 100) * ringCircumference;

  const filteredApplications = useMemo(() => {
    const q = query.trim().toLowerCase();
    return admissions.filter((app) => {
      const matchesDept = deptFilter === 'All' || app.department === deptFilter;
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchesQuery =
        !q ||
        app.applicantName.toLowerCase().includes(q) ||
        app.applicationNo.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q) ||
        app.phone.toLowerCase().includes(q);
      return matchesDept && matchesStatus && matchesQuery;
    });
  }, [admissions, query, deptFilter, statusFilter]);

  const copyText = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
      showToast(`Copied ${label}`);
    } catch {
      showToast(value, 'info');
    }
  };

  const toggleDocInForm = (docId: string) => {
    setForm((prev) => {
      const exists = prev.submittedDocs.includes(docId);
      return {
        ...prev,
        submittedDocs: exists
          ? prev.submittedDocs.filter((id) => id !== docId)
          : [...prev.submittedDocs, docId],
      };
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const url = await compressAvatarImage(file);
      setForm((prev) => ({ ...prev, photoUrl: url }));
    } catch {
      showToast('Could not read photo file', 'warning');
    }
  };

  const appendAttachedFiles = (files: File[]) => {
    if (files.length === 0) return;
    const names = files.map((f) => f.name);
    setForm((prev) => ({
      ...prev,
      attachedFiles: Array.from(new Set([...prev.attachedFiles, ...names])),
    }));
    showToast(`Attached ${files.length} document file(s)`);
  };

  const handleAttachDocFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    appendAttachedFiles(files);
  };

  const handleDropDocFiles = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFiles(false);
    const files = Array.from(e.dataTransfer.files ?? []);
    appendAttachedFiles(files);
  };

  const goToStep = (nextStep: number) => {
    const clamped = Math.max(0, Math.min(3, nextStep));
    setStepDirection(clamped >= activeStep ? 1 : -1);
    setActiveStep(clamped);
  };

  const stepCompletion = [
    Boolean(form.applicantName.trim() && form.email.trim() && form.phone.trim()),
    Boolean(form.department),
    Boolean(
      form.previousSchool.trim() ||
        form.previousScore.trim() ||
        form.guardianName.trim() ||
        form.address.trim(),
    ),
    allMandatoryChecked,
  ];

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.applicantName.trim() || !form.email.trim() || !form.phone.trim()) {
      setStudioTab('intake');
      if (!viewAllSteps && activeStep !== 0) {
        goToStep(0);
      }
      showToast('Please enter applicant name, Gmail/email, and phone number', 'warning');
      return;
    }

    const status: AdmissionStatus = allMandatoryChecked
      ? 'Docs Verified'
      : 'Pending Review';

    addAdmission({
      applicantName: form.applicantName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      dob: form.dob,
      gender: form.gender,
      department: form.department,
      semester: form.semester,
      hostelRequired: form.hostelRequired,
      guardianName: form.guardianName.trim(),
      guardianPhone: form.guardianPhone.trim(),
      address: form.address.trim(),
      previousSchool: form.previousSchool.trim(),
      previousScore: form.previousScore.trim(),
      submittedDocs: form.submittedDocs,
      attachedFiles: form.attachedFiles,
      photoUrl: form.photoUrl || undefined,
      status,
    });

    setForm({
      applicantName: '',
      email: '',
      phone: '',
      dob: '2007-06-15',
      gender: 'Male',
      department: form.department,
      semester: 1,
      hostelRequired: false,
      guardianName: '',
      guardianPhone: '',
      address: '',
      previousSchool: '',
      previousScore: '',
      submittedDocs: ['doc-marksheets', 'doc-gov-id', 'doc-photos'],
      attachedFiles: [],
      photoUrl: '',
    });
    goToStep(0);
  };

  const enrolledCount = admissions.filter((a) => a.status === 'Enrolled').length;
  const verifiedCount = admissions.filter((a) => a.status === 'Docs Verified').length;
  const pendingCount = admissions.filter((a) => a.status === 'Pending Review').length;

  const initials = form.applicantName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Top Split Workspace: Live Applicant Pass & Official Desk (Left) + Interactive Intake Studio (Right) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Left Dark Rail: Live Applicant Pass + Official College Contact Desk */}
        <aside className="xl:col-span-4 relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-b from-slate-950 via-[#0B1528] to-[#081322] text-white shadow-[0_20px_48px_-18px_rgba(2,6,23,0.75)] flex flex-col justify-between">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/70 to-transparent" />
          <div className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-blue-500/[0.14] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-60 h-60 rounded-full bg-emerald-500/[0.09] blur-3xl" />

          {/* Upper Block: Institutional Header + Live Applicant Dossier Preview */}
          <div className="relative z-10 p-6 space-y-6">
            <div>
              <p className="text-[11px] font-mono tracking-wide text-blue-300/90">
                FALL 2026 INTAKE DESK
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-white text-balance">
                {COLLEGE_CONTACT_INFO.institutionName}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {admissions.length} total · {enrolledCount} enrolled · {verifiedCount} verified · {pendingCount} pending
              </p>
            </div>

            {/* Live Applicant Pass Preview + Animated SVG Document Gauge */}
            <div className="pt-5 border-t border-white/10 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {form.photoUrl ? (
                    <motion.img
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      src={form.photoUrl}
                      alt="Applicant portrait"
                      className="w-12 h-12 rounded-xl object-cover ring-1 ring-white/20 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-white/[0.07] border border-white/10 flex items-center justify-center text-sm font-semibold text-blue-300 shrink-0">
                      {initials || <UserPlus className="w-5 h-5" />}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-400">Live Applicant Pass</div>
                    <div className="text-sm font-semibold text-white truncate">
                      {form.applicantName.trim() || 'Prospective Student'}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 truncate">
                      {form.department} · Sem {form.semester}
                    </div>
                  </div>
                </div>

                {/* Animated SVG Readiness Gauge */}
                <button
                  type="button"
                  onClick={() => setStudioTab('checklist')}
                  title="Open documents checklist"
                  className="relative w-16 h-16 shrink-0 flex items-center justify-center group"
                >
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle
                      cx="32"
                      cy="32"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="4.5"
                    />
                    <motion.circle
                      cx="32"
                      cy="32"
                      r={ringRadius}
                      fill="none"
                      stroke={allMandatoryChecked ? '#34d399' : '#60a5fa'}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      initial={false}
                      animate={{ strokeDashoffset: ringOffset }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </svg>
                  <span className="absolute text-[11px] font-mono tabular-nums font-semibold text-white group-hover:text-blue-300 transition-colors">
                    {docProgressPct}%
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                <div>
                  <span className="text-[11px] text-slate-400 block">Mandatory Docs</span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      allMandatoryChecked ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {mandatoryDoneCount}/{mandatoryIds.length} verified
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Accommodation</span>
                  <span className="font-medium text-slate-200">
                    {form.hostelRequired ? 'Campus Hostel' : 'Day Scholar'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Lower Block: Official College Contact Directory */}
          <div className="relative z-10 border-t border-white/10 bg-black/20 p-6 divide-y divide-white/10 text-xs">
            <div className="pb-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  College Gmail ID
                </div>
                <a
                  href={`mailto:${COLLEGE_CONTACT_INFO.admissionsGmail}`}
                  className="mt-1 block font-mono font-semibold text-white hover:text-blue-300 transition-colors truncate"
                >
                  {COLLEGE_CONTACT_INFO.admissionsGmail}
                </a>
                <div className="mt-0.5 text-[11px] font-mono text-slate-400 truncate">
                  {COLLEGE_CONTACT_INFO.supportGmail}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText('gmail', COLLEGE_CONTACT_INFO.admissionsGmail, 'College Gmail ID')
                }
                aria-label="Copy College Gmail ID"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                {copiedKey === 'gmail' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div className="py-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Admission Phone Numbers
                </div>
                <a
                  href={`tel:${COLLEGE_CONTACT_INFO.phoneAdmissions}`}
                  className="mt-1 block font-mono tabular-nums font-semibold text-white hover:text-emerald-300 transition-colors"
                >
                  {COLLEGE_CONTACT_INFO.phoneAdmissions}
                </a>
                <div className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-400">
                  Registrar: {COLLEGE_CONTACT_INFO.phoneHelpdesk}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText('phone', COLLEGE_CONTACT_INFO.phoneAdmissions, 'Admission Phone No')
                }
                aria-label="Copy Admission Phone Number"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                {copiedKey === 'phone' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div className="pt-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  Campus Address · {COLLEGE_CONTACT_INFO.officeHours}
                </div>
                <p className="mt-1 text-slate-200 leading-relaxed">
                  {COLLEGE_CONTACT_INFO.address}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText('address', COLLEGE_CONTACT_INFO.address, 'Campus Address')
                }
                aria-label="Copy Campus Address"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                {copiedKey === 'address' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </aside>

        {/* Right Canvas: Interactive Admission Studio (Form + Document Matrix Switcher) */}
        <form
          noValidate
          onSubmit={handleRegisterSubmit}
          className="xl:col-span-8 relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_34px_-14px_rgba(15,23,42,0.08)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_18px_40px_-14px_rgba(0,0,0,0.6)] flex flex-col justify-between"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />

          {/* Studio Header Bar */}
          <div className="px-6 py-4.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              {[
                { id: 'intake' as const, label: 'Registration Form', Icon: UserPlus },
                {
                  id: 'checklist' as const,
                  label: `Required Documents (${form.submittedDocs.length}/${REQUIRED_ADMISSION_DOCUMENTS.length})`,
                  Icon: FileText,
                },
              ].map((tab) => {
                const active = studioTab === tab.id;
                const Icon = tab.Icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStudioTab(tab.id)}
                    className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="admissions-studio-mode"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs border border-slate-200/70 dark:border-slate-700"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Portrait Photo Control */}
            <div className="flex items-center gap-2.5 shrink-0">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Camera className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                {form.photoUrl ? 'Change Photo' : 'Upload Photo'}
              </motion.button>
            </div>
          </div>

          {/* Studio Body */}
          <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
            <AnimatePresence mode="wait">
              {studioTab === 'intake' ? (
                <motion.div
                  key="studio-intake"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  {/* Animated Step Navigator & Progress Track */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div
                        role="tablist"
                        aria-label="Registration form steps"
                        className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
                      >
                        {FORM_STEPS.map((step, idx) => {
                          const isActive = !viewAllSteps && activeStep === idx;
                          const isDone = stepCompletion[idx];
                          return (
                            <button
                              key={step.id}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              onClick={() => {
                                setViewAllSteps(false);
                                goToStep(idx);
                              }}
                              className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                                isActive
                                  ? 'text-slate-900 dark:text-white'
                                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                              }`}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId="admission-form-step-bg"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                  className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs border border-slate-200/70 dark:border-slate-700/70"
                                />
                              )}
                              <span className="relative z-10 inline-flex items-center gap-1.5">
                                <span
                                  className={`font-mono tabular-nums text-[11px] ${
                                    isDone
                                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                      : isActive
                                      ? 'text-blue-700 dark:text-blue-400 font-semibold'
                                      : 'text-slate-400 dark:text-slate-500'
                                  }`}
                                >
                                  {isDone ? (
                                    <Check className="w-3.5 h-3.5 inline stroke-[2.5]" />
                                  ) : (
                                    step.num
                                  )}
                                </span>
                                <span>{step.label}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => setViewAllSteps((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        {viewAllSteps ? 'Guided Steps' : 'Expand All'}
                      </button>
                    </div>

                    {!viewAllSteps && (
                      <div className="h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500"
                          initial={false}
                          animate={{
                            width: `${((activeStep + 1) / FORM_STEPS.length) * 100}%`,
                          }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Animated Step Panels */}
                  <div className="relative min-h-[265px]">
                    <AnimatePresence mode="wait" custom={stepDirection}>
                      <motion.div
                        key={viewAllSteps ? 'all-steps' : `step-${activeStep}`}
                        custom={stepDirection}
                        initial={{
                          opacity: 0,
                          x: viewAllSteps ? 0 : stepDirection * 22,
                          y: viewAllSteps ? 8 : 0,
                        }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{
                          opacity: 0,
                          x: viewAllSteps ? 0 : -stepDirection * 22,
                        }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="space-y-6"
                      >
                        {(viewAllSteps || activeStep === 0) && (
                          <div className="space-y-4">
                            <div className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300">
                              01. Applicant Identity &amp; Contact
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                  Applicant Full Name *
                                </label>
                                <input
                                  required
                                  value={form.applicantName}
                                  onChange={(e) =>
                                    setForm({ ...form, applicantName: e.target.value })
                                  }
                                  placeholder="e.g. Anjali Sharma"
                                  className={INPUT_CLASS}
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                  Applicant Gmail / Email ID *
                                </label>
                                <input
                                  required
                                  type="email"
                                  value={form.email}
                                  onChange={(e) =>
                                    setForm({ ...form, email: e.target.value })
                                  }
                                  placeholder="anjali.sharma@gmail.com"
                                  className={INPUT_CLASS}
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                  Applicant Phone No *
                                </label>
                                <input
                                  required
                                  value={form.phone}
                                  onChange={(e) =>
                                    setForm({ ...form, phone: e.target.value })
                                  }
                                  placeholder="+1 (555) 234-5678"
                                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                  Date of Birth
                                </label>
                                <input
                                  type="date"
                                  value={form.dob}
                                  onChange={(e) =>
                                    setForm({ ...form, dob: e.target.value })
                                  }
                                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                                />
                              </div>
                            </div>

                            <div>
                              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                Gender
                              </span>
                              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                                {(['Male', 'Female', 'Other'] as const).map((g) => {
                                  const active = form.gender === g;
                                  return (
                                    <button
                                      key={g}
                                      type="button"
                                      onClick={() => setForm({ ...form, gender: g })}
                                      className={`relative px-4 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                                        active
                                          ? 'text-slate-900 dark:text-white'
                                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                      }`}
                                    >
                                      {active && (
                                        <motion.span
                                          layoutId="admission-gender-pill"
                                          transition={{
                                            type: 'spring',
                                            stiffness: 450,
                                            damping: 32,
                                          }}
                                          className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs border border-slate-200/70 dark:border-slate-700"
                                        />
                                      )}
                                      <span className="relative z-10">{g}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {(viewAllSteps || activeStep === 1) && (
                          <div
                            className={`${
                              viewAllSteps
                                ? 'pt-6 border-t border-slate-100 dark:border-slate-800'
                                : ''
                            } space-y-5`}
                          >
                            <div className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300">
                              02. Program Selection &amp; Campus Housing
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                Program / Department
                              </label>
                              <DepartmentSelect
                                value={form.department}
                                onChange={(department) =>
                                  setForm({ ...form, department })
                                }
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                                  Entry Semester
                                </span>
                                <div className="space-y-2">
                                  {[
                                    {
                                      value: 1,
                                      title: 'Semester 1 (Fresh)',
                                      desc: 'Standard program entry',
                                    },
                                    {
                                      value: 3,
                                      title: 'Semester 3 (Lateral)',
                                      desc: 'Credit / diploma transfer',
                                    },
                                  ].map((opt) => {
                                    const selected = form.semester === opt.value;
                                    return (
                                      <motion.button
                                        key={opt.value}
                                        type="button"
                                        whileHover={{ y: -1 }}
                                        whileTap={{ scale: 0.985 }}
                                        onClick={() =>
                                          setForm({ ...form, semester: opt.value })
                                        }
                                        className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                                          selected
                                            ? 'border-blue-600 dark:border-blue-500 bg-blue-50/60 dark:bg-blue-950/35'
                                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                        }`}
                                      >
                                        <div className="min-w-0">
                                          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            <GraduationCap
                                              className={`w-3.5 h-3.5 shrink-0 ${
                                                selected
                                                  ? 'text-blue-700 dark:text-blue-400'
                                                  : 'text-slate-400'
                                              }`}
                                            />
                                            {opt.title}
                                          </div>
                                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                            {opt.desc}
                                          </div>
                                        </div>
                                        {selected && (
                                          <span className="w-5 h-5 rounded-full bg-blue-700 text-white flex items-center justify-center shrink-0">
                                            <Check className="w-3 h-3 stroke-[2.5]" />
                                          </span>
                                        )}
                                      </motion.button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                                  Hostel Accommodation
                                </span>
                                <div className="space-y-2">
                                  {[
                                    {
                                      value: false,
                                      title: 'Day Scholar',
                                      desc: 'No residential room required',
                                      Icon: Home,
                                    },
                                    {
                                      value: true,
                                      title: 'Campus Hostel Required',
                                      desc: 'Allocate hostel bed & dining',
                                      Icon: Building2,
                                    },
                                  ].map((opt) => {
                                    const selected = form.hostelRequired === opt.value;
                                    const Icon = opt.Icon;
                                    return (
                                      <motion.button
                                        key={String(opt.value)}
                                        type="button"
                                        whileHover={{ y: -1 }}
                                        whileTap={{ scale: 0.985 }}
                                        onClick={() =>
                                          setForm({
                                            ...form,
                                            hostelRequired: opt.value,
                                          })
                                        }
                                        className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                                          selected
                                            ? 'border-blue-600 dark:border-blue-500 bg-blue-50/60 dark:bg-blue-950/35'
                                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                        }`}
                                      >
                                        <div className="min-w-0">
                                          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            <Icon
                                              className={`w-3.5 h-3.5 shrink-0 ${
                                                selected
                                                  ? 'text-blue-700 dark:text-blue-400'
                                                  : 'text-slate-400'
                                              }`}
                                            />
                                            {opt.title}
                                          </div>
                                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                            {opt.desc}
                                          </div>
                                        </div>
                                        {selected && (
                                          <span className="w-5 h-5 rounded-full bg-blue-700 text-white flex items-center justify-center shrink-0">
                                            <Check className="w-3 h-3 stroke-[2.5]" />
                                          </span>
                                        )}
                                      </motion.button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {(viewAllSteps || activeStep === 2) && (
                          <div
                            className={`${
                              viewAllSteps
                                ? 'pt-6 border-t border-slate-100 dark:border-slate-800'
                                : ''
                            } space-y-4`}
                          >
                            <div className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300">
                              03. Academic Record, Guardian &amp; Address
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                  Previous School / College
                                </label>
                                <input
                                  value={form.previousSchool}
                                  onChange={(e) =>
                                    setForm({ ...form, previousSchool: e.target.value })
                                  }
                                  placeholder="e.g. National Public Senior Secondary"
                                  className={INPUT_CLASS}
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                  12th / Degree Score (%)
                                </label>
                                <input
                                  value={form.previousScore}
                                  onChange={(e) =>
                                    setForm({ ...form, previousScore: e.target.value })
                                  }
                                  placeholder="e.g. 92.5%"
                                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                  Parent / Guardian Name
                                </label>
                                <input
                                  value={form.guardianName}
                                  onChange={(e) =>
                                    setForm({ ...form, guardianName: e.target.value })
                                  }
                                  placeholder="e.g. Rajesh Sharma"
                                  className={INPUT_CLASS}
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                  Guardian Phone No
                                </label>
                                <input
                                  value={form.guardianPhone}
                                  onChange={(e) =>
                                    setForm({ ...form, guardianPhone: e.target.value })
                                  }
                                  placeholder="+1 (555) 987-6543"
                                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                Permanent Residential Address
                              </label>
                              <textarea
                                rows={2}
                                value={form.address}
                                onChange={(e) =>
                                  setForm({ ...form, address: e.target.value })
                                }
                                placeholder="House/Flat No, Street, City, State, ZIP"
                                className={`${INPUT_CLASS} resize-none`}
                              />
                            </div>
                          </div>
                        )}

                        {(viewAllSteps || activeStep === 3) && (
                          <div
                            className={`${
                              viewAllSteps
                                ? 'pt-6 border-t border-slate-100 dark:border-slate-800'
                                : ''
                            } space-y-4`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300">
                                04. Scanned Certificates &amp; Final Check
                              </span>
                              <button
                                type="button"
                                onClick={() => setStudioTab('checklist')}
                                className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
                              >
                                Review 8 required documents
                              </button>
                            </div>

                            <motion.div
                              animate={{ scale: isDraggingFiles ? 1.01 : 1 }}
                              transition={{ duration: 0.16 }}
                              onDragOver={(e) => {
                                e.preventDefault();
                                setIsDraggingFiles(true);
                              }}
                              onDragLeave={() => setIsDraggingFiles(false)}
                              onDrop={handleDropDocFiles}
                              className={`rounded-xl border border-dashed p-5 transition-colors ${
                                isDraggingFiles
                                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 dark:border-blue-400'
                                  : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 hover:border-blue-400 dark:hover:border-blue-500/60'
                              }`}
                            >
                              <input
                                ref={docsFileInputRef}
                                type="file"
                                multiple
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleAttachDocFiles}
                                className="hidden"
                              />
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-400 shrink-0">
                                    <Upload className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                      Drop Scanned Certificates Here or Browse
                                    </div>
                                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                      Marksheets, Government ID, Transfer Certificate (PDF, JPG, PNG)
                                    </div>
                                  </div>
                                </div>
                                <motion.button
                                  type="button"
                                  whileHover={{ y: -1 }}
                                  whileTap={{ scale: 0.97 }}
                                  onClick={() => docsFileInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                                >
                                  <Paperclip className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                  Attach Files
                                </motion.button>
                              </div>

                              <AnimatePresence>
                                {form.attachedFiles.length > 0 && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="mt-3.5 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap gap-2"
                                  >
                                    {form.attachedFiles.map((fileName) => (
                                      <motion.span
                                        layout
                                        key={fileName}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.85 }}
                                        transition={{ duration: 0.16 }}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-mono text-slate-700 dark:text-slate-300"
                                      >
                                        <Paperclip className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
                                        <span className="truncate max-w-[180px]">
                                          {fileName}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setForm((prev) => ({
                                              ...prev,
                                              attachedFiles: prev.attachedFiles.filter(
                                                (f) => f !== fileName,
                                              ),
                                            }))
                                          }
                                          aria-label={`Remove ${fileName}`}
                                          className="text-slate-400 hover:text-red-600 transition-colors"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </motion.span>
                                    ))}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </motion.div>

                            <div className="rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                              <div>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                                  Applicant
                                </span>
                                <span className="font-semibold text-slate-900 dark:text-slate-100 truncate block mt-0.5">
                                  {form.applicantName.trim() || 'Not entered yet'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                                  Program &amp; Housing
                                </span>
                                <span className="font-semibold text-slate-900 dark:text-slate-100 truncate block mt-0.5">
                                  {form.department} · Sem {form.semester}
                                  {form.hostelRequired ? ' · Hostel' : ''}
                                </span>
                              </div>
                              <div>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                                  Verification Status
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 font-semibold mt-0.5 ${
                                    allMandatoryChecked
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : 'text-amber-600 dark:text-amber-400'
                                  }`}
                                >
                                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                                  {allMandatoryChecked
                                    ? 'Docs Verified'
                                    : 'Pending Review'}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="studio-checklist"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Documents Needed for Admission
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Tick submitted documents below to update the live readiness gauge on the Applicant Pass.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          submittedDocs: Array.from(
                            new Set([...prev.submittedDocs, ...mandatoryIds]),
                          ),
                        }))
                      }
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      Check All Mandatory
                    </button>
                  </div>

                  {/* 2-Column Interactive Document Matrix */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {REQUIRED_ADMISSION_DOCUMENTS.map((doc, idx) => {
                      const checked = form.submittedDocs.includes(doc.id);
                      return (
                        <motion.label
                          key={doc.id}
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.99 }}
                          className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                            checked
                              ? 'border-blue-500/60 dark:border-blue-500/60 bg-blue-50/55 dark:bg-blue-950/30'
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDocInForm(doc.id)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                              checked
                                ? 'bg-blue-700 border-blue-700 text-white dark:bg-blue-600 dark:border-blue-600'
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[2.75]" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                <span className="font-mono tabular-nums text-slate-400 mr-1">
                                  0{idx + 1}.
                                </span>
                                {doc.label}
                              </span>
                              <span
                                className={`text-[10px] font-mono whitespace-nowrap shrink-0 ${
                                  doc.mandatory
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              >
                                {doc.mandatory ? 'Required' : 'Optional'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                              {doc.requirement}
                            </p>
                          </div>
                        </motion.label>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Studio Footer Bar */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {form.submittedDocs.length}/{REQUIRED_ADMISSION_DOCUMENTS.length}
                </span>{' '}
                docs ·{' '}
                <span
                  className={
                    allMandatoryChecked
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-amber-600 dark:text-amber-400 font-semibold'
                  }
                >
                  {mandatoryDoneCount}/{mandatoryIds.length} mandatory
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {studioTab === 'checklist' ? (
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStudioTab('intake')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Form
                  </motion.button>
                ) : (
                  <>
                    {!viewAllSteps && activeStep > 0 && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => goToStep(activeStep - 1)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back
                      </motion.button>
                    )}

                    {!viewAllSteps && activeStep < 3 && (
                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => goToStep(activeStep + 1)}
                        className="inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-semibold rounded-xl bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                      >
                        Next: {FORM_STEPS[activeStep + 1].label}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </motion.button>
                    )}
                  </>
                )}

                <motion.button
                  type="submit"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-blue-700 text-white hover:bg-blue-600 shadow-sm transition-colors whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Register New Admission
                </motion.button>
              </div>
            </div>
          </div>
        </form>
      </section>

      {/* Bottom Section: Registered Admission Applications Table */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_34px_-14px_rgba(15,23,42,0.08)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_18px_40px_-14px_rgba(0,0,0,0.6)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-950/35">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Admission Applications &amp; Verification Registry
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Inspect submitted certificates or promote verified applicants directly into Student Management.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Filter admissions by status"
              className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
            >
              {STATUS_FILTER_OPTIONS.map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, ID, email..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter admissions by department"
              className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
            >
              <option value="All">All Departments</option>
              {state.departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-6">Application ID</th>
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">Program</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Documents</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filteredApplications.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 px-6 text-center text-slate-500 dark:text-slate-400"
                  >
                    No admission applications match the current filters.
                  </td>
                </tr>
              ) : (
                filteredApplications.map((app) => {
                  const statusMeta = STATUS_META[app.status];
                  const StatusIcon = statusMeta.Icon;
                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {app.applicationNo}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {app.photoUrl ? (
                            <img
                              src={app.photoUrl}
                              alt={app.applicantName}
                              className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold text-xs flex items-center justify-center shrink-0">
                              {app.applicantName
                                .split(' ')
                                .map((p) => p[0])
                                .slice(0, 2)
                                .join('')}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {app.applicantName}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                              {app.previousScore
                                ? `Score: ${app.previousScore}`
                                : app.appliedAt}
                              {app.hostelRequired ? ' · Hostel' : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        <div className="font-medium">{app.department}</div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono tabular-nums">
                          Sem {app.semester}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                          {app.email}
                        </div>
                        <div className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                          {app.phone}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setInspectApp(app)}
                          className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
                        >
                          {app.submittedDocs.length}/{REQUIRED_ADMISSION_DOCUMENTS.length}{' '}
                          verified
                        </button>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusMeta.textClass}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {app.status !== 'Enrolled' && (
                            <button
                              type="button"
                              onClick={() => enrollAdmissionAsStudent(app.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 text-[11px] font-semibold transition-colors whitespace-nowrap"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Enroll
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteAdmission(app.id)}
                            aria-label={`Remove ${app.applicantName}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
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
      </section>

      {/* Document Verification & Application Dossier Modal */}
      <Modal
        open={inspectApp !== null}
        onClose={() => setInspectApp(null)}
        title={
          inspectApp
            ? `${inspectApp.applicantName} (${inspectApp.applicationNo})`
            : 'Application Dossier'
        }
        subtitle={
          inspectApp
            ? `${inspectApp.department} · Applied ${inspectApp.appliedAt}`
            : undefined
        }
      >
        {inspectApp && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-slate-400 block">Applicant Contact</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {inspectApp.email} · {inspectApp.phone}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Guardian</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {inspectApp.guardianName || '—'} · {inspectApp.guardianPhone || '—'}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-400 block">Residential Address</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {inspectApp.address || 'Not provided'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                Verify Submitted Documents
              </div>
              {REQUIRED_ADMISSION_DOCUMENTS.map((doc) => {
                const checked = inspectApp.submittedDocs.includes(doc.id);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      const nextDocs = checked
                        ? inspectApp.submittedDocs.filter((id) => id !== doc.id)
                        : [...inspectApp.submittedDocs, doc.id];
                      const nextStatus: AdmissionStatus =
                        inspectApp.status === 'Enrolled'
                          ? 'Enrolled'
                          : mandatoryIds.every((id) => nextDocs.includes(id))
                          ? 'Docs Verified'
                          : 'Pending Review';
                      updateAdmission(inspectApp.id, {
                        submittedDocs: nextDocs,
                        status: nextStatus,
                      });
                      setInspectApp({
                        ...inspectApp,
                        submittedDocs: nextDocs,
                        status: nextStatus,
                      });
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                      checked
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <span>{doc.label}</span>
                    {checked ? (
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <span className="text-[10px] text-slate-400">Missing</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setInspectApp(null)}
                className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                Close
              </button>
              {inspectApp.status !== 'Enrolled' && (
                <button
                  type="button"
                  onClick={() => {
                    enrollAdmissionAsStudent(inspectApp.id);
                    setInspectApp(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  Approve &amp; Enroll Student
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
