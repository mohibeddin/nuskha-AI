import React, { useState, useEffect } from 'react';
import { PageLoader } from './PageLoader';
import type { Favorite, FavoriteType, Favoriteable } from '../types';

const NavButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
    <button
        className="w-9 h-9 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        {...props}
    >
        {children}
    </button>
);

const FontButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
    <button
        className="w-9 h-9 flex items-center justify-center font-bold rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
        {...props}
    >
        <i className={`fas ${children === '+' ? 'fa-plus' : 'fa-minus'} text-xs`}></i>
    </button>
);


export const FawaedModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  currentPage: number;
  onNextPage: () => void;
  onPrevPage: () => void;
  onReturnToFeatures: () => void;
  totalPages: number;
  isFavorited: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number) => Favorite | undefined;
  onToggleFavorite: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number) => void;
  content: string[];
  isLoading: boolean;
  error: boolean;
}> = ({ isOpen, onClose, currentPage, onNextPage, onPrevPage, onReturnToFeatures, totalPages, isFavorited, onToggleFavorite, content, isLoading, error }) => {
  const [contentFontSize, setContentFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('fawaed_content_font_size');
    return saved ? parseInt(saved, 10) : 14;
  });

  const feature: Favoriteable = 'page_benefits';
  const isCurrentlyFavorited = isFavorited('page_feature', currentPage, feature);

  useEffect(() => {
    localStorage.setItem('fawaed_content_font_size', String(contentFontSize));
  }, [contentFontSize]);

  if (!isOpen) return null;

  const title = 'الفوائد والإرشادات';
  
  const FONT_STEP = 1;
  const MIN_FONT = 10;
  const MAX_FONT = 30;
  const changeContentFont = (amount: number) => {
      setContentFontSize(prev => Math.max(MIN_FONT, Math.min(MAX_FONT, prev + amount)));
  };

  const renderModalContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[200px]">
          <PageLoader />
          <p className="mt-4 font-cairo text-zinc-600 dark:text-zinc-400">جاري تحميل البيانات</p>
          <p className="text-sm font-rubik text-zinc-500 dark:text-zinc-500">(للمرة الأولى فقط)</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="text-center p-8 text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-800/50 rounded-xl">
          <i className="fas fa-exclamation-circle fa-3x mb-4"></i>
          <p className="font-cairo text-lg">فشل تحميل البيانات</p>
          <p className="text-sm mt-1 font-rubik">الرجاء التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.</p>
        </div>
      );
    }
    if (content.length > 0) {
      return (
        <div className="space-y-4">
          {content.map((item, index) => (
              <div key={index} className="flex items-start gap-3 p-4 bg-white dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700/50 shadow-sm">
                  <span className="text-teal-500 text-xl font-bold leading-none pt-1" aria-hidden="true">
                      {item.startsWith('•') ? '•' : ''}
                  </span>
                  <p 
                      className="font-rubik text-zinc-800 dark:text-zinc-200 flex-1 text-right quran-content"
                      dir="rtl"
                      style={{ fontSize: `${contentFontSize}px`, lineHeight: '1.8' }}
                      dangerouslySetInnerHTML={{ __html: item.startsWith('•') ? item.substring(1).trim() : item }}
                  >
                  </p>
              </div>
          ))}
        </div>
      );
    }
    return (
      <div className="text-center p-8 text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-800/50 rounded-xl">
          <i className="fas fa-lightbulb fa-3x mb-4"></i>
          <p className="font-cairo text-base lg:text-xl">لا توجد فوائد لهذه الصفحة</p>
          <p className="text-xs lg:text-base mt-1 font-rubik">قد تكون بيانات هذه الصفحة غير متوفرة حالياً.</p>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-3xl lg:max-w-4xl max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h3 className="font-cairo text-base sm:text-lg lg:text-xl text-zinc-900 dark:text-zinc-100">{title} - صفحة {currentPage}</h3>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onToggleFavorite('page_feature', currentPage, feature)}
              className={`w-9 h-9 flex items-center justify-center rounded-full hover:bg-yellow-400/20 transition-colors ${isCurrentlyFavorited ? 'text-yellow-400' : 'text-zinc-400 hover:text-yellow-400'}`}
              aria-label="إضافة للمفضلة"
              title="إضافة للمفضلة"
            >
              <i className={`${isCurrentlyFavorited ? 'fas' : 'far'} fa-star text-lg`}></i>
            </button>
            <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
              <i className="fas fa-times fa-lg"></i>
            </button>
          </div>
        </header>
        
        <div className="p-4 sm:p-6 overflow-y-auto bg-zinc-50 dark:bg-zinc-900/50 custom-scrollbar">
           {renderModalContent()}
        </div>

        <footer className="p-2 border-t border-zinc-300 dark:border-zinc-700 flex-shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm flex items-center justify-center gap-3 sm:gap-4">
          <FontButton onClick={() => changeContentFont(-FONT_STEP)} title="تصغير الخط">-</FontButton>
          <NavButton onClick={onPrevPage} disabled={currentPage <= 1} title="الصفحة السابقة">
              <i className="fas fa-chevron-right text-base"></i>
          </NavButton>
          <NavButton onClick={onReturnToFeatures} title="العودة للخدمات">
              <i className="fas fa-th-large text-lg"></i>
          </NavButton>
          <NavButton onClick={onNextPage} disabled={currentPage >= totalPages} title="الصفحة التالية">
              <i className="fas fa-chevron-left text-base"></i>
          </NavButton>
          <FontButton onClick={() => changeContentFont(FONT_STEP)} title="تكبير الخط">+</FontButton>
        </footer>
      </div>
    </div>
  );
};