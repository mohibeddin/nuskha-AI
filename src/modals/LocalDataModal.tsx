import React, { useState, useEffect } from 'react';
import { type AyahData, type MaaniKalima } from '../data/quran-data';
import type { LocalDataFeature, Favorite, FavoriteType, Favoriteable } from '../types';
import { PageLoader } from '../components/PageLoader';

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

export const LocalDataModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  currentPage: number;
  feature: LocalDataFeature | null;
  onAyahSelect: (ayah: AyahData, feature: LocalDataFeature) => void;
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
}> = ({ isOpen, onClose, currentPage, feature, onAyahSelect, onNextPage, onPrevPage, onReturnToFeatures, totalPages, isFavorited, onToggleFavorite, scrollToAyahId, onScrolledToAyah, ayahsForPage, isLoading, error, onSharePage }) => {
  const [ayahFontSize, setAyahFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('local_data_ayah_font_size');
    return saved ? parseInt(saved, 10) : 16;
  });
  const [contentFontSize, setContentFontSize] = useState<number>(() => {
      const saved = localStorage.getItem('local_data_content_font_size');
      return saved ? parseInt(saved, 10) : 14;
  });

  const isCurrentlyFavorited = feature ? isFavorited('page_feature', currentPage, feature) : undefined;

  useEffect(() => {
    if (!isOpen || !scrollToAyahId || isLoading) {
      return;
    }
  
    const timer = setTimeout(() => {
      const element = document.getElementById(`ldm-ayah-${scrollToAyahId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('highlight-scroll');
        setTimeout(() => element.classList.remove('highlight-scroll'), 1500);
      }
      onScrolledToAyah();
    }, 150);
  
    return () => clearTimeout(timer);
  }, [isOpen, scrollToAyahId, isLoading, onScrolledToAyah]);

  useEffect(() => {
    localStorage.setItem('local_data_ayah_font_size', String(ayahFontSize));
  }, [ayahFontSize]);

  useEffect(() => {
    localStorage.setItem('local_data_content_font_size', String(contentFontSize));
  }, [contentFontSize]);

  if (!isOpen) return null;

  const titles: Record<LocalDataFeature, string> = {
    tafsir_simple: 'التفسير الميسر',
    tafsir_detailed: 'تفسير السعدي',
    word_meanings: 'معاني الكلمات',
    tajweed: 'أحكام التجويد',
    translation_en: 'English Translation',
  };
  const title = feature ? titles[feature] : 'بيانات الصفحة';

  const renderContent = (ayah: AyahData) => {
    if (!feature) return null;

    switch (feature) {
      case 'tafsir_simple':
        return <div className="font-rubik whitespace-pre-wrap" dir="rtl" dangerouslySetInnerHTML={{ __html: ayah.tabsit }} />;
      case 'tafsir_detailed':
        return <div className="font-rubik whitespace-pre-wrap" dir="rtl" dangerouslySetInnerHTML={{ __html: ayah.tafseer_muhaqqaq }} />;
      case 'tajweed':
        return <div className="font-rubik whitespace-pre-wrap" dir="rtl" dangerouslySetInnerHTML={{ __html: ayah.tajweed }} />;
      case 'translation_en':
        return <p className="text-left font-rubik whitespace-pre-wrap" dir="ltr">{ayah.text_en}</p>;
      case 'word_meanings':
        if (!ayah.maani_kalimat || ayah.maani_kalimat.length === 0) {
            return <p className="font-rubik text-zinc-500 dark:text-zinc-400">لا توجد كلمات مفسرة لهذه الآية.</p>;
        }
        return (
          <div className="space-y-3 font-rubik" dir="rtl">
            {ayah.maani_kalimat.map((kalima, index) => (
              <div key={index} className="flex flex-col sm:flex-row gap-x-2">
                <span className="font-uthmani font-bold text-blue-600 dark:text-blue-400">{kalima.word}:</span>
                <span className="flex-1">{kalima.meaning}</span>
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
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
    if (ayahsForPage.length > 0) {
      return (
        <div className="space-y-8">
          {ayahsForPage.map(ayah => (
            <button
              key={ayah.id}
              id={`ldm-ayah-${ayah.id}`}
              onClick={() => feature && onAyahSelect(ayah, feature)}
              className="w-full text-right bg-white dark:bg-zinc-800/60 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700/50 shadow-sm transition-all duration-200 hover:border-blue-400/50 hover:shadow-md hover:-translate-y-0.5"
            >
              <p 
                className="font-uthmani font-bold text-zinc-900 dark:text-zinc-100 text-center leading-relaxed"
                style={{ fontSize: `${ayahFontSize}px` }}
              >
                 {ayah.text}
                <span 
                  className="inline-flex items-center justify-center bg-zinc-200/70 dark:bg-zinc-700/70 border border-zinc-300 dark:border-zinc-600 rounded-full text-zinc-600 dark:text-zinc-300 mx-2 font-mono font-bold select-none"
                  style={{
                    width: `${ayahFontSize * 1.5}px`,
                    height: `${ayahFontSize * 1.5}px`,
                    fontSize: `${Math.max(10, ayahFontSize * 0.55)}px`
                  }}
                  aria-label={`الآية ${ayah.ayah_number}`}
                >
                    {ayah.ayah_number}
                </span>
              </p>
              
              <hr className="border-zinc-200 dark:border-zinc-700 my-4" />

              <div
                className="mt-3 text-zinc-700 dark:text-zinc-300 quran-content"
                style={{ fontSize: `${contentFontSize}px`, lineHeight: '1.8' }}
              >
                  {renderContent(ayah)}
              </div>
            </button>
          ))}
        </div>
      );
    }
    return (
       <div className="text-center p-8 text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-800/50 rounded-xl">
          <i className="fas fa-exclamation-circle fa-3x mb-4"></i>
          <p className="font-cairo text-base lg:text-xl">لا توجد بيانات لهذه الصفحة</p>
          <p className="text-xs lg:text-base mt-1 font-rubik">قد تكون بيانات هذه الصفحة غير متوفرة حالياً.</p>
      </div>
    );
  };

  const FONT_STEP = 1;
  const MIN_FONT_SIZE = 10;
  const MAX_AYAH_FONT_SIZE = 40;
  const MAX_CONTENT_FONT_SIZE = 30;

  const changeAyahFont = (amount: number) => {
    setAyahFontSize(prev => Math.max(MIN_FONT_SIZE, Math.min(MAX_AYAH_FONT_SIZE, prev + amount)));
  };

  const changeContentFont = (amount: number) => {
    setContentFontSize(prev => Math.max(MIN_FONT_SIZE, Math.min(MAX_CONTENT_FONT_SIZE, prev + amount)));
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-3xl lg:max-w-4xl max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-3 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h3 className="font-cairo text-base sm:text-lg lg:text-xl text-zinc-900 dark:text-zinc-100 truncate">{title} - صفحة {currentPage}</h3>
          <div className="flex items-center gap-1 sm:gap-2">
            <button 
              onClick={onSharePage}
              className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              aria-label="مشاركة" title="مشاركة"
            >
              <i className="fas fa-share-alt text-lg"></i>
            </button>
            {feature && (
              <button 
                onClick={() => onToggleFavorite('page_feature', currentPage, feature)}
                className={`w-9 h-9 flex items-center justify-center rounded-full hover:bg-yellow-400/20 transition-colors ${isCurrentlyFavorited ? 'text-yellow-400' : 'text-zinc-400 hover:text-yellow-400'}`}
                aria-label="إضافة للمفضلة"
                title="إضافة للمفضلة"
              >
                <i className={`${isCurrentlyFavorited ? 'fas' : 'far'} fa-star text-lg`}></i>
              </button>
            )}
            <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-red-500 dark:hover:text-red-400 transition-colors" aria-label="إغلاق">
              <i className="fas fa-times fa-lg"></i>
            </button>
          </div>
        </header>
        
        <div className="p-4 sm:p-6 overflow-y-auto bg-zinc-50 dark:bg-zinc-900/50 custom-scrollbar">
           {renderModalContent()}
        </div>

        {/* Mobile Footer */}
        <footer className="p-2 border-t border-zinc-300 dark:border-zinc-700 flex-shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm flex sm:hidden items-center justify-center gap-3">
          <FontButton onClick={() => changeContentFont(-FONT_STEP)} title="تصغير خط المحتوى">-</FontButton>
          <NavButton onClick={onPrevPage} disabled={currentPage <= 1} title="الصفحة السابقة">
              <i className="fas fa-chevron-right text-base"></i>
          </NavButton>
          <NavButton onClick={onReturnToFeatures} title="العودة للخدمات">
              <i className="fas fa-th-large text-lg"></i>
          </NavButton>
          <NavButton onClick={onNextPage} disabled={currentPage >= totalPages} title="الصفحة التالية">
              <i className="fas fa-chevron-left text-base"></i>
          </NavButton>
          <FontButton onClick={() => changeContentFont(FONT_STEP)} title="تكبير خط المحتوى">+</FontButton>
        </footer>

        {/* Desktop Footer */}
        <footer className="p-2 border-t border-zinc-300 dark:border-zinc-700 flex-shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm hidden sm:flex items-center justify-between gap-4 px-4">
            <div className="flex items-center gap-2">
                <span className="font-cairo text-xs text-zinc-700 dark:text-zinc-300 font-semibold">الآية</span>
                <FontButton onClick={() => changeAyahFont(-FONT_STEP)} title="تصغير خط الآية">-</FontButton>
                <FontButton onClick={() => changeAyahFont(FONT_STEP)} title="تكبير خط الآية">+</FontButton>
            </div>
            <div className="flex items-center gap-2">
                <NavButton onClick={onPrevPage} disabled={currentPage <= 1} title="الصفحة السابقة">
                    <i className="fas fa-chevron-right text-base"></i>
                </NavButton>
                <NavButton onClick={onReturnToFeatures} title="العودة للخدمات">
                    <i className="fas fa-th-large text-lg"></i>
                </NavButton>
                <NavButton onClick={onNextPage} disabled={currentPage >= totalPages} title="الصفحة التالية">
                    <i className="fas fa-chevron-left text-base"></i>
                </NavButton>
            </div>
            <div className="flex items-center gap-2">
                <span className="font-cairo text-xs text-zinc-700 dark:text-zinc-300 font-semibold">المحتوى</span>
                <FontButton onClick={() => changeContentFont(-FONT_STEP)} title="تصغير خط المحتوى">-</FontButton>
                <FontButton onClick={() => changeContentFont(FONT_STEP)} title="تكبير خط المحتوى">+</FontButton>
            </div>
        </footer>
      </div>
    </div>
  );
};