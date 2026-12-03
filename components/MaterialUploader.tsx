
import React, { useRef, useCallback } from 'react';

interface MaterialUploaderProps {
  imageSrc: string | null;
  setImageSrc: (src: string | null) => void;
  t: (key: string) => string;
}

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

export const MaterialUploader: React.FC<MaterialUploaderProps> = ({ imageSrc, setImageSrc, t }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        setImageSrc(base64);
      } catch (error) {
        console.error("Error converting file to base64", error);
        setImageSrc(null);
      }
    }
  }, [setImageSrc]);

  const handleContainerClick = () => {
    fileInputRef.current?.click();
  };

  const handleClearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImageSrc(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleImageUpload}
        className="hidden"
      />
      {imageSrc ? (
        <div className="relative w-24 h-24 group border border-border-subtle rounded-lg">
          <img src={imageSrc} alt="Material" className="w-full h-full object-cover rounded-lg" />
          <button
            onClick={handleClearImage}
            className="absolute -top-1 -right-1 bg-danger hover:bg-danger-hover text-white p-1 rounded-full transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
            aria-label={t('clearMaterial')}
            title={t('clearMaterial')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <div 
            onClick={handleContainerClick} 
            className="w-full h-24 text-center text-text-secondary cursor-pointer p-4 rounded-lg border-2 border-dashed border-border-subtle hover:border-accent hover:bg-background-soft transition-colors flex flex-col justify-center items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
          </svg>
          <p className="mt-1 text-xs">{t('uploadMaterial')}</p>
        </div>
      )}
    </div>
  );
};
