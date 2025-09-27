

import React from 'react';
import type { Feature } from '../types';

const FeatureButton: React.FC<{
  onClick: () => void;
  icon: string;
  iconClasses: string;
  title: string;
}> = ({ onClick, icon, iconClasses, title }) => (
    <button
      onClick={onClick}
      className={`group w-full flex flex-col items-center justify-center gap-2 p-3 h-20 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-xl text-zinc-800 dark:text-zinc-200 transition-all duration-200 hover:bg-white dark:hover:bg-zinc-800 hover:border-blue-400/50 hover:shadow-lg hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
    >
      <i className={`fas ${icon} fa-2x ${iconClasses} transition-transform group-hover:scale-110`}></i>
      <span className="font-cairo text-xs text-center font-semibold">{title}</span>
    </button>
);

const FullWidthAIButton: React.FC<{
  onClick: () => void;
  icon: string;
  iconClasses: string;
  title: string;
  color: 'purple';
}> = ({ onClick, icon, iconClasses, title, color }) => {
    const colorClasses = {
        purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800/50 text-purple-800 dark:text-purple-200 hover:bg-white dark:hover:bg-purple-900/30 hover:border-purple-400/50',
    };

    return (
        <button
            onClick={onClick}
            className={`col-span-2 group w-full flex items-center justify-center text-center gap-4 p-3 h-16 rounded-xl transition-all duration-200 hover:shadow-lg hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 border ${colorClasses[color]}`}
        >
            <i className={`fas ${icon} fa-2x ${iconClasses} transition-transform group-hover:scale-110`}></i>
            <span className="font-cairo text-sm font-bold flex items-center gap-2">
                {title}
                <span className="text-[10px] font-mono font-bold bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 px-1.5 py-0.5 rounded-full">AI</span>
            </span>
        </button>
    );
};


export const FeaturesModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSelectFeature: (feature: Feature) => void;
  isAiFeaturesEnabled: boolean;
}> = ({ isOpen, onClose, onSelectFeature, isAiFeaturesEnabled }) => {
  if (!isOpen) return null;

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
        className={`relative z-50 w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl transition-all duration-300 ease-in-out border border-zinc-300 dark:border-zinc-700 ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h2 className="text-lg font-cairo text-zinc-900 dark:text-white">خدمات الصفحة</h2>
          <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
            <i className="fas fa-times fa-lg"></i>
          </button>
        </header>

        <div className="p-4">
          <div className="grid grid-cols-2 gap-3">
            <FeatureButton onClick={() => handleSelect('quran_text')} icon="fa-quran" iconClasses="text-green-500" title="القرآن الكريم" />
            <FeatureButton onClick={() => handleSelect('word_meanings')} icon="fa-lightbulb" iconClasses="text-yellow-500" title="معاني الكلمات" />

            <FeatureButton onClick={() => handleSelect('tafsir_simple')} icon="fa-book-open" iconClasses="text-blue-500" title="التفسير الميسر" />
            <FeatureButton onClick={() => handleSelect('tafsir_detailed')} icon="fa-book" iconClasses="text-indigo-500" title="تفسير السعدي" />
            
            <FeatureButton onClick={() => handleSelect('page_benefits')} icon="fa-seedling" iconClasses="text-teal-500" title="الفوائد والإرشادات" />
            <FeatureButton onClick={() => handleSelect('tajweed')} icon="fa-graduation-cap" iconClasses="text-orange-500" title="أحكام التجويد" />
            
            <FeatureButton onClick={() => handleSelect('translation_en')} icon="fa-globe" iconClasses="text-purple-500" title="English Translation" />
            <FeatureButton onClick={() => handleSelect('tadabburat')} icon="fa-comment-dots" iconClasses="text-cyan-500" title="خواطر وتدبرات" />
            
            {isAiFeaturesEnabled && (
                <div className="col-span-2 space-y-3 mt-2">
                    <FullWidthAIButton onClick={() => handleSelect('ai_summary')} icon="fa-brain" iconClasses="text-purple-500" title="ملخص الصفحة" color="purple" />
                    <FullWidthAIButton onClick={() => handleSelect('ai_page_study')} icon="fa-microscope" iconClasses="text-purple-500" title="تدارس الصفحة" color="purple" />
                    <FullWidthAIButton onClick={() => handleSelect('riwayah_comparison')} icon="fa-balance-scale" iconClasses="text-purple-500" title="مقارنة الروايات" color="purple" />
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};