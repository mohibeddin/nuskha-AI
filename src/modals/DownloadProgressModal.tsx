import React, { useState, useEffect } from 'react';
import type { DownloadStatus } from '../types';

// مصفوفة من الرسائل التشجيعية التي تظهر بشكل متناوب أثناء التحميل
const messages = [
  '﴿ فَاصْبِرْ صَبْرًا جَمِيلًا ﴾',
  'سبحان الله وبحمده، سبحان الله العظيم',
  'جاري تجهيز المصحف الشريف...',
  'تحميل الخطوط والصور اللازمة...',
  'لا حول ولا قوة إلا بالله',
  'لحظات قليلة وينتهي التحميل بإذن الله...',
  'اللهم علمنا ما ينفعنا، وانفعنا بما علمتنا',
];

/**
 * @component DownloadProgressModal
 * @description نافذة منبثقة تعرض تقدم عملية تحميل بيانات التطبيق للاستخدام دون اتصال بالإنترنت.
 * @param {object} props - الخصائص.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onCancel - دالة لإلغاء عملية التحميل.
 * @param {number} props.progress - نسبة التقدم (0-100).
 * @param {string} props.statusText - نص يصف حالة التحميل الحالية.
 * @param {DownloadStatus} props.status - الحالة الحالية لعملية التحميل.
 */
export const DownloadProgressModal: React.FC<{
  isOpen: boolean;
  onCancel: () => void;
  progress: number;
  statusText: string;
  status: DownloadStatus;
  stageName?: string;
  fileProgress?: { name: string; percent: number } | null;
}> = ({ isOpen, onCancel, progress, statusText, status, stageName, fileProgress }) => {
  // حالة لتتبع الرسالة التشجيعية الحالية
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  // تأثير (Effect) لتبديل الرسائل بشكل دوري
  useEffect(() => {
    if (isOpen) {
      const interval = setInterval(() => {
        setCurrentMessageIndex(prevIndex => (prevIndex + 1) % messages.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isPreparing = status === 'preparing';
  // تحديد ما إذا كانت المرحلة الحالية هي تحميل الملفات الكبيرة لإضافة تأثير النبض
  const isLargeFileDownload = status === 'downloading' && (stageName?.includes('البيانات الأساسية') ?? false);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-zinc-300 dark:border-zinc-700">
        <h3 className="font-cairo text-lg mb-2 text-center text-zinc-900 dark:text-zinc-100">
          {stageName || (isPreparing ? 'التحضير للتحميل' : 'تحميل بيانات التطبيق')}
        </h3>
        <p className="text-center text-zinc-600 dark:text-zinc-400 font-rubik text-sm mb-4 h-5">
          {/* نص مبسط لإخفاء التفاصيل التقنية */}
          {isPreparing ? 'جاري فحص الملفات...' : 'التقدم الإجمالي: ' + statusText}
        </p>
        
        {/* شريط التقدم */}
        <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-4 overflow-hidden relative">
          {isPreparing ? (
            // شريط متحرك أثناء التحضير
            <div className="bg-blue-500 h-full w-full animate-pulse"></div>
          ) : (
            // شريط التقدم الفعلي
            <>
              <div
                className={`bg-blue-600 h-4 rounded-full transition-all duration-150 ease-linear ${isLargeFileDownload ? 'animate-pulse-slow' : ''}`}
                style={{ width: `${progress}%` }}
              ></div>
               <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white mix-blend-lighten">
                 {Math.round(progress) || 0}%
               </span>
            </>
          )}
        </div>
        
        {/* عرض الرسائل التشجيعية */}
        <div className="mt-5 text-center h-12 flex items-center justify-center">
          <p className="font-cairo text-zinc-700 dark:text-zinc-300 transition-opacity duration-500">
            {messages[currentMessageIndex]}
          </p>
        </div>

        {/* زر الإلغاء */}
        <div className="mt-4 flex justify-center">
          <button
            onClick={onCancel}
            className="px-8 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors font-cairo font-semibold"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
};