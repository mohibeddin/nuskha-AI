import React, { useState, useEffect } from 'react';
import { type AyahData } from '../data/quran-data';
import { PageLoader } from '../components/PageLoader';
import type { Favorite, FavoriteType, Favoriteable } from '../types';

// --- مكونات مساعدة ---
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

/**
 * @component QuranTextModal
 * @description نافذة منبثقة لعرض النص القرآني فقط للصفحة الحالية، مما يتيح للمستخدم قراءة النص
 * بشكل واضح مع إمكانية النقر على الآيات للحصول على تفاصيلها.
 */
export const QuranTextModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  currentPage: number;
  onAyahSelect: (ayah: AyahData) => void;
  onNextPage: () => void;
  onPrevPage: () => void;
  onReturnToFeatures: () => void;
  totalPages: number;
  isFavorited: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number) => Favorite | undefined;
  onToggleFavorite: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number) => void;
  scrollToAyahId: number | null;
  onScrolledToAyah: () => void;
  ayahsForPage: AyahData[];
  isLoading: boolean;
  error: boolean;
  onSharePage: () => void;
}> = ({ isOpen, onClose, currentPage, onAyahSelect, onNextPage, onPrevPage, onReturnToFeatures, totalPages, isFavorited, onToggleFavorite, scrollToAyahId, onScrolledToAyah, ayahsForPage, isLoading, error, onSharePage }) => {
  // حالة لإدارة حجم خط الآيات
  const [ayahFontSize, setAyahFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('quran_text_font_size');
    return saved ? parseInt(saved, 10) : 16;
  });

  const feature: Favoriteable = 'quran_text';
  const isCurrentlyFavorited = isFavorited('page_feature', currentPage, feature);

  // تأثير للانتقال السلس إلى آية محددة عند فتح النافذة
  useEffect(() => {
    if (!isOpen || !scrollToAyahId || isLoading) return;
    const timer = setTimeout(() => {
      const element = document.getElementById(`qtm-ayah-${scrollToAyahId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('highlight-scroll');
        setTimeout(() => element.classList.remove('highlight-scroll'), 1500);
      }
      onScrolledToAyah();
    }, 150);
    return () => clearTimeout(timer);
  }, [isOpen, scrollToAyahId, isLoading, onScrolledToAyah]);

  // تأثير لحفظ حجم الخط في التخزين المحلي
  useEffect(() => {
    localStorage.setItem('quran_text_font_size', String(ayahFontSize));
  }, [ayahFontSize]);

  if (!isOpen) return null;

  const title = 'القرآن الكريم';
  
  // دوال التحكم بحجم الخط
  const FONT_STEP = 1;
  const MIN_FONT_SIZE = 14;
  const MAX_FONT_SIZE = 42;
  const changeAyahFont = (amount: number) => {
      setAyahFontSize(prev => Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, prev + amount)));
  };

  // دالة لعرض المحتوى الرئيسي للنافذة بناءً على حالة التحميل والخطأ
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
    if (error) return <div className="text-center p-8 text-red-500"><i className="fas fa-exclamation-circle fa-3x mb-4"></i><p className="font-cairo text-lg">فشل تحميل البيانات</p></div>;
    if (ayahsForPage.length > 0) {
      return (
        <div className="">
          {ayahsForPage.map(ayah => (
            <div key={ayah.id} id={`qtm-ayah-${ayah.id}`} onClick={() => onAyahSelect(ayah)} className="p-3 rounded-lg transition-colors duration-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 cursor-pointer" title={`سورة ${ayah.sura_name_ar}: الآية ${ayah.ayah_number}`}>
              <p className="font-uthmani text-zinc-900 dark:text-zinc-100 text-center leading-loose font-bold" style={{ fontSize: `${ayahFontSize}px` }}>
                {ayah.text}
                <span className="inline-flex items-center justify-center bg-zinc-200/70 dark:bg-zinc-700/70 border border-zinc-300 dark:border-zinc-600 rounded-full text-zinc-600 dark:text-zinc-300 mx-2 font-mono font-bold select-none align-middle" style={{ width: `${ayahFontSize * 1.5}px`, height: `${ayahFontSize * 1.5}px`, fontSize: `${Math.max(10, ayahFontSize * 0.55)}px` }}>{ayah.ayah_number}</span>
              </p>
            </div>
          ))}
        </div>
      );
    }
    return <div className="text-center p-8 text-zinc-500"><i className="fas fa-exclamation-circle fa-3x mb-4"></i><p className="font-cairo">لم يتم العثور على بيانات لهذه الصفحة.</p></div>;
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-3xl min-[900px]:max-w-4xl max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700 overflow-hidden" onClick={e => e.stopPropagation()}>
        <header className="flex items-center justify-between p-3 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h3 className="font-cairo text-base sm:text-lg min-[900px]:text-xl text-zinc-900 dark:text-zinc-100 truncate">{title} - صفحة {currentPage}</h3>
           <div className="flex items-center gap-1 sm:gap-2">
            <button 
              onClick={onSharePage}
              className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              aria-label="مشاركة" title="مشاركة"
            >
              <i className="fas fa-share-alt text-lg"></i>
            </button>
            <button onClick={() => onToggleFavorite('page_feature', currentPage, feature)} className={`w-9 h-9 flex items-center justify-center rounded-full hover:bg-yellow-400/20 transition-colors ${isCurrentlyFavorited ? 'text-yellow-400' : 'text-zinc-400 hover:text-yellow-400'}`} aria-label="إضافة للمفضلة" title="إضافة للمفضلة"><i className={`${isCurrentlyFavorited ? 'fas' : 'far'} fa-star text-lg`}></i></button>
            <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-red-500 dark:hover:text-red-400 transition-colors" aria-label="إغلاق"><i className="fas fa-times fa-lg"></i></button>
          </div>
        </header>
        <div className="p-4 sm:p-6 overflow-y-auto bg-zinc-50 dark:bg-zinc-900/50 custom-scrollbar">{renderModalContent()}</div>
        <footer className="p-2 border-t border-zinc-300 dark:border-zinc-700 flex-shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm flex items-center justify-center gap-3 sm:gap-4">
            <FontButton onClick={() => changeAyahFont(-FONT_STEP)} title="تصغير الخط">-</FontButton>
            <NavButton onClick={onPrevPage} disabled={currentPage <= 1} title="الصفحة السابقة"><i className="fas fa-chevron-right text-base"></i></NavButton>
            <NavButton onClick={onReturnToFeatures} title="العودة للخدمات"><i className="fas fa-th-large text-lg"></i></NavButton>
            <NavButton onClick={onNextPage} disabled={currentPage >= totalPages} title="الصفحة التالية"><i className="fas fa-chevron-left text-base"></i></NavButton>
            <FontButton onClick={() => changeAyahFont(FONT_STEP)} title="تكبير الخط">+</FontButton>
        </footer>
      </div>
    </div>
  );
};