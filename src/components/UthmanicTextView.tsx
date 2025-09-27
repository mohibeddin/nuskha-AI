import React, { useEffect } from 'react';
import { type AyahData } from '../data/quran-data';
import { SkeletonList } from './SkeletonLoader';

/**
 * @component UthmanicTextView
 * @description مكون متخصص لعرض النص القرآني بالرسم العثماني.
 * يستخدم لعرض الآيات في نافذة "القرآن الكريم" وفي لوحة العرض على أجهزة الكمبيوتر.
 * 
 * @param {object} props - الخصائص.
 * @param {number} props.currentPage - رقم الصفحة الحالية.
 * @param {(ayah: AyahData) => void} props.onAyahClick - دالة يتم استدعاؤها عند النقر على آية.
 * @param {number} [props.fontSize=32] - حجم خط الآيات (اختياري).
 * @param {AyahData[]} props.ayahsForPage - مصفوفة بيانات الآيات للصفحة الحالية.
 * @param {boolean} props.isLoading - حالة ما إذا كانت البيانات قيد التحميل.
 * @param {boolean} props.error - حالة وجود خطأ في تحميل البيانات.
 * @param {number | null} [props.scrollToAyahId] - معرّف الآية التي يجب التمرير إليها.
 * @param {() => void} [props.onScrolledToAyah] - دالة يتم استدعاؤها بعد إتمام التمرير.
 */
export const UthmanicTextView: React.FC<{
  currentPage: number;
  onAyahClick: (ayah: AyahData) => void;
  fontSize?: number;
  ayahsForPage: AyahData[];
  isLoading: boolean;
  error: boolean;
  scrollToAyahId?: number | null;
  onScrolledToAyah?: () => void;
}> = ({ currentPage, onAyahClick, fontSize = 32, ayahsForPage, isLoading, error, scrollToAyahId, onScrolledToAyah }) => {
    
    useEffect(() => {
        if (!scrollToAyahId || isLoading || !onScrolledToAyah) return;
        const timer = setTimeout(() => {
            const element = document.getElementById(`quran-text-view-ayah-${scrollToAyahId}`);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                element.classList.add('highlight-scroll');
                setTimeout(() => element.classList.remove('highlight-scroll'), 1500);
            }
            onScrolledToAyah();
        }, 150);
        return () => clearTimeout(timer);
    }, [scrollToAyahId, isLoading, onScrolledToAyah, ayahsForPage]);

    // عرض هيكل التحميل الوهمي أثناء انتظار البيانات
    if (isLoading) {
        return (
            <div className="p-4 lg:p-6">
                <SkeletonList count={2} showAyah={true} />
            </div>
        );
    }
    
    // عرض رسالة خطأ في حالة فشل التحميل
    if (error) {
        return (
            <div className="flex-grow flex items-center justify-center text-center text-red-500 p-4 font-cairo h-full">
                <p>حدث خطأ أثناء تحميل النص القرآني.</p>
            </div>
        );
    }
    
    // عرض رسالة في حالة عدم وجود آيات للصفحة
    if (ayahsForPage.length === 0) {
         return (
            <div className="flex-grow flex items-center justify-center text-center text-zinc-500 p-4 font-cairo h-full">
                <p>لا يوجد نص قرآني لهذه الصفحة.</p>
            </div>
        );
    }

    // عرض الآيات
    return (
        <div className="flex-grow bg-white dark:bg-black">
            <div className="space-y-1 p-4 lg:p-6">
                {ayahsForPage.map((ayah) => (
                    <div 
                        key={ayah.id}
                        id={`quran-text-view-ayah-${ayah.id}`}
                        onClick={() => onAyahClick(ayah)}
                        className="p-3 rounded-lg transition-colors duration-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 cursor-pointer"
                        title={`${ayah.sura_name_ar}: ${ayah.ayah_number}`}
                    >
                      <p 
                        className="font-uthmani text-zinc-900 dark:text-zinc-100 text-center leading-loose"
                        style={{ fontSize: `${fontSize}px` }}
                      >
                        {ayah.text}
                        {/* عرض رقم الآية داخل دائرة */}
                        <span 
                          className="inline-flex items-center justify-center bg-zinc-200/70 dark:bg-zinc-700/70 border border-zinc-300 dark:border-zinc-600 rounded-full text-zinc-600 dark:text-zinc-300 mx-2 font-mono font-bold select-none align-middle"
                          style={{
                            width: `${fontSize * 1.4}px`,
                            height: `${fontSize * 1.4}px`,
                            fontSize: `${Math.max(12, fontSize * 0.55)}px`
                          }}
                        >
                            {ayah.ayah_number}
                        </span>
                      </p>
                    </div>
                ))}
            </div>
        </div>
    );
};