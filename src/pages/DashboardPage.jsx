import { useState, useEffect, useMemo } from 'react';
import { useFirebase } from '../context/FirebaseContext';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { List, Calendar } from 'lucide-react';
import { ensureDate } from '../utils/dateUtils';
import { sortTasksByDueDate } from '../utils/taskUtils';
import TaskListView from '../components/Tasks/TaskListView';
import TaskCalendarView from '../components/Tasks/TaskCalendarView';
import DropdownFilter from '../components/Dashboard/DropdownFilter';
import { TaskSkeleton } from '../components/UI/Loaders';
import Alert from '../components/UI/Alert';
import EmptyState from '../components/UI/EmptyState';

export default function DashboardPage() {
  const { db, userId, appId } = useFirebase();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  
  const [filterCourse, setFilterCourse] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    if (!db || !userId || !appId) return;

    setIsLoading(true);
    const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
    const q = query(collection(db, collectionPath));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => {
        const taskData = {
          id: doc.id,
          ...doc.data(),
          dueDate: ensureDate(doc.data().dueDate),
        };
        
        // Normalize schedule dates if schedule exists
        if (taskData.schedule && Array.isArray(taskData.schedule)) {
          taskData.schedule = taskData.schedule.map(day => ({
            date: ensureDate(day.date),
            tasks: day.tasks.map(task => ({
              ...task,
              scheduledDate: task.scheduledDate ? ensureDate(task.scheduledDate) : null
            }))
          }));
        }
        
        return taskData;
      });
      
      const sortedTasks = sortTasksByDueDate(tasksData);
      setTasks(sortedTasks);
      
      const uniqueCourses = [...new Set(tasksData.map(t => t.course))].filter(Boolean);
      setCourses(uniqueCourses);
      setIsLoading(false);
    }, (err) => {
      console.error("Error fetching tasks:", err);
      setError("Failed to load deadlines. Check Firestore security rules.");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [db, userId, appId]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesCourse = filterCourse === 'all' || task.course === filterCourse;
      const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
      
      let matchesStatus = true;
      if (filterStatus === 'pending') matchesStatus = !task.isComplete;
      if (filterStatus === 'completed') matchesStatus = task.isComplete;
      
      return matchesCourse && matchesPriority && matchesStatus;
    });
  }, [tasks, filterCourse, filterPriority, filterStatus]);

  return (
    <div className="max-w-7xl mx-auto animate-fadeIn">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h2>
      
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-wrap gap-4">
          <DropdownFilter
            label="Course"
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
            options={['all', ...courses]}
            optionLabelMap={{ 'all': 'All Courses' }}
          />
          <DropdownFilter
            label="Priority"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            options={['all', 'High', 'Medium', 'Low']}
            optionLabelMap={{ 'all': 'All Priorities' }}
          />
          <DropdownFilter
            label="Status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            options={['all', 'pending', 'completed']}
            optionLabelMap={{ 'all': 'All Statuses', 'pending': 'Pending', 'completed': 'Completed' }}
          />
        </div>
        
        <div className="flex-shrink-0">
          <span className="relative z-0 inline-flex shadow-sm rounded-md">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`relative inline-flex items-center px-4 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                viewMode === 'list' ? 'text-indigo-600 bg-indigo-50 z-10' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <List size={20} className="mr-2" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`-ml-px relative inline-flex items-center px-4 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                viewMode === 'calendar' ? 'text-indigo-600 bg-indigo-50 z-10' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <Calendar size={20} className="mr-2" />
              Calendar
            </button>
          </span>
        </div>
      </div>
      
      {isLoading ? (
        <TaskSkeleton count={3} />
      ) : error ? (
        <Alert type="error" message={error} />
      ) : tasks.length === 0 ? (
        <EmptyState 
          title="No deadlines yet"
          message="Get started by adding a new deadline."
        />
      ) : (
        <div>
          {viewMode === 'list' && <TaskListView tasks={filteredTasks} />}
          {viewMode === 'calendar' && <TaskCalendarView tasks={filteredTasks} />}
        </div>
      )}
    </div>
  );
}

