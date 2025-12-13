export default function DropdownFilter({ label, value, onChange, options, optionLabelMap = {} }) {
  const id = `filter-${label.toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <select
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        className="block w-full sm:w-auto pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md shadow-sm"
      >
        {options.map(opt => (
          <option key={opt} value={opt}>
            {optionLabelMap[opt] || opt}
          </option>
        ))}
      </select>
    </div>
  );
}

