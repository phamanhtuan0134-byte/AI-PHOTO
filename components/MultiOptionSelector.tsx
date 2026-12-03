import React from 'react';

interface MultiOptionSelectorProps {
  options: { key: string; label: string }[];
  selectedOptions: string[];
  onSelectOption: (options: string[]) => void;
}

export const MultiOptionSelector: React.FC<MultiOptionSelectorProps> = ({ options, selectedOptions, onSelectOption }) => {
  const handleToggle = (optionKey: string) => {
    let newSelection: string[];

    if (optionKey === 'none' || optionKey === 'random') {
      // If 'None' or 'Random' is clicked, and it's already the only selection, deselecting it reverts to 'None'.
      // Otherwise, it becomes the only selection.
      newSelection = selectedOptions.includes(optionKey) && selectedOptions.length === 1 ? ['none'] : [optionKey];
    } else {
      // Toggle the current option
      const currentIndex = selectedOptions.indexOf(optionKey);
      if (currentIndex === -1) {
        // Add the option, removing 'None' and 'Random' if they exist
        newSelection = [...selectedOptions.filter(o => o !== 'none' && o !== 'random'), optionKey];
      } else {
        // Remove the option
        newSelection = selectedOptions.filter((o) => o !== optionKey);
      }
    }
    
    // If everything is deselected, default back to 'None'
    if (newSelection.length === 0) {
        newSelection = ['none'];
    }
    
    onSelectOption(newSelection);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {options.map((option) => (
        <button
          key={option.key}
          onClick={() => handleToggle(option.key)}
          className={`px-3 py-2 text-sm rounded-lg transition-colors duration-200 ease-in-out truncate
            ${
              selectedOptions.includes(option.key)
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