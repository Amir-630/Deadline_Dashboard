import { useState } from 'react';
import { useFirebase } from '../../context/FirebaseContext';
import { doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Sparkles, Download, Trash2, ChevronDown, Calendar } from 'lucide-react';
import { formatICalDate, isOverdue, ensureDate } from '../../utils/dateUtils';
import { getPriorityClass } from '../../utils/taskUtils';
import AIGeneratorModal from './AIGeneratorModal';
import ActionButton from './ActionButton';

export default function TaskItem({ task }) {
  const { db, userId, appId } = useFirebase();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const collectionPath = (appId && userId) ? `artifacts/${appId}/users/${userId}/tasks` : null;
  const dueDate = ensureDate(task.dueDate);

  const toggleComplete = async () => {
    if (!collectionPath) return;
    const taskRef = doc(db, collectionPath, task.id);
    try {
      await updateDoc(taskRef, {
        isComplete: !task.isComplete,
        completedAt: !task.isComplete ? serverTimestamp() : null
      });
    } catch (e) {
      console.error("Error updating task:", e);
    }
  };
  
  const handleGeneratePlan = () => {
    setShowAIModal(true);
  };

  const handleExportToICal = () => {
    const icalContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DeadlineDashboard//EN',
      'BEGIN:VEVENT',
      `UID:${task.id}@deadlinedashboard.app`,
      `SUMMARY:${task.title}`,
      `DESCRIPTION:${task.notes ? task.notes.replace(/\n/g, '\\n') : ''}\\nCourse: ${task.course}`,
      `DTSTAMP:${formatICalDate(new Date())}`,
      `DTSTART:${formatICalDate(dueDate)}`,
      `DTEND:${formatICalDate(new Date(dueDate.getTime() + 60 * 60 * 1000))}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icalContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${task.title.replace(/ /g, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleDelete = async () => {
    if (!collectionPath) return;
    
    if (!isDeleting) {
      setIsDeleting(true);
      return;
    }
    
    const taskRef = doc(db, collectionPath, task.id);
    try {
      await deleteDoc(taskRef);
    } catch (e) {
      console.error("Error deleting task:", e);
    }
  };
  
  const toggleSubtask = async (subtaskIndex) => {
    if (!collectionPath) return;
    
    const newSubtasks = [...(task.subTasks || [])];
    newSubtasks[subtaskIndex].isComplete = !newSubtasks[subtaskIndex].isComplete;
    const taskRef = doc(db, collectionPath, task.id);
    try {
      // Check if all sub-tasks are complete
      const allComplete = newSubtasks.length > 0 && newSubtasks.every(st => st.isComplete);
      
      const updates = { subTasks: newSubtasks };
      if (allComplete && !task.isComplete) {
        // Auto-complete parent task if all sub-tasks are done
        updates.isComplete = true;
        updates.completedAt = serverTimestamp();
      } else if (!allComplete && task.isComplete) {
        // If a sub-task is unmarked, unmark parent task too
        updates.isComplete = false;
        updates.completedAt = null;
      }
      
      await updateDoc(taskRef, updates);
    } catch (e) {
      console.error("Error updating subtask:", e);
    }
  };

  const handleMarkParentComplete = async () => {
    if (!collectionPath) return;
    
    if (window.confirm("Marking this task complete will also complete all its sub-tasks. Continue?")) {
      const taskRef = doc(db, collectionPath, task.id);
      const newSubtasks = (task.subTasks || []).map(st => ({ ...st, isComplete: true }));
      try {
        await updateDoc(taskRef, {
          isComplete: true,
          completedAt: serverTimestamp(),
          subTasks: newSubtasks
        });
      } catch (e) {
        console.error("Error marking parent task complete:", e);
      }
    }
  };

  const priorityClass = getPriorityClass(task.priority);
  const overdue = isOverdue(dueDate, task.isComplete);
  
  return (
    <li className={`p-4 sm:p-6 ${task.isComplete ? 'bg-gray-50' : 'bg-white'}`}>
      <div className="flex items-start">
        <div className="flex flex-col items-center">
          <input
            type="checkbox"
            checked={task.isComplete}
            onChange={toggleComplete}
            disabled={!collectionPath}
            className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 mt-0.5"
          />
          {task.subTasks && task.subTasks.length > 0 && !task.isComplete && (
            <button
              onClick={handleMarkParentComplete}
              className="mt-1 text-xs text-indigo-600 hover:text-indigo-700"
              title="Mark all sub-tasks complete"
            >
              Mark All
            </button>
          )}
        </div>
        <div className="ml-4 flex-1">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center">
            <h3 className={`text-lg font-medium ${task.isComplete ? 'text-gray-600 line-through' : 'text-gray-900'}`}>
              {task.title}
            </h3>
            <span className={`text-sm font-medium ml-0 sm:ml-4 mt-1 sm:mt-0 ${
              overdue ? 'text-red-600' : 'text-gray-500'
            }`}>
              {overdue ? 'Overdue' : 'Due'}: {dueDate.toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-x-4 gap-y-2 text-sm text-gray-500 mt-2">
            <span className="font-medium text-gray-700">{task.course}</span>
            <span className="text-gray-400 font-light">|</span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityClass.bg} ${priorityClass.text}`}>
              {task.priority} Priority
            </span>
            {task.type && (
              <>
                <span className="text-gray-400 font-light">|</span>
                <span>{task.type}</span>
              </>
            )}
          </div>
          
          {(task.notes || (task.subTasks && task.subTasks.length > 0)) && (
            <button 
              onClick={() => setIsExpanded(!isExpanded)} 
              className="flex items-center text-sm text-indigo-600 hover:text-indigo-800 mt-3"
            >
              {isExpanded ? 'Hide' : 'Show'} Details
              <ChevronDown size={16} className={`ml-1 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </button>
          )}

          {isExpanded && (
            <div className="mt-4 space-y-4 animate-fadeIn">
              {task.notes && (
                <div>
                  <h4 className="text-sm font-medium text-gray-800">Notes</h4>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{task.notes}</p>
                </div>
              )}
              {task.subTasks && task.subTasks.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-800">Work Plan</h4>
                  <ul className="mt-2 space-y-2">
                    {task.subTasks.map((sub, index) => {
                      // Find scheduled date for this subtask if schedule exists
                      let scheduledDate = null;
                      if (task.schedule && task.schedule.length > 0) {
                        for (const day of task.schedule) {
                          const taskInSchedule = day.tasks.find((t, idx) => {
                            return idx === index || t.title === sub.title;
                          });
                          if (taskInSchedule && taskInSchedule.scheduledDate) {
                            scheduledDate = ensureDate(taskInSchedule.scheduledDate);
                            break;
                          }
                        }
                      }
                      
                      return (
                        <li key={index} className="flex items-start">
                          <input
                            type="checkbox"
                            id={`subtask-${task.id}-${index}`}
                            checked={sub.isComplete}
                            onChange={() => toggleSubtask(index)}
                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 mt-0.5"
                          />
                          <div className="ml-3 flex-1">
                            <label 
                              htmlFor={`subtask-${task.id}-${index}`}
                              className={`text-sm ${sub.isComplete ? 'text-gray-500 line-through' : 'text-gray-700'}`}
                            >
                              {sub.title}
                            </label>
                            {scheduledDate && (
                              <div className="flex items-center mt-1 text-xs text-indigo-600">
                                <Calendar size={12} className="mr-1" />
                                <span>Scheduled: {scheduledDate.toLocaleDateString()}</span>
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row items-end justify-between">
        {isDeleting && (
          <div className="flex items-center space-x-2 p-2 rounded-md bg-red-50 border border-red-200 mt-4 animate-fadeIn">
            <span className="text-sm font-medium text-red-700">Are you sure?</span>
            <button 
              onClick={handleDelete}
              className="px-2 py-0.5 text-sm rounded bg-red-600 text-white hover:bg-red-700"
            >
              Yes, Delete
            </button>
            <button 
              onClick={() => setIsDeleting(false)}
              className="px-2 py-0.5 text-sm rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        )}
        
        <div className="flex items-center justify-end space-x-3 mt-4 pt-4 border-t border-gray-100 sm:border-t-0 sm:pt-0 w-full sm:w-auto">
          <ActionButton 
            icon={<Sparkles size={16} />} 
            label={task.subTasks && task.subTasks.length > 0 ? "Regenerate Plan" : "Generate Plan"}
            onClick={handleGeneratePlan} 
            className="text-indigo-600 hover:bg-indigo-50"
            disabled={!collectionPath}
          />
          <ActionButton 
            icon={<Download size={16} />} 
            label="Export (.ics)"
            onClick={handleExportToICal}
            className="text-gray-600 hover:bg-gray-100"
          />
          <ActionButton 
            icon={<Trash2 size={16} />} 
            label="Delete"
            onClick={handleDelete}
            className="text-red-600 hover:bg-red-50"
            disabled={!collectionPath}
          />
        </div>
      </div>

      {showAIModal && (
        <AIGeneratorModal 
          task={task} 
          onClose={() => setShowAIModal(false)} 
        />
      )}
    </li>
  );
}

