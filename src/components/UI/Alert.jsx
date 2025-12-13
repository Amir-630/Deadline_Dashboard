import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Alert({ type, message }) {
  const isError = type === 'error';
  return (
    <div className={`p-4 mb-4 rounded-md ${isError ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
      <div className="flex">
        <div className="flex-shrink-0">
          {isError ? (
            <AlertCircle className="h-5 w-5 text-red-400" />
          ) : (
            <CheckCircle2 className="h-5 w-5 text-green-400" />
          )}
        </div>
        <div className="ml-3">
          <p className={`text-sm font-medium ${isError ? 'text-red-800' : 'text-green-800'}`}>
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

