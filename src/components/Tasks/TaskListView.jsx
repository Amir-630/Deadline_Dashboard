import TaskItem from './TaskItem';
import EmptyState from '../UI/EmptyState';

export default function TaskListView({ tasks }) {
  if (tasks.length === 0) {
    return <EmptyState title="No matching deadlines" message="Try adjusting your filters." />;
  }
  
  return (
    <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
      <ul role="list" className="divide-y divide-gray-200">
        {tasks.map(task => (
          <TaskItem key={task.id} task={task} />
        ))}
      </ul>
    </div>
  );
}

