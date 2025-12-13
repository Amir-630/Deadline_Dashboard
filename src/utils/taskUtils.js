/**
 * Task utility functions
 */

export const getPriorityClass = (priority) => {
  switch (priority) {
    case 'High':
      return { bg: 'bg-red-100', text: 'text-red-800' };
    case 'Medium':
      return { bg: 'bg-yellow-100', text: 'text-yellow-800' };
    case 'Low':
      return { bg: 'bg-green-100', text: 'text-green-800' };
    default:
      return { bg: 'bg-gray-100', text: 'text-gray-800' };
  }
};

export const sortTasksByDueDate = (tasks) => {
  return [...tasks].sort((a, b) => {
    const dateA = a.dueDate instanceof Date ? a.dueDate : new Date(a.dueDate);
    const dateB = b.dueDate instanceof Date ? b.dueDate : new Date(b.dueDate);
    return dateA - dateB;
  });
};

