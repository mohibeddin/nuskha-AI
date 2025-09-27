
import React, { useState, useEffect } from 'react';
import type { Sura } from '../types';

export const SurahObjectiveModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  sura: Sura | null;
}> = ({ isOpen, onClose, sura }) => {
  const [contentFontSize, setContentFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('objective_content_font_size');
    return saved ? parseInt(saved, 10) : 16;
  });

  useEffect(() => {
    localStorage.setItem('objective_content_font_size', String(contentFontSize));
  }, [contentFontSize]);

  if (!isOpen || !sura) return null;

  const FONT_STEP = 1;
  const MIN_FONT = 12;
  const MAX_FONT = 24;
  const changeContentFont = (amount: number) => {
    setContentFontSize(prev => Math.max(MIN_FONT, Math.min(MAX_FONT, prev + amount)));
  };

  const title = `مقاصد سورة ${sura.name}`;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h3 className="font-cairo text-lg lg:text-xl text-zinc-900 dark:text-zinc-100">{title}</h3>
          <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
            <i className="fas fa-times fa-lg"></i>
          </button>
        </header>

        <div className="p-4 sm:p-6 overflow-y-auto bg-zinc-50 dark:bg-zinc-900/50">
          <div className="bg-white dark:bg-zinc-800/60 p-4 sm:p-5 rounded-xl border border-zinc-200 dark:border-zinc-700/50 shadow-sm">
            <p 
              className="font-rubik text-zinc-800 dark:text-zinc-200"
              style={{ fontSize: `${contentFontSize}px`, lineHeight: '1.8' }}
            >
              {sura.objective || 'لا توجد بيانات مقاصد لهذه السورة حالياً.'}
            </p>
          </div>
        </div>

        <footer className="p-3 border-t border-zinc-300 dark:border-zinc-700 flex-shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm">
            <div className="flex items-center justify-center gap-2">
                <span className="font-cairo text-sm text-zinc-700 dark:text-zinc-300 font-semibold">المحتوى</span>
                <button onClick={() => changeContentFont(-FONT_STEP)} className="w-8 h-8 flex items-center justify-center text-lg font-bold rounded-md bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors">-</button>
                <button onClick={() => changeContentFont(FONT_STEP)} className="w-8 h-8 flex items-center justify-center text-lg font-bold rounded-md bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors">+</button>
            </div>
        </footer>
      </div>
    </div>
  );
};