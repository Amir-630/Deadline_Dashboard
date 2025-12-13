/**
 * Date utility functions
 */

export const formatICalDate = (date) => {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

export const ensureDate = (dateValue) => {
  if (!dateValue) return new Date();
  if (dateValue instanceof Date) return dateValue;
  if (dateValue.toDate) return dateValue.toDate();
  return new Date(dateValue);
};

export const isOverdue = (dueDate, isComplete) => {
  if (isComplete) return false;
  const due = ensureDate(dueDate);
  return new Date() > due;
};

