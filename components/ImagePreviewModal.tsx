

import React, { useEffect } from 'react';

interface ImagePreviewModalProps {
  src: string | null;
  onClose: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  t: (key: string) => string;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ src, onClose, onNext, onPrev, t }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
      if (onNext && event.key === 'ArrowRight') {
        onNext();
      }
      if (onPrev && event.key === 'ArrowLeft') {
        onPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, onNext, onPrev]);

  if (!src) return null;

  return (
    <div 
      className="fixed inset-0 bg-background-main/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
      <button 
        className="absolute top-4 right-4 text-white text-4xl hover:text-text-tertiary transition-colors z-30"
        onClick={onClose}
        aria-label={t('close')}
      >
        &times;
      </button>
      
      {onPrev && (
        <button
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 text-white hover:text-text-tertiary transition-colors z-20 p-2 rounded-full bg-background-panel/30 hover:bg-background-panel/50"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          aria-label={t('previousImage')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 sm:h-10 sm:w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      <div className="relative max-w-full max-h-full flex items-center justify-center">
         <img 
            src={src} 
            alt="Generated concept preview"
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl border-4 border-background-panel"
            onClick={(e) => e.stopPropagation()} // Prevent closing modal when clicking image
        />
      </div>

      {onNext && (
        <button
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 text-white hover:text-text-tertiary transition-colors z-20 p-2 rounded-full bg-background-panel/30 hover:bg-background-panel/50"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          aria-label={t('nextImage')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 sm:h-10 sm:w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
    </div>
  );
};
