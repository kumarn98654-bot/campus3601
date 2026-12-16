import React, { createContext, useContext, useEffect, useState } from 'react';
import { computeGrade, INITIAL_CAMPUS_STATE } from '../data/seedCampusData';
import { buildDepartmentWeeklySlots } from '../data/seedTimetable';
import {
  AdmissionApplication,
  AttendanceRecord,
  AttendanceStatus,
  CampusState,
  DEPARTMENTS,
  ExamResult,
  FacultyMember,
  FeeInvoice,
  Notice,
  Student,
  TimetableSlot,
} from '../types/campus';

const STORAGE_KEY = 'campus360_state_v1';
const SEED_V2_KEY = 'campus360_seed_v2_applied';
const SEED_V3_KEY = 'campus360_seed_v3_timetable_applied';
const THEME_KEY = 'campus360_theme_v1';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface CampusContextValue {
  state: CampusState;
  isDark: boolean;
  toggleTheme: () => void;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addFaculty: (member: Omit<FacultyMember, 'id'>) => void;
  updateFaculty: (id: string, patch: Partial<FacultyMember>) => void;
  deleteFaculty: (id: string) => void;
  setAttendanceStatus: (
    student: Student,
    date: string,
    courseCode: string,
    courseName: string,
    status: AttendanceStatus,
  ) => void;
  bulkMarkAttendance: (
    students: Student[],
    date: string,
    courseCode: string,
    courseName: string,
    status: AttendanceStatus,
  ) => void;
  recordFeePayment: (invoiceId: string, amount: number) => void;
  addFeeInvoice: (invoice: Omit<FeeInvoice, 'id' | 'invoiceNo'>) => void;
  addExamResult: (
    payload: Omit<ExamResult, 'id' | 'totalMarks' | 'grade' | 'status'>,
  ) => void;
  updateExamMarks: (id: string, internalMarks: number, externalMarks: number) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  updateTimetableSlot: (id: string, patch: Partial<TimetableSlot>) => void;
  fillDepartmentTimetable: (department: string) => void;
  deleteTimetableSlot: (id: string) => void;
  addNotice: (notice: Omit<Notice, 'id'>) => void;
  togglePinNotice: (id: string) => void;
  deleteNotice: (id: string) => void;
  addAdmission: (
    payload: Omit<AdmissionApplication, 'id' | 'applicationNo' | 'appliedAt'>,
  ) => AdmissionApplication;
  updateAdmission: (id: string, patch: Partial<AdmissionApplication>) => void;
  enrollAdmissionAsStudent: (id: string) => void;
  deleteAdmission: (id: string) => void;
  addDepartment: (name: string) => boolean;
  deleteDepartment: (name: string) => void;
  resetDemoData: () => void;
}

const CampusContext = createContext<CampusContextValue | null>(null);

function loadInitialState(): CampusState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(SEED_V2_KEY, '1');
      localStorage.setItem(SEED_V3_KEY, '1');
      return INITIAL_CAMPUS_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<CampusState>;
    if (!parsed || !Array.isArray(parsed.students)) return INITIAL_CAMPUS_STATE;
    const savedDepts = Array.isArray(parsed.departments) ? parsed.departments : [];
    const mergedDepts = Array.from(new Set([...savedDepts, ...DEPARTMENTS]));

    const seedApplied = localStorage.getItem(SEED_V2_KEY) === '1';
    let students = parsed.students;
    let faculty = Array.isArray(parsed.faculty) ? parsed.faculty : INITIAL_CAMPUS_STATE.faculty;

    if (!seedApplied) {
      const existingStudentIds = new Set(students.map((s) => s.id));
      const newSeedStudents = INITIAL_CAMPUS_STATE.students.filter(
        (s) => !existingStudentIds.has(s.id),
      );
      students = [...students, ...newSeedStudents];

      const existingFacultyIds = new Set(faculty.map((f) => f.id));
      const newSeedFaculty = INITIAL_CAMPUS_STATE.faculty.filter(
        (f) => !existingFacultyIds.has(f.id),
      );
      faculty = [...faculty, ...newSeedFaculty];
      localStorage.setItem(SEED_V2_KEY, '1');
    }

    const timetableSeedApplied = localStorage.getItem(SEED_V3_KEY) === '1';
    let timetable = Array.isArray(parsed.timetable)
      ? parsed.timetable
      : INITIAL_CAMPUS_STATE.timetable;

    if (!timetableSeedApplied) {
      const legacyDefaultIds = new Set([
        'tt-1',
        'tt-2',
        'tt-3',
        'tt-4',
        'tt-5',
        'tt-6',
        'tt-7',
        'tt-8',
        'tt-9',
        'tt-10',
      ]);
      const customUserSlots = timetable.filter((slot) => !legacyDefaultIds.has(slot.id));
      const customSlotKeys = new Set(
        customUserSlots.map((s) => `${s.department}::${s.day}::${s.timeSlot}`),
      );
      const allFullSeeds = mergedDepts.flatMap((dept) =>
        buildDepartmentWeeklySlots(dept, faculty),
      );
      const nonCollidingSeeds = allFullSeeds.filter(
        (s) => !customSlotKeys.has(`${s.department}::${s.day}::${s.timeSlot}`),
      );
      timetable = [...customUserSlots, ...nonCollidingSeeds];
      localStorage.setItem(SEED_V3_KEY, '1');
    }

    const admissions = Array.isArray(parsed.admissions)
      ? parsed.admissions
      : INITIAL_CAMPUS_STATE.admissions;

    return {
      ...INITIAL_CAMPUS_STATE,
      ...parsed,
      departments: mergedDepts,
      students,
      faculty,
      timetable,
      admissions,
    };
  } catch {
    return INITIAL_CAMPUS_STATE;
  }
}

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CampusState>(loadInitialState);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota failures
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (text: string, tone: ToastMessage['tone'] = 'success') => {
    setToast({ id: Date.now(), text, tone });
  };

  const dismissToast = () => setToast(null);
  const toggleTheme = () => setIsDark((prev) => !prev);

  const addStudent = (student: Omit<Student, 'id'>) => {
    const id = `stu-${Date.now()}`;
    setState((prev) => ({ ...prev, students: [{ ...student, id }, ...prev.students] }));
    showToast(`Enrolled ${student.name} (${student.rollNo})`);
  };

  const updateStudent = (id: string, patch: Partial<Student>) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    showToast('Student record updated');
  };

  const deleteStudent = (id: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
    }));
    showToast('Student record removed', 'info');
  };

  const addFaculty = (member: Omit<FacultyMember, 'id'>) => {
    const id = `fac-${Date.now()}`;
    setState((prev) => ({ ...prev, faculty: [{ ...member, id }, ...prev.faculty] }));
    showToast(`Added ${member.name} to faculty directory`);
  };

  const updateFaculty = (id: string, patch: Partial<FacultyMember>) => {
    setState((prev) => ({
      ...prev,
      faculty: prev.faculty.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
    showToast('Faculty profile updated');
  };

  const deleteFaculty = (id: string) => {
    setState((prev) => ({
      ...prev,
      faculty: prev.faculty.filter((f) => f.id !== id),
    }));
    showToast('Faculty record removed', 'info');
  };

  const setAttendanceStatus = (
    student: Student,
    date: string,
    courseCode: string,
    courseName: string,
    status: AttendanceStatus,
  ) => {
    setState((prev) => {
      const existingIdx = prev.attendance.findIndex(
        (a) => a.studentId === student.id && a.date === date && a.courseCode === courseCode,
      );
      let nextAttendance: AttendanceRecord[];
      if (existingIdx >= 0) {
        nextAttendance = prev.attendance.map((item, idx) =>
          idx === existingIdx ? { ...item, status } : item,
        );
      } else {
        nextAttendance = [
          {
            id: `att-${Date.now()}-${student.id}`,
            date,
            courseCode,
            courseName,
            department: student.department,
            semester: student.semester,
            studentId: student.id,
            studentName: student.name,
            rollNo: student.rollNo,
            status,
          },
          ...prev.attendance,
        ];
      }
      return { ...prev, attendance: nextAttendance };
    });
  };

  const bulkMarkAttendance = (
    students: Student[],
    date: string,
    courseCode: string,
    courseName: string,
    status: AttendanceStatus,
  ) => {
    setState((prev) => {
      const filtered = prev.attendance.filter(
        (a) =>
          !(
            a.date === date &&
            a.courseCode === courseCode &&
            students.some((s) => s.id === a.studentId)
          ),
      );
      const added: AttendanceRecord[] = students.map((student) => ({
        id: `att-${Date.now()}-${student.id}`,
        date,
        courseCode,
        courseName,
        department: student.department,
        semester: student.semester,
        studentId: student.id,
        studentName: student.name,
        rollNo: student.rollNo,
        status,
      }));
      return { ...prev, attendance: [...added, ...filtered] };
    });
    showToast(`Marked ${students.length} students as ${status}`);
  };

  const recordFeePayment = (invoiceId: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      fees: prev.fees.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const nextPaid = Math.min(inv.amountDue, inv.amountPaid + amount);
        const status =
          nextPaid >= inv.amountDue ? 'Paid' : nextPaid > 0 ? 'Partial' : inv.status;
        return {
          ...inv,
          amountPaid: nextPaid,
          status,
          lastPaymentDate: new Date().toISOString().slice(0, 10),
        };
      }),
    }));
    showToast(`Recorded payment of $${amount.toLocaleString()}`);
  };

  const addFeeInvoice = (invoice: Omit<FeeInvoice, 'id' | 'invoiceNo'>) => {
    const id = `fee-${Date.now()}`;
    const invoiceNo = `INV-2026-${Math.floor(8810 + Math.random() * 1100)}`;
    setState((prev) => ({
      ...prev,
      fees: [{ ...invoice, id, invoiceNo }, ...prev.fees],
    }));
    showToast(`Created invoice ${invoiceNo}`);
  };

  const addExamResult = (
    payload: Omit<ExamResult, 'id' | 'totalMarks' | 'grade' | 'status'>,
  ) => {
    const totalMarks = payload.internalMarks + payload.externalMarks;
    const { grade, status } = computeGrade(totalMarks);
    const entry: ExamResult = {
      ...payload,
      id: `ex-${Date.now()}`,
      totalMarks,
      grade,
      status,
    };
    setState((prev) => ({ ...prev, examResults: [entry, ...prev.examResults] }));
    showToast(`Published result for ${payload.studentName} (${grade})`);
  };

  const updateExamMarks = (id: string, internalMarks: number, externalMarks: number) => {
    const totalMarks = internalMarks + externalMarks;
    const { grade, status } = computeGrade(totalMarks);
    setState((prev) => ({
      ...prev,
      examResults: prev.examResults.map((r) =>
        r.id === id ? { ...r, internalMarks, externalMarks, totalMarks, grade, status } : r,
      ),
    }));
    showToast('Exam marks updated');
  };

  const addTimetableSlot = (slot: Omit<TimetableSlot, 'id'>) => {
    const id = `tt-${Date.now()}`;
    setState((prev) => ({ ...prev, timetable: [...prev.timetable, { ...slot, id }] }));
    showToast(`Scheduled ${slot.courseCode} on ${slot.day}`);
  };

  const updateTimetableSlot = (id: string, patch: Partial<TimetableSlot>) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
    showToast('Timetable class updated');
  };

  const fillDepartmentTimetable = (department: string) => {
    setState((prev) => {
      const targetDepts = department === 'All' ? prev.departments : [department];
      const existingKeys = new Set(
        prev.timetable.map((s) => `${s.department}::${s.day}::${s.timeSlot}`),
      );
      const generated = targetDepts.flatMap((dept) =>
        buildDepartmentWeeklySlots(dept, prev.faculty),
      );
      const missing = generated.filter(
        (s) => !existingKeys.has(`${s.department}::${s.day}::${s.timeSlot}`),
      );
      if (missing.length === 0) return prev;
      return {
        ...prev,
        timetable: [...prev.timetable, ...missing],
      };
    });
    showToast(
      department === 'All'
        ? 'All department schedules filled to 100%'
        : `Filled remaining weekly slots for ${department}`,
    );
  };

  const deleteTimetableSlot = (id: string) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((t) => t.id !== id),
    }));
    showToast('Timetable slot removed', 'info');
  };

  const addNotice = (notice: Omit<Notice, 'id'>) => {
    const id = `not-${Date.now()}`;
    setState((prev) => ({ ...prev, notices: [{ ...notice, id }, ...prev.notices] }));
    showToast('Campus notice published');
  };

  const togglePinNotice = (id: string) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
    }));
  };

  const deleteNotice = (id: string) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== id),
    }));
    showToast('Notice removed', 'info');
  };

  const addAdmission = (
    payload: Omit<AdmissionApplication, 'id' | 'applicationNo' | 'appliedAt'>,
  ): AdmissionApplication => {
    const id = `adm-${Date.now()}`;
    const applicationNo = `ADM-2026-${Math.floor(104 + Math.random() * 890)}`;
    const appliedAt = new Date().toISOString().slice(0, 10);
    const created: AdmissionApplication = {
      ...payload,
      id,
      applicationNo,
      appliedAt,
    };
    setState((prev) => ({
      ...prev,
      admissions: [created, ...(prev.admissions ?? [])],
    }));
    showToast(`Registered application ${applicationNo} for ${payload.applicantName}`);
    return created;
  };

  const updateAdmission = (id: string, patch: Partial<AdmissionApplication>) => {
    setState((prev) => ({
      ...prev,
      admissions: (prev.admissions ?? []).map((a) =>
        a.id === id ? { ...a, ...patch } : a,
      ),
    }));
    showToast('Admission record updated');
  };

  const enrollAdmissionAsStudent = (id: string) => {
    const applicant = (state.admissions ?? []).find((a) => a.id === id);
    if (!applicant) return;
    if (applicant.status === 'Enrolled') {
      showToast(`${applicant.applicantName} is already enrolled`, 'info');
      return;
    }

    const prefix =
      applicant.department
        .replace(/[^A-Za-z]/g, '')
        .slice(0, 3)
        .toUpperCase() || 'STU';
    const rollNo = `${prefix}26-${Math.floor(101 + Math.random() * 890)}`;

    const newStudent: Student = {
      id: `stu-${Date.now()}`,
      rollNo,
      name: applicant.applicantName,
      email: applicant.email,
      phone: applicant.phone,
      department: applicant.department,
      semester: applicant.semester,
      batchYear: 2026,
      cgpa: 8.0,
      attendancePct: 100,
      status: 'Active',
      guardianName: applicant.guardianName || 'Guardian On File',
    };

    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      admissions: (prev.admissions ?? []).map((a) =>
        a.id === id ? { ...a, status: 'Enrolled' } : a,
      ),
    }));
    showToast(`Enrolled ${applicant.applicantName} as ${rollNo}`);
  };

  const deleteAdmission = (id: string) => {
    setState((prev) => ({
      ...prev,
      admissions: (prev.admissions ?? []).filter((a) => a.id !== id),
    }));
    showToast('Admission application removed', 'info');
  };

  const addDepartment = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const exists = state.departments.some(
      (d) => d.toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) {
      showToast(`${trimmed} department already exists`, 'info');
      return false;
    }
    setState((prev) => ({
      ...prev,
      departments: [...prev.departments, trimmed],
    }));
    showToast(`Added department: ${trimmed}`);
    return true;
  };

  const deleteDepartment = (name: string) => {
    setState((prev) => ({
      ...prev,
      departments: prev.departments.filter((d) => d !== name),
    }));
    showToast(`Removed department: ${name}`, 'info');
  };

  const resetDemoData = () => {
    setState(INITIAL_CAMPUS_STATE);
    showToast('Campus records restored to baseline', 'info');
  };

  return (
    <CampusContext.Provider
      value={{
        state,
        isDark,
        toggleTheme,
        toast,
        dismissToast,
        showToast,
        addStudent,
        updateStudent,
        deleteStudent,
        addFaculty,
        updateFaculty,
        deleteFaculty,
        setAttendanceStatus,
        bulkMarkAttendance,
        recordFeePayment,
        addFeeInvoice,
        addExamResult,
        updateExamMarks,
        addTimetableSlot,
        updateTimetableSlot,
        fillDepartmentTimetable,
        deleteTimetableSlot,
        addNotice,
        togglePinNotice,
        deleteNotice,
        addAdmission,
        updateAdmission,
        enrollAdmissionAsStudent,
        deleteAdmission,
        addDepartment,
        deleteDepartment,
        resetDemoData,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
}
