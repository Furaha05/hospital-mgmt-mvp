import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Dashboard } from '../dashboard/Dashboard';
import { PatientList } from '../patients/PatientList';
import { DoctorList } from '../doctors/DoctorList';
import { AppointmentList } from '../appointments/AppointmentList';
import { MedicalRecordList } from '../medical-records/MedicalRecordList';
import { BillingList } from '../billing/BillingList';

export function MainLayout() {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'patients':
        return <PatientList />;
      case 'doctors':
        return <DoctorList />;
      case 'appointments':
        return <AppointmentList />;
      case 'medical-records':
        return <MedicalRecordList />;
      case 'billing':
        return <BillingList />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">{renderView()}</div>
      </main>
    </div>
  );
}
