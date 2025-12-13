import { LayoutDashboard, Plus, BarChart2, LogOut } from 'lucide-react';
import { useFirebase } from '../../context/FirebaseContext';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ currentPage, setCurrentPage }) {
  const { userId, logout } = useFirebase();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { id: 'add', icon: <Plus size={20} />, label: 'Add Deadline' },
    { id: 'analytics', icon: <BarChart2 size={20} />, label: 'Analytics' },
  ];

  return (
    <nav className="w-64 flex-shrink-0 bg-white border-r border-gray-200 p-4 flex flex-col h-screen">
      <div className="flex items-center space-x-2 mb-6">
        <LayoutDashboard className="text-indigo-600" size={28} />
        <h1 className="text-2xl font-bold text-indigo-600">DeadlineDash</h1>
      </div>
      
      <ul className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            isActive={currentPage === item.id}
            onClick={() => setCurrentPage(item.id)}
          />
        ))}
      </ul>

      <div className="mt-auto pt-4 border-t border-gray-200">
       
        <button
          onClick={handleLogout}
          className="flex items-center w-full space-x-3 px-3 py-2.5 rounded-lg font-medium text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}

function NavItem({ icon, label, isActive, onClick }) {
  return (
    <li>
      <button
        onClick={onClick}
        className={`flex items-center w-full space-x-3 px-3 py-2.5 rounded-lg font-medium text-sm transition-colors ${
          isActive
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
      >
        {icon}
        <span>{label}</span>
      </button>
    </li>
  );
}

