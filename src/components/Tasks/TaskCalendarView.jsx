import { useState, useMemo } from 'react';
import { getPriorityClass } from '../../utils/taskUtils';
import { ensureDate } from '../../utils/dateUtils';

export default function TaskCalendarView({ tasks }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const startDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  
  const tasksByDate = useMemo(() => {
    return tasks.reduce((acc, task) => {
      const dueDate = ensureDate(task.dueDate);
      const dateKey = dueDate.toDateString();
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(task);
      return acc;
    }, {});
  }, [tasks]);

  const changeMonth = (offset) => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
  };
  
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="bg-white shadow-sm border border-gray-200 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => changeMonth(-1)} className="p-2 rounded-md hover:bg-gray-100">&lt;</button>
        <h3 className="text-xl font-semibold">
          {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h3>
        <button onClick={() => changeMonth(1)} className="p-2 rounded-md hover:bg-gray-100">&gt;</button>
      </div>
      <div className="grid grid-cols-7 gap-px text-center text-sm font-semibold text-gray-600 border-t border-l border-gray-200">
        {days.map(day => (
          <div key={day} className="py-2 bg-gray-50 border-r border-b border-gray-200">{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px border-l border-gray-200">
        {Array.from({ length: startDay }).map((_, i) => (
          <div key={`empty-${i}`} className="h-28 bg-gray-50 border-r border-b border-gray-200"></div>
        ))}
        {Array.from({ length: daysInMonth }).map((_, day) => {
          const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day + 1);
          const dateKey = date.toDateString();
          const dayTasks = tasksByDate[dateKey] || [];
          const isToday = date.toDateString() === new Date().toDateString();

          return (
            <div key={day} className="h-28 p-1.5 border-r border-b border-gray-200 overflow-auto relative">
              <span className={`text-xs font-medium ${isToday ? 'bg-indigo-600 text-white rounded-full w-5 h-5 flex items-center justify-center' : 'text-gray-700'}`}>
                {day + 1}
              </span>
              <div className="mt-1 space-y-1">
                {dayTasks.map(task => {
                  const priorityClass = getPriorityClass(task.priority);
                  return (
                    <div 
                      key={task.id} 
                      className={`text-xs p-1 rounded ${priorityClass.bg} ${priorityClass.text} truncate ${task.isComplete ? 'line-through opacity-70' : ''}`}
                      title={task.title}
                    >
                      {task.title}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

