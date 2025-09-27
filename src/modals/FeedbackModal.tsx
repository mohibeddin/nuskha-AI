
import React from 'react';

export const FeedbackModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-opacity duration-300 bg-black/70 backdrop-blur-md ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-2xl h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h3 className="font-cairo text-lg text-zinc-900 dark:text-zinc-100">أفكار لتطوير التطبيق</h3>
          <button onClick={onClose} className="text-zinc-500 dark:text-zinc-400 hover:text-red-500"><i className="fas fa-times"></i></button>
        </header>

        <div className="flex-grow p-1">
          <iframe
            src="https://forms.gle/SM1Yhf7mDxES7f629"
            className="w-full h-full border-0"
            title="Feedback Form"
            allowFullScreen
          >
            جاري التحميل...
          </iframe>
        </div>
      </div>
    </div>
  );
};
