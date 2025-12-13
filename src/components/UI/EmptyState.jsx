export default function EmptyState({ title, message }) {
  return (
    <div className="text-center p-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
      <h3 className="text-xl font-medium text-gray-900">{title}</h3>
      <p className="mt-2 text-sm text-gray-500">{message}</p>
    </div>
  );
}

