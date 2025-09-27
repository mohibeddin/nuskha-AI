import React, { useState, useEffect } from 'react';
import type { Sura } from '../types';

// مكون زر التحكم بحجم الخط
const FontButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
    <button
        className="w-9 h-9 flex items-center justify-center font-bold rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
        {...props}
    >
        <i className={`fas ${children === '+' ? 'fa-plus' : 'fa-minus'} text-xs`}></i>
    </button>
);

/**
 * @component SurahObjectiveModal
 * @description نافذة منبثقة لعرض مقاصد السورة المحددة.
 * @param {object} props - الخصائص.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة.
 * @param {Sura | null} props.sura - بيانات السورة التي سيتم عرض مقاصدها.
 */
export const SurahObjectiveModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  sura: Sura | null;
}> = ({ isOpen, onClose, sura }) => {
  // حالة لإدارة حجم خط المحتوى
  const [contentFontSize, setContentFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('objective_content_font_size');
    return saved ? parseInt(saved, 10) : 18;
  });

  // تأثير لحفظ حجم الخط في التخزين المحلي عند تغييره
  useEffect(() => {
    localStorage.setItem('objective_content_font_size', String(contentFontSize));
  }, [contentFontSize]);

  if (!isOpen || !sura) return null;

  // دوال التحكم بحجم الخط
  const FONT_STEP = 1;
  const MIN_FONT = 12;
  const MAX_FONT = 30;
  const changeContentFont = (amount: number) => {
    setContentFontSize(prev => Math.max(MIN_FONT, Math.min(MAX_FONT, prev + amount)));
  };

  const title = `مقاصد سورة ${sura.name}`;

  return (
    <div 
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-2xl min-[900px]:max-w-4xl max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h3 className="font-cairo text-base sm:text-lg min-[900px]:text-xl text-zinc-900 dark:text-zinc-100">{title}</h3>
          <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
            <i className="fas fa-times fa-lg"></i>
          </button>
        </header>

        <div className="p-4 sm:p-6 overflow-y-auto bg-zinc-50 dark:bg-zinc-900/50 custom-scrollbar">
          <div className="bg-white dark:bg-zinc-800/60 p-4 sm:p-5 rounded-xl border border-zinc-200 dark:border-zinc-700/50 shadow-sm">
            <p 
              className="font-cairo font-semibold text-zinc-800 dark:text-zinc-200 text-center quran-content whitespace-pre-wrap"
              dir="rtl"
              style={{ fontSize: `${contentFontSize}px`, lineHeight: '1.8' }}
              dangerouslySetInnerHTML={{ __html: sura.objective || 'لا توجد بيانات مقاصد لهذه السورة حالياً.'}}
            >
            </p>
          </div>
        </div>

        <footer className="p-3 border-t border-zinc-300 dark:border-zinc-700 flex-shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm">
            <div className="flex items-center justify-center gap-4">
                <FontButton onClick={() => changeContentFont(-FONT_STEP)} title="تصغير الخط">-</FontButton>
                <FontButton onClick={() => changeContentFont(FONT_STEP)} title="تكبير الخط">+</FontButton>
            </div>
        </footer>
      </div>
    </div>
  );
};