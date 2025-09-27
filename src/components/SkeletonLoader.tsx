import React from 'react';

/**
 * @component SkeletonLine
 * @description مكون أساسي لرسم خط أو مستطيل رمادي متحرك، يستخدم كأساس لبناء هياكل التحميل الأخرى.
 */
const SkeletonLine: React.FC<{ width?: string; height?: string; className?: string }> = ({ width = '100%', height = '1rem', className = '' }) => (
    <div
        className={`bg-zinc-200 dark:bg-zinc-700/50 rounded-md animate-pulse ${className}`}
        style={{ width, height }}
    ></div>
);

/**
 * @component SkeletonAyah
 * @description هيكل تحميل وهمي يحاكي شكل آية قرآنية.
 */
const SkeletonAyah: React.FC<{ fontSize?: number }> = ({ fontSize = 1.75 }) => (
    <div className="flex flex-col items-center">
        <SkeletonLine width="80%" height={`${fontSize}rem`} />
        <SkeletonLine width="60%" height={`${fontSize}rem`} className="mt-2" />
    </div>
);

/**
 * @component SkeletonContent
 * @description هيكل تحميل وهمي يحاكي شكل فقرة نصية.
 */
const SkeletonContent: React.FC = () => (
    <div className="space-y-2.5">
        <SkeletonLine width="95%" />
        <SkeletonLine width="90%" />
        <SkeletonLine width="80%" />
    </div>
);

/**
 * @component SkeletonCard
 * @description هيكل تحميل وهمي يحاكي شكل بطاقة تحتوي على آية ومحتوى.
 */
const SkeletonCard: React.FC<{ showAyah?: boolean }> = ({ showAyah = true }) => (
    <div className="bg-white dark:bg-zinc-800/60 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700/50">
        {showAyah && <SkeletonAyah />}
        {showAyah && <hr className="border-transparent my-4" />}
        <SkeletonContent />
    </div>
);

/**
 * @component SkeletonList
 * @description يعرض قائمة من بطاقات التحميل الوهمية.
 */
export const SkeletonList: React.FC<{ count?: number, showAyah?: boolean }> = ({ count = 3, showAyah = true }) => (
    <div className="space-y-8">
        {[...Array(count)].map((_, i) => (
            <SkeletonCard key={i} showAyah={showAyah} />
        ))}
    </div>
);

/**
 * @component SkeletonBenefit
 * @description هيكل تحميل وهمي يحاكي شكل عنصر في قائمة الفوائد.
 */
const SkeletonBenefit: React.FC = () => (
    <div className="flex items-start gap-3 p-4 bg-white dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700/50">
        <SkeletonLine width="1rem" height="1rem" className="rounded-full mt-1 flex-shrink-0" />
        <div className="flex-1 space-y-2">
            <SkeletonLine width="90%" />
            <SkeletonLine width="70%" />
        </div>
    </div>
);

/**
 * @component SkeletonBenefitList
 * @description يعرض قائمة من هياكل التحميل الوهمية لقائمة الفوائد.
 */
export const SkeletonBenefitList: React.FC<{ count?: number }> = ({ count = 5 }) => (
    <div className="space-y-4">
        {[...Array(count)].map((_, i) => <SkeletonBenefit key={i} />)}
    </div>
);

/**
 * @component SkeletonSearchResult
 * @description هيكل تحميل وهمي يحاكي شكل عنصر في قائمة نتائج البحث.
 */
const SkeletonSearchResult: React.FC = () => (
    <div className="w-full text-right p-4 bg-white dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700/50">
        <div className="space-y-3">
            <SkeletonLine width="90%" height="1.5rem" />
            <SkeletonLine width="70%" height="1.5rem" />
        </div>
        <SkeletonLine width="40%" height="1rem" className="mt-4" />
    </div>
);

/**
 * @component SkeletonSearchList
 * @description يعرض قائمة من هياكل التحميل الوهمية لنتائج البحث.
 */
export const SkeletonSearchList: React.FC<{ count?: number }> = ({ count = 3 }) => (
    <div className="space-y-3">
        {[...Array(count)].map((_, i) => <SkeletonSearchResult key={i} />)}
    </div>
);
