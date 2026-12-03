import React from 'react';

interface OptionSelectorProps {
  options: { key: string; label: string }[];
  selectedOption: string;
  onSelectOption: (option: string) => void;
}

export const OptionSelector: React.FC<OptionSelectorProps> = ({ options, selectedOption, onSelectOption }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {options.map((option) => (
        <button
          key={option.key}
          onClick={() => onSelectOption(option.key)}
          className={`px-3 py-2 text-sm rounded-lg transition-colors duration-200 ease-in-out truncate
            ${
              selectedOption === option.key
                ? 'bg-accent text-accent-text font-semibold'
                : 'bg-background-input border border-border-subtle text-text-secondary hover:bg-background-soft font-medium'
            }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};