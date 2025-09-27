import React from 'react';
import type { Feature } from '../types';

/**
 * @component FeatureCard
 * @description مكون بطاقة لعرض خدمة واحدة قابلة للنقر.
 * @deprecated هذا المكون لم يعد مستخدماً بشكل مباشر في الواجهة الرئيسية، تم استبداله بـ `FeaturesModal`.
 */
const FeatureCard: React.FC<{
  onClick: () => void;
  icon: string;
  iconClasses: string;
  title: string;
}> = ({ onClick, icon, iconClasses, title }) => (
  <button
    onClick={onClick}
    className={`
      group flex flex-col items-center justify-center gap-2 p-3
      bg-zinc-50 dark:bg-zinc-800/50
      border border-zinc-200 dark:border-zinc-700/50
      rounded-xl text-zinc-800 dark:text-zinc-200
      transition-all duration-200
      hover:bg-white dark:hover:bg-zinc-800 hover:border-blue-400/50 hover:shadow-lg hover:-translate-y-1
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
    `}
  >
    <i className={`fas ${icon} fa-2x ${iconClasses} transition-transform group-hover:scale-110`}></i>
    <span className="font-cairo text-sm lg:text-base text-center font-semibold">{title}</span>
  </button>
);

/**
 * @component PageFeatures
 * @description مكون لعرض شبكة من الخدمات المتاحة للصفحة.
 * @deprecated هذا المكون لم يعد مستخدماً بشكل مباشر في الواجهة الرئيسية، تم استبداله بـ `FeaturesModal`
 * الذي يوفر تجربة أفضل كواجهة منبثقة.
 * 
 * @param {object} props - الخصائص.
 * @param {(feature: Feature) => void} props.onSelect - دالة يتم استدعاؤها عند اختيار خدمة.
 */
export const PageFeatures: React.FC<{
  onSelect: (feature: Feature) => void;
}> = ({ onSelect }) => {
  return (
    <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 flex-shrink-0">
        <div className="grid grid-cols-4 gap-2">
            <FeatureCard onClick={() => onSelect('listen')} icon="fa-play-circle" iconClasses="text-green-500" title="استماع" />
            <FeatureCard onClick={() => onSelect('tafsir_simple')} icon="fa-book-open" iconClasses="text-blue-500" title="التفسير الميسر" />
            <FeatureCard onClick={() => onSelect('word_meanings')} icon="fa-lightbulb" iconClasses="text-yellow-500" title="معاني الكلمات" />
            <FeatureCard onClick={() => onSelect('page_benefits')} icon="fa-seedling" iconClasses="text-teal-500" title="الفوائد والإرشادات" />
            <FeatureCard onClick={() => onSelect('tadabburat')} icon="fa-comment-dots" iconClasses="text-cyan-500" title="خواطر وتدبرات" />
            <FeatureCard onClick={() => onSelect('tafsir_detailed')} icon="fa-book" iconClasses="text-indigo-500" title="تفسير السعدي" />
            <FeatureCard onClick={() => onSelect('tajweed')} icon="fa-graduation-cap" iconClasses="text-orange-500" title="أحكام التجويد" />
            <FeatureCard onClick={() => onSelect('translation_en')} icon="fa-globe" iconClasses="text-purple-500" title="English Translation" />
        </div>
    </div>
  );
};
