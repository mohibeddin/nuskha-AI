import React from 'react';

/**
 * @component BigIconToast
 * @description مكون لعرض تنبيه كبير وواضح في منتصف الشاشة مع أيقونة بارزة.
 * يستخدم للتأكيدات المهمة مثل حفظ علامة مرجعية.
 * 
 * @param {object} props - الخصائص.
 * @param {boolean} props.show - حالة التحكم في ظهور وإخفاء التنبيه.
 * @param {string} props.message - الرسالة الرئيسية.
 * @param {string} [props.subMessage] - رسالة فرعية (اختيارية).
 * @param {string} props.icon - كلاس الأيقونة من Font Awesome (مثال: 'fas fa-bookmark').
 * @param {string} props.colorClass - كلاس اللون للأيقونة (مثال: 'text-yellow-400').
 */
export const BigIconToast: React.FC<{
  show: boolean;
  message: string;
  subMessage?: string;
  icon: string;
  colorClass: string;
}> = ({ show, message, subMessage, icon, colorClass }) => {
  return (
    <div
      className={`
        fixed inset-0 z-[100] flex items-center justify-center p-4
        transition-opacity duration-300 ease-in-out
        pointer-events-none
        ${show ? 'opacity-100' : 'opacity-0'}
      `}
      aria-live="assertive"
      aria-atomic="true"
    >
      <div
        className={`
          flex flex-col items-center justify-center gap-2
          py-8 px-10 rounded-2xl
          shadow-2xl
          bg-white/90 dark:bg-zinc-900/90
          backdrop-blur-lg
          border border-zinc-200 dark:border-zinc-700
          transition-all duration-300 ease-in-out
          ${show ? 'scale-100 opacity-100' : 'opacity-0'}
        `}
      >
        <i className={`${icon} fa-4x ${colorClass}`}></i>
        {subMessage && (
          <p className="font-cairo text-base text-zinc-600 dark:text-zinc-400 text-center mt-2">
            {subMessage}
          </p>
        )}
        <p className="font-cairo text-3xl font-bold text-zinc-900 dark:text-zinc-100 text-center -mt-1">
          {message}
        </p>
      </div>
    </div>
  );
};
