import { Loader2, AlertCircle } from 'lucide-react';

export function FullScreenLoader({ message }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center">
      <Loader2 size={40} className="animate-spin text-indigo-600" />
      <p className="text-lg font-medium text-gray-700 mt-4">{message}</p>
    </div>
  );
}

export function FullScreenError({ message }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-4">
      <AlertCircle size={40} className="text-red-500" />
      <h2 className="text-xl font-medium text-red-700 mt-4">Application Error</h2>
      <p className="text-gray-600 mt-2">{message}</p>
    </div>
  );
}

export function TaskSkeleton({ count = 1 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="animate-pulse flex space-x-4">
            <div className="rounded-md bg-gray-200 h-5 w-5"></div>
            <div className="flex-1 space-y-3 py-1">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonLoader({ className = '' }) {
  return (
    <div className={`animate-pulse bg-gray-200 rounded-md ${className}`}></div>
  );
}

