import React from 'react';
import type { Feature } from '../types';

/**
 * @component FeatureButton
 * @description مكون زر موحد لخدمات الصفحة.
 */
const FeatureButton: React.FC<{
  onClick: () => void;
  icon: string;
  iconClasses: string;
  title: string;
  isAI?: boolean;
}> = ({ onClick, icon, iconClasses, title, isAI = false }) => (
    <button
      onClick={onClick}
      className={`group w-full flex flex-col items-center justify-center gap-2 p-3 h-20 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-xl text-zinc-800 dark:text-zinc-200 transition-all duration-200 hover:bg-white dark:hover:bg-zinc-800 hover:border-blue-400/50 hover:shadow-lg hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
    >
      <i className={`fas ${icon} fa-2x ${iconClasses} transition-transform group-hover:scale-110`}></i>
      <span className="font-cairo text-xs text-center font-semibold flex items-center gap-1.5 whitespace-nowrap">
        {title}
        {isAI && <span className="text-[9px] font-mono font-bold bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 px-1 py-0.5 rounded-full">AI</span>}
      </span>
    </button>
);

/**
 * @component FeaturesModal
 * @description نافذة منبثقة تعرض شبكة من الخدمات المتاحة للصفحة الحالية.
 * @param {object} props - الخصائص.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة.
 * @param {(feature: Feature) => void} props.onSelectFeature - دالة يتم استدعاؤها عند اختيار خدمة.
 * @param {boolean} props.isAiFeaturesEnabled - لتحديد ما إذا كانت ميزات الذكاء الاصطناعي مفعلة.
 */
export const FeaturesModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSelectFeature: (feature: Feature) => void;
  isAiFeaturesEnabled: boolean;
}> = ({ isOpen, onClose, onSelectFeature, isAiFeaturesEnabled }) => {
  if (!isOpen) return null;

  // دالة لمعالجة اختيار خدمة وإغلاق النافذة
  const handleSelect = (feature: Feature) => {
    onSelectFeature(feature);
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
      <div
        className={`relative z-50 w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl transition-all duration-300 ease-in-out border border-zinc-300 dark:border-zinc-700 features-modal-landscape-width ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-3 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h2 className="text-base sm:text-lg font-cairo text-zinc-900 dark:text-white truncate">خدمات الصفحة</h2>
          <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
            <i className="fas fa-times fa-lg"></i>
          </button>
        </header>

        {/* شبكة عرض الخدمات */}
        <div className="p-4">
          <div className="grid gap-3 features-grid">
            {/* الخدمات الأساسية */}
            <FeatureButton onClick={() => handleSelect('quran_text')} icon="fa-quran" iconClasses="text-green-500" title="القرآن الكريم" />
            <FeatureButton onClick={() => handleSelect('word_meanings')} icon="fa-lightbulb" iconClasses="text-yellow-500" title="معاني الكلمات" />
            <FeatureButton onClick={() => handleSelect('tafsir_simple')} icon="fa-book-open" iconClasses="text-blue-500" title="التفسير الميسر" />
            <FeatureButton onClick={() => handleSelect('tafsir_detailed')} icon="fa-book" iconClasses="text-indigo-500" title="تفسير السعدي" />
            <FeatureButton onClick={() => handleSelect('page_benefits')} icon="fa-seedling" iconClasses="text-teal-500" title="الفوائد والإرشادات" />
            <FeatureButton onClick={() => handleSelect('tajweed')} icon="fa-graduation-cap" iconClasses="text-orange-500" title="أحكام التجويد" />
            <FeatureButton onClick={() => handleSelect('translation_en')} icon="fa-globe" iconClasses="text-purple-500" title="English Translation" />
            <FeatureButton onClick={() => handleSelect('tadabburat')} icon="fa-comment-dots" iconClasses="text-cyan-500" title="خواطر وتدبرات" />
            
            {/* خدمة المراجعة - عرض مشروط */}
            {isAiFeaturesEnabled ? (
                <FeatureButton onClick={() => handleSelect('review')} icon="fa-puzzle-piece" iconClasses="text-blue-500" title="مراجعة الحفظ" />
            ) : (
                <div className="col-span-2 review-button-wrapper">
                     <FeatureButton onClick={() => handleSelect('review')} icon="fa-puzzle-piece" iconClasses="text-blue-500" title="مراجعة الحفظ" />
                </div>
            )}

            {/* خدمات الذكاء الاصطناعي (تظهر بشكل شرطي) */}
            {isAiFeaturesEnabled && (
                <>
                    <FeatureButton onClick={() => handleSelect('ai_summary')} icon="fa-brain" iconClasses="text-purple-500" title="ملخص الصفحة" isAI />
                    <FeatureButton onClick={() => handleSelect('ai_page_study')} icon="fa-microscope" iconClasses="text-purple-500" title="تدارس الصفحة" isAI />
                    <FeatureButton onClick={() => handleSelect('riwayah_comparison')} icon="fa-balance-scale" iconClasses="text-purple-500" title="مقارنة الروايات" isAI />
                </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};