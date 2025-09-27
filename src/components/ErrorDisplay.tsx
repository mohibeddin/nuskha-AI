import React from 'react';

/**
 * @component ErrorDisplay
 * @description مكون لعرض رسالة خطأ واضحة للمستخدم عندما يفشل تحميل صفحة المصحف.
 * @param {object} props - الخصائص التي يستقبلها المكون.
 * @param {number} props.page - رقم الصفحة التي فشل تحميلها.
 * @param {() => void} props.onRetry - دالة يتم استدعاؤها عند الضغط على زر "إعادة المحاولة".
 */
export const ErrorDisplay: React.FC<{ page: number; onRetry: () => void; }> = ({ page, onRetry }) => (
  <div className="flex flex-col items-center justify-center h-full w-full text-center text-red-500 p-4">
    <i className="fas fa-exclamation-triangle fa-3x mb-4"></i>
    <h3 className="text-xl font-bold font-cairo">حدث خطأ</h3>
    <p className="font-rubik">لم نتمكن من تحميل الصفحة رقم {page}.</p>
    <p className="font-rubik text-sm text-zinc-500 dark:text-zinc-400 mt-2">الرجاء التحقق من اتصالك بالإنترنت.</p>
    <button
      onClick={onRetry}
      className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-cairo"
    >
      إعادة المحاولة
    </button>
  </div>
);
