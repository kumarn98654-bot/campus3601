import {
  FacultyMember,
  TIME_SLOTS,
  TimetableSlot,
  WEEKDAYS,
} from '../types/campus';

interface CourseBlueprint {
  courseCode: string;
  courseName: string;
  facultyName: string;
  room: string;
  sessionType: 'Lecture' | 'Lab' | 'Seminar';
  semester: number;
}

const DEPARTMENT_CURRICULUM: Record<string, CourseBlueprint[]> = {
  'Computer Science': [
    {
      courseCode: 'CS-501',
      courseName: 'Distributed Systems',
      facultyName: 'Dr. Kavita Menon',
      room: 'LH-301',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'CS-504',
      courseName: 'Machine Learning Foundations',
      facultyName: 'Dr. Julian Vance',
      room: 'LH-304',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'CS-509',
      courseName: 'Compiler Construction Lab',
      facultyName: 'Dr. Kavita Menon',
      room: 'Lab-A2',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'CS-512',
      courseName: 'Cloud Architecture Seminar',
      facultyName: 'Dr. Julian Vance',
      room: 'Sem-102',
      sessionType: 'Seminar',
      semester: 5,
    },
    {
      courseCode: 'CS-515',
      courseName: 'Operating Systems Design',
      facultyName: 'Dr. Kavita Menon',
      room: 'Lab-A4',
      sessionType: 'Lab',
      semester: 5,
    },
  ],
  BCA: [
    {
      courseCode: 'BCA-301',
      courseName: 'Full-Stack Web Engineering',
      facultyName: 'Prof. Siddharth Joshi',
      room: 'IT-201',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'BCA-304',
      courseName: 'Relational Database Systems',
      facultyName: 'Prof. Siddharth Joshi',
      room: 'IT-Lab-1',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'BCA-307',
      courseName: 'Data Structures & Algorithms',
      facultyName: 'Dr. Julian Vance',
      room: 'IT-204',
      sessionType: 'Lecture',
      semester: 3,
    },
    {
      courseCode: 'BCA-310',
      courseName: 'Java Enterprise Studio',
      facultyName: 'Prof. Siddharth Joshi',
      room: 'IT-Lab-2',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'BCA-314',
      courseName: 'Software Craft & Agile Seminar',
      facultyName: 'Prof. Siddharth Joshi',
      room: 'Sem-201',
      sessionType: 'Seminar',
      semester: 5,
    },
  ],
  MCA: [
    {
      courseCode: 'MCA-601',
      courseName: 'Cloud Native & DevOps',
      facultyName: 'Dr. Neha Kapoor',
      room: 'IT-309',
      sessionType: 'Lecture',
      semester: 3,
    },
    {
      courseCode: 'MCA-603',
      courseName: 'Distributed Microservices Lab',
      facultyName: 'Dr. Neha Kapoor',
      room: 'Cloud-Lab-1',
      sessionType: 'Lab',
      semester: 3,
    },
    {
      courseCode: 'MCA-606',
      courseName: 'Applied Deep Learning',
      facultyName: 'Dr. Julian Vance',
      room: 'IT-312',
      sessionType: 'Lecture',
      semester: 3,
    },
    {
      courseCode: 'MCA-609',
      courseName: 'Cybersecurity & Zero Trust',
      facultyName: 'Dr. Neha Kapoor',
      room: 'Sec-Lab-2',
      sessionType: 'Lab',
      semester: 3,
    },
    {
      courseCode: 'MCA-612',
      courseName: 'System Design Colloquium',
      facultyName: 'Dr. Kavita Menon',
      room: 'Sem-305',
      sessionType: 'Seminar',
      semester: 3,
    },
  ],
  BBA: [
    {
      courseCode: 'BBA-401',
      courseName: 'Brand Strategy & Positioning',
      facultyName: 'Prof. Oliver Grant',
      room: 'Mgmt-210',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'BBA-403',
      courseName: 'Marketing Analytics Workshop',
      facultyName: 'Prof. Oliver Grant',
      room: 'Case-204',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'BBA-405',
      courseName: 'Financial Accounting',
      facultyName: 'Prof. Arthur Pendelton',
      room: 'Mgmt-212',
      sessionType: 'Lecture',
      semester: 3,
    },
    {
      courseCode: 'BBA-408',
      courseName: 'Organizational Behavior',
      facultyName: 'Prof. Oliver Grant',
      room: 'Mgmt-215',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'BBA-411',
      courseName: 'Entrepreneurship Pitch Seminar',
      facultyName: 'Dr. Rekha Sundaram',
      room: 'Aud-S1',
      sessionType: 'Seminar',
      semester: 5,
    },
  ],
  MBA: [
    {
      courseCode: 'MBA-701',
      courseName: 'Corporate Strategy & M&A',
      facultyName: 'Dr. Rekha Sundaram',
      room: 'Mgmt-501',
      sessionType: 'Lecture',
      semester: 3,
    },
    {
      courseCode: 'MBA-704',
      courseName: 'Venture Capital & Valuation',
      facultyName: 'Dr. Rekha Sundaram',
      room: 'Fin-Lab-1',
      sessionType: 'Lab',
      semester: 3,
    },
    {
      courseCode: 'MBA-707',
      courseName: 'Global Supply Chain Systems',
      facultyName: 'Prof. Arthur Pendelton',
      room: 'Mgmt-504',
      sessionType: 'Lecture',
      semester: 3,
    },
    {
      courseCode: 'MBA-710',
      courseName: 'Executive Boardroom Simulation',
      facultyName: 'Dr. Rekha Sundaram',
      room: 'Board-508',
      sessionType: 'Seminar',
      semester: 3,
    },
    {
      courseCode: 'MBA-712',
      courseName: 'Quantitative Decision Modeling',
      facultyName: 'Prof. Oliver Grant',
      room: 'Mgmt-506',
      sessionType: 'Lecture',
      semester: 3,
    },
  ],
  'Electrical Eng.': [
    {
      courseCode: 'EE-504',
      courseName: 'Power Systems Analysis',
      facultyName: 'Prof. Henrik Solberg',
      room: 'EE-201',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'EE-508',
      courseName: 'Control Systems Lab',
      facultyName: 'Prof. Henrik Solberg',
      room: 'Lab-B1',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'EE-511',
      courseName: 'VLSI Circuit Design',
      facultyName: 'Prof. Henrik Solberg',
      room: 'EE-205',
      sessionType: 'Lecture',
      semester: 7,
    },
    {
      courseCode: 'EE-514',
      courseName: 'Smart Grids & Microinverters',
      facultyName: 'Prof. Henrik Solberg',
      room: 'Grid-Lab-2',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'EE-518',
      courseName: 'Embedded Signal Seminar',
      facultyName: 'Dr. Kavita Menon',
      room: 'Sem-B3',
      sessionType: 'Seminar',
      semester: 5,
    },
  ],
  'Mechanical Eng.': [
    {
      courseCode: 'ME-501',
      courseName: 'Thermodynamics & Heat Transfer',
      facultyName: 'Dr. Mei-Ling Zhou',
      room: 'Mech-101',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'ME-503',
      courseName: 'Fluid Mechanics Lab',
      facultyName: 'Dr. Mei-Ling Zhou',
      room: 'Hydro-Lab',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'ME-506',
      courseName: 'Robotics & Mechatronics',
      facultyName: 'Dr. Mei-Ling Zhou',
      room: 'Mech-108',
      sessionType: 'Lecture',
      semester: 7,
    },
    {
      courseCode: 'ME-509',
      courseName: 'CAD/CAM Precision Workshop',
      facultyName: 'Prof. Tariq Al-Hassan',
      room: 'CAD-Lab-3',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'ME-512',
      courseName: 'Aerodynamics Design Seminar',
      facultyName: 'Dr. Mei-Ling Zhou',
      room: 'Sem-M2',
      sessionType: 'Seminar',
      semester: 5,
    },
  ],
  'Civil Eng.': [
    {
      courseCode: 'CE-501',
      courseName: 'Structural Mechanics',
      facultyName: 'Prof. Tariq Al-Hassan',
      room: 'Civil-112',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'CE-504',
      courseName: 'Materials & Concrete Testing Lab',
      facultyName: 'Prof. Tariq Al-Hassan',
      room: 'Mat-Lab-1',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'CE-507',
      courseName: 'Geotechnical Engineering',
      facultyName: 'Prof. Tariq Al-Hassan',
      room: 'Civil-116',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'CE-510',
      courseName: 'Surveying & GIS Mapping',
      facultyName: 'Prof. Tariq Al-Hassan',
      room: 'Geo-Lab-2',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'CE-513',
      courseName: 'Sustainable Urban Mobility Seminar',
      facultyName: 'Dr. Mei-Ling Zhou',
      room: 'Sem-C1',
      sessionType: 'Seminar',
      semester: 5,
    },
  ],
  'Business Admin': [
    {
      courseCode: 'BA-302',
      courseName: 'Managerial Economics',
      facultyName: 'Prof. Arthur Pendelton',
      room: 'Mgmt-105',
      sessionType: 'Lecture',
      semester: 3,
    },
    {
      courseCode: 'BA-505',
      courseName: 'Corporate Finance & Risk',
      facultyName: 'Prof. Arthur Pendelton',
      room: 'Mgmt-402',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'BA-508',
      courseName: 'Operations Modeling Lab',
      facultyName: 'Prof. Arthur Pendelton',
      room: 'Quant-Lab',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'BA-511',
      courseName: 'Business Law & Governance',
      facultyName: 'Prof. Oliver Grant',
      room: 'Mgmt-108',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'BA-514',
      courseName: 'Executive Case Colloquium',
      facultyName: 'Dr. Rekha Sundaram',
      room: 'Sem-401',
      sessionType: 'Seminar',
      semester: 5,
    },
  ],
  Biotechnology: [
    {
      courseCode: 'BT-501',
      courseName: 'Molecular Genetics',
      facultyName: 'Dr. Miriam Al-Mansoor',
      room: 'BioSci-108',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'BT-502',
      courseName: 'Genetic Engineering Lab',
      facultyName: 'Dr. Miriam Al-Mansoor',
      room: 'BioLab-03',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'BT-505',
      courseName: 'Bioinformatics & Genomics',
      facultyName: 'Dr. Miriam Al-Mansoor',
      room: 'CompBio-1',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'BT-508',
      courseName: 'Bioprocess Reactor Design',
      facultyName: 'Dr. Miriam Al-Mansoor',
      room: 'BioSci-112',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'BT-511',
      courseName: 'Clinical Research Ethics Seminar',
      facultyName: 'Dr. Miriam Al-Mansoor',
      room: 'BioSem-2',
      sessionType: 'Seminar',
      semester: 5,
    },
  ],
  'Hostel Management': [
    {
      courseCode: 'HM-301',
      courseName: 'Residential Operations & Logistics',
      facultyName: 'Ms. Sunita Nair',
      room: 'Hostel-101',
      sessionType: 'Lecture',
      semester: 3,
    },
    {
      courseCode: 'HM-304',
      courseName: 'Culinary & Nutrition Lab',
      facultyName: 'Ms. Sunita Nair',
      room: 'Dining-Lab',
      sessionType: 'Lab',
      semester: 3,
    },
    {
      courseCode: 'HM-307',
      courseName: 'Campus Safety & Student Welfare',
      facultyName: 'Ms. Sunita Nair',
      room: 'Hostel-104',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: 'HM-310',
      courseName: 'Smart Facility Maintenance Lab',
      facultyName: 'Ms. Sunita Nair',
      room: 'Fac-Lab-1',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: 'HM-314',
      courseName: 'Hospitality Governance Seminar',
      facultyName: 'Prof. Arthur Pendelton',
      room: 'Hostel-Sem',
      sessionType: 'Seminar',
      semester: 5,
    },
  ],
};

function buildFallbackCourses(department: string, facultyList: FacultyMember[]): CourseBlueprint[] {
  const deptFaculty =
    facultyList.find((f) => f.department === department)?.name ??
    facultyList[0]?.name ??
    'Dr. Kavita Menon';
  const codePrefix =
    department
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'DEP';

  return [
    {
      courseCode: `${codePrefix}-301`,
      courseName: `${department} Core Foundations`,
      facultyName: deptFaculty,
      room: 'LH-201',
      sessionType: 'Lecture',
      semester: 3,
    },
    {
      courseCode: `${codePrefix}-304`,
      courseName: `${department} Applied Studio`,
      facultyName: deptFaculty,
      room: 'Lab-202',
      sessionType: 'Lab',
      semester: 3,
    },
    {
      courseCode: `${codePrefix}-402`,
      courseName: `Advanced ${department} Systems`,
      facultyName: deptFaculty,
      room: 'LH-205',
      sessionType: 'Lecture',
      semester: 5,
    },
    {
      courseCode: `${codePrefix}-406`,
      courseName: `${department} Practicum Lab`,
      facultyName: deptFaculty,
      room: 'Lab-208',
      sessionType: 'Lab',
      semester: 5,
    },
    {
      courseCode: `${codePrefix}-410`,
      courseName: `${department} Research Seminar`,
      facultyName: deptFaculty,
      room: 'Sem-104',
      sessionType: 'Seminar',
      semester: 5,
    },
  ];
}

export function buildDepartmentWeeklySlots(
  department: string,
  facultyList: FacultyMember[] = [],
): TimetableSlot[] {
  const courses =
    DEPARTMENT_CURRICULUM[department] ?? buildFallbackCourses(department, facultyList);
  const deptSlug = department
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const slots: TimetableSlot[] = [];
  WEEKDAYS.forEach((day, dIdx) => {
    TIME_SLOTS.forEach((timeSlot, tIdx) => {
      const course = courses[(dIdx * 2 + tIdx) % courses.length];
      slots.push({
        id: `tt-${deptSlug}-${day.toLowerCase()}-${tIdx + 1}`,
        day,
        timeSlot,
        department,
        semester: course.semester,
        courseCode: course.courseCode,
        courseName: course.courseName,
        facultyName: course.facultyName,
        room: course.room,
        sessionType: course.sessionType,
      });
    });
  });

  return slots;
}

export function buildAllDepartmentTimetables(departments: string[]): TimetableSlot[] {
  return departments.flatMap((dept) => buildDepartmentWeeklySlots(dept));
}
