import { useState } from 'react';
import Sidebar from './Sidebar';
import DashboardPage from '../../pages/DashboardPage';
import AddDeadlinePage from '../../pages/AddDeadlinePage';
import AnalyticsPage from '../../pages/AnalyticsPage';

export default function DashboardLayout() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  return (
    <div className="flex h-full min-h-screen bg-gray-100">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 p-6 sm:p-8 lg:p-10 overflow-auto">
        {currentPage === 'dashboard' && <DashboardPage />}
        {currentPage === 'add' && <AddDeadlinePage onTaskAdded={() => setCurrentPage('dashboard')} />}
        {currentPage === 'analytics' && <AnalyticsPage />}
      </main>
    </div>
  );
}

