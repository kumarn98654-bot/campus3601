export type ModuleId =
  | 'dashboard'
  | 'admissions'
  | 'students'
  | 'faculty'
  | 'attendance'
  | 'fees'
  | 'exams'
  | 'timetable'
  | 'notices';

export type Department = string;

export const DEPARTMENTS: string[] = [
  'Computer Science',
  'BCA',
  'MCA',
  'BBA',
  'MBA',
  'Electrical Eng.',
  'Mechanical Eng.',
  'Civil Eng.',
  'Business Admin',
  'Biotechnology',
  'Hostel Management',
];

export type StudentStatus = 'Active' | 'Probation' | 'Graduated';

export interface Student {
  id: string;
  rollNo: string;
  name: string;
  email: string;
  phone: string;
  department: Department;
  semester: number;
  batchYear: number;
  cgpa: number;
  attendancePct: number;
  status: StudentStatus;
  guardianName: string;
}

export type FacultyStatus = 'Active' | 'On Leave' | 'Visiting';

export interface FacultyMember {
  id: string;
  empCode: string;
  name: string;
  email: string;
  department: Department;
  designation: string;
  specialization: string;
  coursesCount: number;
  weeklyHours: number;
  status: FacultyStatus;
  officeRoom: string;
  avatarUrl?: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  courseCode: string;
  courseName: string;
  department: Department;
  semester: number;
  studentId: string;
  studentName: string;
  rollNo: string;
  status: AttendanceStatus;
}

export type FeeCategory = 'Tuition' | 'Hostel & Dining' | 'Lab & Library' | 'Exam Fee';
export type FeeStatus = 'Paid' | 'Partial' | 'Overdue';

export interface FeeInvoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  department: Department;
  semester: number;
  category: FeeCategory;
  amountDue: number;
  amountPaid: number;
  dueDate: string;
  status: FeeStatus;
  lastPaymentDate?: string;
}

export type LetterGrade = 'A+' | 'A' | 'B+' | 'B' | 'C' | 'F';

export interface ExamResult {
  id: string;
  examTitle: string;
  semester: number;
  department: Department;
  courseCode: string;
  courseName: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  internalMarks: number; // max 30
  externalMarks: number; // max 70
  totalMarks: number;    // max 100
  grade: LetterGrade;
  status: 'Pass' | 'Fail';
  publishedDate: string;
}

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export const WEEKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export const TIME_SLOTS = [
  '09:00 - 10:00',
  '10:15 - 11:15',
  '11:30 - 12:30',
  '14:00 - 15:00',
  '15:15 - 16:15',
] as const;

export type TimeSlot = (typeof TIME_SLOTS)[number];

export interface TimetableSlot {
  id: string;
  day: Weekday;
  timeSlot: TimeSlot;
  department: Department;
  semester: number;
  courseCode: string;
  courseName: string;
  facultyName: string;
  room: string;
  sessionType: 'Lecture' | 'Lab' | 'Seminar';
}

export type NoticeCategory = 'Academic' | 'Examination' | 'Finance' | 'Campus Event';
export type NoticeAudience = 'All Campus' | 'Students' | 'Faculty';

export interface Notice {
  id: string;
  title: string;
  category: NoticeCategory;
  audience: NoticeAudience;
  author: string;
  publishedAt: string;
  pinned: boolean;
  content: string;
}

export type AdmissionStatus = 'Pending Review' | 'Docs Verified' | 'Enrolled' | 'Waitlisted';

export interface AdmissionDocumentSpec {
  id: string;
  label: string;
  requirement: string;
  mandatory: boolean;
}

export const REQUIRED_ADMISSION_DOCUMENTS: AdmissionDocumentSpec[] = [
  {
    id: 'doc-marksheets',
    label: '10th & 12th Grade Marksheets / Transcripts',
    requirement: 'Original + 2 self-attested photocopies',
    mandatory: true,
  },
  {
    id: 'doc-tc',
    label: 'Transfer Certificate (TC) & Migration Certificate',
    requirement: 'Original issued by previous institution',
    mandatory: true,
  },
  {
    id: 'doc-gov-id',
    label: 'Government Photo ID Proof',
    requirement: 'Aadhar Card / Passport / National ID copy',
    mandatory: true,
  },
  {
    id: 'doc-photos',
    label: 'Recent Passport-Size Photographs',
    requirement: '4 color hard copies + digital upload',
    mandatory: true,
  },
  {
    id: 'doc-character',
    label: 'Character & Conduct Certificate',
    requirement: 'Signed by Head of previous school/college',
    mandatory: true,
  },
  {
    id: 'doc-entrance',
    label: 'Entrance Exam / Allotment Score Card',
    requirement: 'Required for merit & scholarship quota',
    mandatory: false,
  },
  {
    id: 'doc-medical',
    label: 'Medical Fitness & Blood Group Certificate',
    requirement: 'Certified by registered medical practitioner',
    mandatory: true,
  },
  {
    id: 'doc-fee',
    label: 'Admission Fee / Registration Receipt',
    requirement: 'Online payment slip or demand draft copy',
    mandatory: false,
  },
];

export const COLLEGE_CONTACT_INFO = {
  institutionName: 'CAMPUS360 Institute of Technology & Management',
  admissionsGmail: 'campus360.admissions@gmail.com',
  supportGmail: 'campus360.registrar@gmail.com',
  phoneAdmissions: '+1 (555) 890-2400',
  phoneHelpdesk: '+1 (555) 890-2411',
  address: '740 University Boulevard, Knowledge Park, Sector IV, San Jose, CA 94043',
  officeHours: 'Mon – Sat · 09:00 AM – 05:30 PM',
};

export interface AdmissionApplication {
  id: string;
  applicationNo: string;
  applicantName: string;
  email: string;
  phone: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  department: Department;
  semester: number;
  hostelRequired: boolean;
  guardianName: string;
  guardianPhone: string;
  address: string;
  previousSchool: string;
  previousScore: string;
  submittedDocs: string[];
  attachedFiles: string[];
  photoUrl?: string;
  status: AdmissionStatus;
  appliedAt: string;
}

export interface CampusState {
  departments: string[];
  students: Student[];
  faculty: FacultyMember[];
  attendance: AttendanceRecord[];
  fees: FeeInvoice[];
  examResults: ExamResult[];
  timetable: TimetableSlot[];
  notices: Notice[];
  admissions: AdmissionApplication[];
}
