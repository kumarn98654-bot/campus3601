import { useState } from 'react';
import { LayoutShell } from './components/LayoutShell';
import { CampusProvider } from './context/CampusContext';
import { AdmissionsView } from './modules/AdmissionsView';
import { AttendanceView } from './modules/AttendanceView';
import { DashboardView } from './modules/DashboardView';
import { ExamsView } from './modules/ExamsView';
import { FacultyView } from './modules/FacultyView';
import { FeesView } from './modules/FeesView';
import { NoticesView } from './modules/NoticesView';
import { StudentsView } from './modules/StudentsView';
import { TimetableView } from './modules/TimetableView';
import { ModuleId } from './types/campus';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardView onNavigate={setActiveModule} />;
      case 'admissions':
        return <AdmissionsView />;
      case 'students':
        return <StudentsView />;
      case 'faculty':
        return <FacultyView />;
      case 'attendance':
        return <AttendanceView />;
      case 'fees':
        return <FeesView />;
      case 'exams':
        return <ExamsView />;
      case 'timetable':
        return <TimetableView />;
      case 'notices':
        return <NoticesView />;
      default:
        return <DashboardView onNavigate={setActiveModule} />;
    }
  };

  return (
    <CampusProvider>
      <LayoutShell activeModule={activeModule} onSelectModule={setActiveModule}>
        {renderModule()}
      </LayoutShell>
    </CampusProvider>
  );
}
