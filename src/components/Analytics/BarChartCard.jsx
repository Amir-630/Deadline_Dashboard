export default function BarChartCard({ title, data, colorMap = {} }) {
  const maxValue = Math.max(...data.map(([, val]) => val), 1);
  const defaultColor = 'bg-indigo-500';

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>
      <div className="space-y-3">
        {data.map(([label, value]) => (
          <div key={label} className="flex items-center">
            <span className="w-28 text-sm text-gray-600 truncate">{label}</span>
            <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
              <div 
                className={`h-5 rounded-full ${colorMap[label] || defaultColor} transition-all duration-500 ease-out`}
                style={{ width: `${(value / maxValue) * 100}%` }}
              ></div>
            </div>
            <span className="w-10 text-right text-sm font-medium text-gray-800 ml-3">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

