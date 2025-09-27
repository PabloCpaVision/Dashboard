
import React from 'react';

interface FilterDropdownProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
}) => {
  return (
    <div>
      <label htmlFor={label} className="block text-sm font-medium text-gray-300 mb-1">
        {label}
      </label>
      <select
        id={label}
        name={label}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="block w-full rounded-md border-0 bg-white/5 py-2 pl-3 pr-10 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-gray-800">
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default FilterDropdown;
