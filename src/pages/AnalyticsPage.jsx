import { useState, useEffect, useMemo } from 'react';
import { useFirebase } from '../context/FirebaseContext';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { ensureDate } from '../utils/dateUtils';
import { TaskSkeleton, SkeletonLoader } from '../components/UI/Loaders';
import Alert from '../components/UI/Alert';
import EmptyState from '../components/UI/EmptyState';
import StatCard from '../components/Analytics/StatCard';
import BarChartCard from '../components/Analytics/BarChartCard';
import DropdownFilter from '../components/Dashboard/DropdownFilter';

export default function AnalyticsPage() {
  const { db, userId, appId } = useFirebase();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterCourse, setFilterCourse] = useState('all');
  const [filterTimePeriod, setFilterTimePeriod] = useState('all');

  useEffect(() => {
    if (!db || !userId || !appId) return;

    setIsLoading(true);
    const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
    const q = query(collection(db, collectionPath));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        dueDate: doc.data().dueDate?.toDate ? doc.data().dueDate.toDate() : null,
        completedAt: doc.data().completedAt?.toDate ? doc.data().completedAt.toDate() : null,
      })).filter(t => t.dueDate);
      
      setTasks(tasksData);
      setIsLoading(false);
    }, (err) => {
      console.error("Error fetching tasks for analytics:", err);
      setError("Failed to load analytics data.");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [db, userId, appId]);

  const courses = useMemo(() => {
    return [...new Set(tasks.map(t => t.course).filter(Boolean))];
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    let filtered = tasks;

    // Filter by course
    if (filterCourse !== 'all') {
      filtered = filtered.filter(t => t.course === filterCourse);
    }

    // Filter by time period
    if (filterTimePeriod !== 'all') {
      const now = new Date();
      const cutoffDate = new Date();
      
      if (filterTimePeriod === 'week') {
        cutoffDate.setDate(now.getDate() - 7);
      } else if (filterTimePeriod === 'month') {
        cutoffDate.setMonth(now.getMonth() - 1);
      } else if (filterTimePeriod === 'semester') {
        cutoffDate.setMonth(now.getMonth() - 4);
      }
      
      filtered = filtered.filter(t => {
        const taskDate = t.dueDate ? ensureDate(t.dueDate) : null;
        return taskDate && taskDate >= cutoffDate;
      });
    }

    return filtered;
  }, [tasks, filterCourse, filterTimePeriod]);

  const analytics = useMemo(() => {
    const totalTasks = filteredTasks.length;
    const completedTasks = filteredTasks.filter(t => t.isComplete);
    const pendingTasks = totalTasks - completedTasks.length;
    
    const onTimeTasks = completedTasks.filter(t => {
      if (!t.completedAt || !t.dueDate) return false;
      const completed = ensureDate(t.completedAt);
      const due = ensureDate(t.dueDate);
      return completed <= due;
    });
    
    const onTimeCompletionRate = completedTasks.length > 0 
      ? (onTimeTasks.length / completedTasks.length) * 100 
      : 0;
      
    const taskByCourse = filteredTasks.reduce((acc, task) => {
      const course = task.course || 'Uncategorized';
      acc[course] = (acc[course] || 0) + 1;
      return acc;
    }, {});
    
    const taskByPriority = filteredTasks.reduce((acc, task) => {
      const priority = task.priority || 'Medium';
      acc[priority] = (acc[priority] || 0) + 1;
      return acc;
    }, {});

    // Tasks completed vs overdue per week/month
    const weeklyStats = {};
    const monthlyStats = {};
    
    filteredTasks.forEach(task => {
      const dueDate = task.dueDate ? ensureDate(task.dueDate) : null;
      if (!dueDate) return;
      
      const weekKey = `${dueDate.getFullYear()}-W${Math.ceil(dueDate.getDate() / 7)}`;
      const monthKey = `${dueDate.getFullYear()}-${dueDate.getMonth() + 1}`;
      
      if (!weeklyStats[weekKey]) {
        weeklyStats[weekKey] = { completed: 0, overdue: 0 };
      }
      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = { completed: 0, overdue: 0 };
      }
      
      if (task.isComplete) {
        weeklyStats[weekKey].completed++;
        monthlyStats[monthKey].completed++;
      } else if (dueDate < new Date()) {
        weeklyStats[weekKey].overdue++;
        monthlyStats[monthKey].overdue++;
      }
    });

    // Recently completed tasks
    const recentlyCompleted = completedTasks
      .filter(t => t.completedAt)
      .sort((a, b) => {
        const dateA = ensureDate(a.completedAt);
        const dateB = ensureDate(b.completedAt);
        return dateB - dateA;
      })
      .slice(0, 5);

    return {
      totalTasks,
      completedCount: completedTasks.length,
      pendingCount: pendingTasks,
      onTimeCompletionRate,
      taskByCourse: Object.entries(taskByCourse).sort((a,b) => b[1] - a[1]),
      taskByPriority: Object.entries(taskByPriority),
      weeklyStats,
      monthlyStats,
      recentlyCompleted
    };
  }, [filteredTasks]);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Analytics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SkeletonLoader className="h-28 w-full" />
          <SkeletonLoader className="h-28 w-full" />
          <SkeletonLoader className="h-28 w-full" />
        </div>
        <SkeletonLoader className="h-64 w-full mt-6" />
      </div>
    );
  }
  
  if (error) {
    return <Alert type="error" message={error} />;
  }
  
  if (tasks.length === 0) {
    return (
      <div className="max-w-5xl mx-auto animate-fadeIn">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Analytics Dashboard</h2>
        <EmptyState 
          title="No data to analyze" 
          message="Start completing tasks to see your productivity analytics here!" 
        />
      </div>
    );
  }

  // Prepare weekly/monthly chart data
  const weeklyChartData = Object.entries(analytics.weeklyStats)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-8) // Last 8 weeks
    .map(([week, stats]) => [
      week,
      stats.completed,
      stats.overdue
    ]);

  const monthlyChartData = Object.entries(analytics.monthlyStats)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6) // Last 6 months
    .map(([month, stats]) => [
      month,
      stats.completed,
      stats.overdue
    ]);

  return (
    <div className="max-w-5xl mx-auto animate-fadeIn">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Analytics Dashboard</h2>
      
      {/* Filters */}
      <div className="mb-6 p-4 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-wrap gap-4">
        <DropdownFilter
          label="Course"
          value={filterCourse}
          onChange={(e) => setFilterCourse(e.target.value)}
          options={['all', ...courses]}
          optionLabelMap={{ 'all': 'All Courses' }}
        />
        <DropdownFilter
          label="Time Period"
          value={filterTimePeriod}
          onChange={(e) => setFilterTimePeriod(e.target.value)}
          options={['all', 'week', 'month', 'semester']}
          optionLabelMap={{ 
            'all': 'All Time', 
            'week': 'This Week',
            'month': 'This Month',
            'semester': 'This Semester'
          }}
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Deadlines" value={analytics.totalTasks} />
        <StatCard title="Completed" value={analytics.completedCount} />
        <StatCard 
          title="On-Time Completion Rate" 
          value={`${analytics.onTimeCompletionRate.toFixed(0)}%`} 
          subtitle={`${analytics.onTimeCompletionRate.toFixed(0)}% of completed tasks`}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <BarChartCard 
          title="Tasks by Course"
          data={analytics.taskByCourse}
        />
        <BarChartCard 
          title="Tasks by Priority"
          data={analytics.taskByPriority}
          colorMap={{
            'High': 'bg-red-500',
            'Medium': 'bg-yellow-500',
            'Low': 'bg-green-500',
          }}
        />
      </div>

      {/* Weekly/Monthly Stats */}
      {(weeklyChartData.length > 0 || monthlyChartData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {weeklyChartData.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Tasks Completed vs Overdue (Weekly)</h3>
              <div className="space-y-2">
                {weeklyChartData.map(([week, completed, overdue], index) => (
                  <div key={index}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">{week}</span>
                      <span className="text-gray-600">C: {completed} | O: {overdue}</span>
                    </div>
                    <div className="flex space-x-1">
                      <div 
                        className="bg-green-500 h-4 rounded"
                        style={{ width: `${(completed / Math.max(completed + overdue, 1)) * 100}%` }}
                        title={`Completed: ${completed}`}
                      ></div>
                      <div 
                        className="bg-red-500 h-4 rounded"
                        style={{ width: `${(overdue / Math.max(completed + overdue, 1)) * 100}%` }}
                        title={`Overdue: ${overdue}`}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {monthlyChartData.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Tasks Completed vs Overdue (Monthly)</h3>
              <div className="space-y-2">
                {monthlyChartData.map(([month, completed, overdue], index) => (
                  <div key={index}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">{month}</span>
                      <span className="text-gray-600">C: {completed} | O: {overdue}</span>
                    </div>
                    <div className="flex space-x-1">
                      <div 
                        className="bg-green-500 h-4 rounded"
                        style={{ width: `${(completed / Math.max(completed + overdue, 1)) * 100}%` }}
                        title={`Completed: ${completed}`}
                      ></div>
                      <div 
                        className="bg-red-500 h-4 rounded"
                        style={{ width: `${(overdue / Math.max(completed + overdue, 1)) * 100}%` }}
                        title={`Overdue: ${overdue}`}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recently Completed Tasks */}
      {analytics.recentlyCompleted.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recently Completed Tasks</h3>
          <ul className="space-y-2">
            {analytics.recentlyCompleted.map((task, index) => (
              <li key={index} className="flex justify-between items-center text-sm">
                <span className="text-gray-700">{task.title}</span>
                <span className="text-gray-500">
                  {task.completedAt ? ensureDate(task.completedAt).toLocaleDateString() : 'N/A'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
