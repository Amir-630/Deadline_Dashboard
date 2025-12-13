export default function FormSelect({ label, name, value, onChange, options, required = false, optionLabelMap = {} }) {
  return (
    <div>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md shadow-sm"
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

