
import React from 'react';

interface ColorPickerProps {
  color: string | null;
  setColor: (color: string | null) => void;
  t: (key: string) => string;
}

const hexToRgb = (hex: string): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return "Invalid Color";
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    return `RGB: ${r} ${g} ${b}`;
};


export const ColorPicker: React.FC<ColorPickerProps> = ({ color, setColor, t }) => {
  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setColor(e.target.value);
  };
  
  const handleNoneClick = () => {
    setColor(null);
  };
  
  const rgbString = color ? `${hexToRgb(color)} 100%` : t('none');

  return (
    <div className="flex items-center space-x-4">
      <div className="relative w-12 h-10 rounded-lg overflow-hidden border-2 border-border-subtle">
        <input
          type="color"
          value={color || '#ffffff'}
          onChange={handleColorChange}
          className="absolute inset-0 w-full h-full cursor-pointer p-0 border-0"
          title={t('selectColor')}
        />
      </div>
      <div className="flex-grow bg-background-soft border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-secondary">
        {rgbString}
      </div>
      <button
        onClick={handleNoneClick}
        className={`px-4 py-2 text-sm rounded-lg transition-colors duration-200 ease-in-out font-medium
          ${
            !color
              ? 'bg-accent text-accent-text font-semibold'
              : 'bg-background-input border border-border-subtle text-text-secondary hover:bg-background-soft'
          }`}
      >
        {t('none')}
      </button>
    </div>
  );
};
