import { useState, useEffect, useCallback } from 'react';
import { useFirebase } from '../../context/FirebaseContext';
import { doc, updateDoc } from 'firebase/firestore';
import { generateWorkPlan } from '../../services/geminiService';
import { Sparkles, Loader2, CheckCircle2, Plus, Trash2, Edit2, Calendar, X } from 'lucide-react';
import Modal from '../UI/Modal';
import Alert from '../UI/Alert';
import EmptyState from '../UI/EmptyState';
import { SkeletonLoader } from '../UI/Loaders';
import { ensureDate } from '../../utils/dateUtils';

export default function AIGeneratorModal({ task, onClose }) {
  const { db, userId, appId } = useFirebase();
  const [subTasks, setSubTasks] = useState(task.subTasks || []);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editText, setEditText] = useState('');
  const [newTaskText, setNewTaskText] = useState('');
  const [showSchedule, setShowSchedule] = useState(false);
  
  // Normalize schedule dates when initializing
  const normalizeSchedule = (scheduleData) => {
    if (!scheduleData || !Array.isArray(scheduleData)) return [];
    return scheduleData.map(day => ({
      date: ensureDate(day.date),
      tasks: day.tasks.map(task => ({
        ...task,
        scheduledDate: task.scheduledDate ? ensureDate(task.scheduledDate) : null
      }))
    }));
  };
  
  const [schedule, setSchedule] = useState(normalizeSchedule(task.schedule));
  
  // Check if schedule exists and map subtasks to their scheduled dates
  const getScheduledDateForSubtask = (subtaskIndex) => {
    if (!schedule || schedule.length === 0) return null;
    
    for (const day of schedule) {
      const taskInSchedule = day.tasks.find((t, idx) => {
        // Match by index or by title if available
        return idx === subtaskIndex || t.title === subTasks[subtaskIndex]?.title;
      });
      if (taskInSchedule && taskInSchedule.scheduledDate) {
        return ensureDate(taskInSchedule.scheduledDate);
      }
    }
    return null;
  };

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    
    try {
      // Use extracted text from task if available
      const extractedText = task.extractedText || null;
      const generatedTasks = await generateWorkPlan(task, apiKey, extractedText);
      setSubTasks(generatedTasks);
    } catch (e) {
      console.error("Error generating plan:", e);
      setError(e.message || "Failed to generate work plan. Please try again.");
      
      // Fallback: Generate sample work plan if API fails
      console.warn("API call failed, generating sample work plan...");
      const sampleSubTasks = [
        { title: `Start ${task.title}`, isComplete: false },
        { title: `Research and gather materials`, isComplete: false },
        { title: `Create outline or draft`, isComplete: false },
        { title: `Review and refine content`, isComplete: false },
        { title: `Final check and submission preparation`, isComplete: false }
      ];
      setSubTasks(sampleSubTasks);
    } finally {
      setIsLoading(false);
    }
  }, [task]);

  const handleEdit = (index) => {
    setEditingIndex(index);
    setEditText(subTasks[index].title);
  };

  const handleSaveEdit = () => {
    if (editText.trim()) {
      const updated = [...subTasks];
      updated[editingIndex] = { ...updated[editingIndex], title: editText.trim() };
      setSubTasks(updated);
    }
    setEditingIndex(null);
    setEditText('');
  };

  const handleDelete = (index) => {
    setSubTasks(subTasks.filter((_, i) => i !== index));
  };

  const handleAddCustom = () => {
    if (newTaskText.trim()) {
      setSubTasks([...subTasks, { title: newTaskText.trim(), isComplete: false }]);
      setNewTaskText('');
    }
  };

  const handleGenerateSchedule = () => {
    if (subTasks.length === 0) {
      setError("Please add sub-tasks before generating a schedule.");
      return;
    }

    const dueDate = ensureDate(task.dueDate);
    const now = new Date();
    const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDue <= 0) {
      setError("Due date must be in the future to generate a schedule.");
      return;
    }

    const tasksPerDay = Math.max(1, Math.ceil(subTasks.length / daysUntilDue));
    const generatedSchedule = [];
    let taskIndex = 0;
    let currentDate = new Date(now);
    
    while (taskIndex < subTasks.length && currentDate < dueDate) {
      const dayTasks = [];
      for (let i = 0; i < tasksPerDay && taskIndex < subTasks.length; i++) {
        dayTasks.push({
          ...subTasks[taskIndex],
          scheduledDate: new Date(currentDate)
        });
        taskIndex++;
      }
      generatedSchedule.push({
        date: new Date(currentDate),
        tasks: dayTasks
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    setSchedule(generatedSchedule);
    setShowSchedule(true);
  };
  
  const handleSavePlan = async () => {
    if (!db || !userId || !appId) {
      setError("Cannot save. Database connection not ready.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    try {
      const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
      const taskRef = doc(db, collectionPath, task.id);
      await updateDoc(taskRef, {
        subTasks: subTasks,
        schedule: schedule
      });
      setIsLoading(false);
      onClose();
    } catch (e) {
      console.error("Error saving plan:", e);
      setError("Failed to save the plan. Please try again.");
      setIsLoading(false);
    }
  };

  const handleStartBlank = () => {
    setSubTasks([]);
    setError(null);
  };
  
  useEffect(() => {
    if (!task.subTasks || task.subTasks.length === 0) {
      handleGenerate();
    }
  }, [handleGenerate, task.subTasks]);

  const dueDate = ensureDate(task.dueDate);

  return (
    <Modal title="AI-Generated Work Plan" onClose={onClose}>
      <div className="p-6 max-h-[70vh] overflow-y-auto">
        <div className="mb-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
          <h4 className="font-semibold text-indigo-800">{task.title}</h4>
          <p className="text-sm text-indigo-700">{task.course} - Due {dueDate.toLocaleDateString()}</p>
        </div>
        
        {error && <Alert type="error" message={error} />}

        {!showSchedule ? (
          <>
            <div className="mb-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Sub-tasks</h3>
              <button
                type="button"
                onClick={handleStartBlank}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Start with Blank Plan
              </button>
            </div>

            <div className="max-h-64 overflow-auto space-y-3 pr-2 mb-4">
              {isLoading && subTasks.length === 0 ? (
                <div className="space-y-3">
                  <SkeletonLoader className="h-5 w-3/4" />
                  <SkeletonLoader className="h-5 w-full" />
                  <SkeletonLoader className="h-5 w-2/3" />
                </div>
              ) : subTasks.length > 0 ? (
                <ul className="space-y-2">
                  {subTasks.map((sub, index) => {
                    const scheduledDate = getScheduledDateForSubtask(index);
                    return (
                      <li key={index} className="flex items-center p-2 bg-gray-50 rounded-md group">
                        {editingIndex === index ? (
                          <div className="flex-1 flex items-center space-x-2">
                            <input
                              type="text"
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              onBlur={handleSaveEdit}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveEdit();
                                if (e.key === 'Escape') {
                                  setEditingIndex(null);
                                  setEditText('');
                                }
                              }}
                              className="flex-1 px-2 py-1 border border-indigo-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              autoFocus
                            />
                          </div>
                        ) : (
                          <>
                            <CheckCircle2 size={16} className="text-green-500 mr-2" />
                            <div className="flex-1">
                              <span className="text-sm text-gray-800">{sub.title}</span>
                              {scheduledDate && (
                                <div className="flex items-center mt-1 text-xs text-indigo-600">
                                  <Calendar size={12} className="mr-1" />
                                  <span>Scheduled: {scheduledDate.toLocaleDateString()}</span>
                                </div>
                              )}
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 flex space-x-1">
                              <button
                                onClick={() => handleEdit(index)}
                                className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"
                                title="Edit"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDelete(index)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                title="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                !isLoading && !error && <EmptyState title="No sub-tasks" message="Add sub-tasks or generate a plan." />
              )}
            </div>

            {/* Add custom sub-task */}
            <div className="mb-4 flex space-x-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddCustom();
                }}
                placeholder="Add a custom sub-task..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                onClick={handleAddCustom}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center"
              >
                <Plus size={16} className="mr-1" />
                Add
              </button>
            </div>
          </>
        ) : (
          <div>
            <div className="mb-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Generated Schedule</h3>
              <button
                onClick={() => setShowSchedule(false)}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Back to Edit
              </button>
            </div>
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {schedule.map((day, dayIndex) => (
                <div key={dayIndex} className="border border-gray-200 rounded-lg p-3">
                  <div className="font-semibold text-sm text-gray-700 mb-2">
                    <Calendar size={16} className="inline mr-1" />
                    {ensureDate(day.date).toLocaleDateString()}
                  </div>
                  <ul className="space-y-1">
                    {day.tasks.map((task, taskIndex) => (
                      <li key={taskIndex} className="text-sm text-gray-600 pl-4">
                        • {task.title}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="flex justify-between space-x-3 bg-gray-50 px-6 py-4 rounded-b-lg">
        <div className="flex space-x-3">
          {!showSchedule && (
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isLoading}
              className="inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <Sparkles size={16} className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Regenerate
            </button>
          )}
        </div>
        <div className="flex space-x-3">
          {!showSchedule && (
            <button
              type="button"
              onClick={handleGenerateSchedule}
              disabled={isLoading || subTasks.length === 0}
              className="inline-flex justify-center items-center px-4 py-2 border border-indigo-300 shadow-sm text-sm font-medium rounded-md text-indigo-700 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <Calendar size={16} className="mr-2" />
              Create Schedule
            </button>
          )}
          <button
            type="button"
            onClick={handleSavePlan}
            disabled={isLoading || subTasks.length === 0 || !appId}
            className="inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300"
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : 'Save Plan'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
