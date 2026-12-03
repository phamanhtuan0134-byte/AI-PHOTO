
import React, { useRef, useCallback, forwardRef, useImperativeHandle } from 'react';

interface ImageUploaderProps {
  title: string;
  imageSrc: string | null;
  setImageSrc: (src: string | null) => void;
  children?: React.ReactNode;
  t: (key: string) => string;
}

export interface ImageUploaderHandles {
  triggerUpload: () => void;
}

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

export const ImageUploader = forwardRef<ImageUploaderHandles, ImageUploaderProps>(({ title, imageSrc, setImageSrc, children, t }, ref) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    triggerUpload() {
      fileInputRef.current?.click();
    },
  }));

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
    e.stopPropagation(); // prevent triggering the container click to re-upload
    setImageSrc(null);
  };


  const hasCustomButtons = !!children;

  return (
    <div className="bg-background-panel border border-border-subtle rounded-xl p-6 flex flex-col relative min-h-[300px] lg:min-h-[400px] shadow-sm">
      <h2 className="text-2xl font-serif text-text-primary mb-4">{title}</h2>
      <div className="flex-grow flex flex-col justify-center items-center">
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleImageUpload}
          className="hidden"
        />
        {imageSrc ? (
          <div className="relative w-full h-full group">
             <img src={imageSrc} alt={title} className="w-full h-full object-contain rounded-lg cursor-pointer" onClick={handleContainerClick}/>
             <button
                onClick={handleClearImage}
                className="absolute top-2 right-2 bg-black/60 hover:bg-danger/90 text-white p-1.5 rounded-full transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                aria-label={t('clearImage')}
                title={t('clearImage')}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
          </div>
        ) : (
          <div onClick={handleContainerClick} className="text-center text-text-secondary cursor-pointer p-4 rounded-xl border-2 border-dashed border-border-subtle hover:border-accent hover:bg-background-soft transition-colors w-full h-full flex flex-col justify-center items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="mt-2">{t('uploadImage')}</p>
          </div>
        )}
      </div>
       {hasCustomButtons && <div className="mt-4">{children}</div>}
       {!hasCustomButtons && imageSrc && (
        <div className="mt-4">
            <button onClick={handleContainerClick} className="w-full bg-background-panel border border-border-subtle hover:bg-background-soft text-text-primary font-bold py-2 px-4 rounded-lg transition-colors duration-200">
              {t('changeImage')}
            </button>
        </div>
       )}
    </div>
  );
});
