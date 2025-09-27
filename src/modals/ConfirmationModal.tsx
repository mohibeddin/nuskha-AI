import React from 'react';

/**
 * @component ConfirmationModal
 * @description نافذة منبثقة عامة تستخدم لتأكيد الإجراءات الخطيرة التي لا يمكن التراجع عنها، مثل حذف البيانات أو إعادة تعيين التطبيق.
 * 
 * @param {object} props - الخصائص التي يستقبلها المكون.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة (عند النقر على "إلغاء" أو الخلفية).
 * @param {() => void} props.onConfirm - دالة يتم استدعاؤها عند تأكيد الإجراء.
 * @param {string} props.title - عنوان النافذة.
 * @param {string} props.message - رسالة التحذير التي تشرح الإجراء.
 * @param {string} [props.confirmText="نعم، تأكيد"] - النص الذي يظهر على زر التأكيد (اختياري).
 */
export const ConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
}> = ({ isOpen, onClose, onConfirm, title, message, confirmText = "نعم، تأكيد" }) => {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 bg-black/70 backdrop-blur-md ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div
        className={`relative z-50 w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}
        onClick={e => e.stopPropagation()} // منع إغلاق النافذة عند النقر بداخلها
      >
        {/* رأس النافذة */}
        <header className="flex items-center gap-3 p-4 border-b border-zinc-300 dark:border-zinc-700">
          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 flex-shrink-0">
            <i className="fas fa-exclamation-triangle text-red-600 dark:text-red-400 text-xl"></i>
          </div>
          <h2 className="text-base sm:text-lg font-cairo text-zinc-900 dark:text-white">{title}</h2>
        </header>

        {/* محتوى الرسالة */}
        <div className="p-5">
          <p className="font-rubik text-base leading-relaxed text-zinc-600 dark:text-zinc-300">{message}</p>
        </div>

        {/* تذييل النافذة مع أزرار التحكم */}
        <footer className="flex justify-end gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-200 dark:border-zinc-700/50">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-zinc-700 dark:text-zinc-200 bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors font-cairo font-semibold"
          >
            إلغاء
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors font-cairo font-semibold"
          >
            {confirmText}
          </button>
        </footer>
      </div>
    </div>
  );
};
