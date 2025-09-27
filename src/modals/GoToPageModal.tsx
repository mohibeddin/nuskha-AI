import React, { useState, useEffect, FormEvent, useRef } from 'react';
import { TOTAL_PAGES } from '../constants';
import type { ToastType } from '../types';

/**
 * @component GoToPageModal
 * @description نافذة منبثقة بسيطة تتيح للمستخدم إدخال رقم صفحة والانتقال إليها مباشرة.
 * @param {object} props - الخصائص.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة.
 * @param {(page: number) => void} props.onGo - دالة للانتقال إلى الصفحة المحددة.
 * @param {(message: string, type?: ToastType) => void} props.showToast - دالة لإظهار تنبيه.
 */
export const GoToPageModal: React.FC<{
  isOpen: boolean; onClose: () => void; onGo: (page: number) => void; showToast: (message: string, type?: ToastType) => void;
}> = ({ isOpen, onClose, onGo, showToast }) => {
  // حالة لتخزين القيمة المدخلة في حقل رقم الصفحة
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // تأثير (Effect) للتركيز على حقل الإدخال ومسح القيمة عند فتح النافذة
  useEffect(() => {
    if (isOpen) {
      const isTouchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      if (!isTouchDevice) { // التركيز التلقائي على الأجهزة غير المعتمدة على اللمس
        setTimeout(() => inputRef.current?.focus(), 100);
      }
      setValue('');
    }
  }, [isOpen]);
  
  // دالة لمعالجة إرسال النموذج
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(value, 10);
    // التحقق من صحة الرقم المدخل وأنه ضمن نطاق الصفحات المتاح
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= TOTAL_PAGES) {
      onGo(pageNum);
    } else {
      showToast(`أدخل رقماً صالحاً بين 1 و ${TOTAL_PAGES}`, 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}>
      <div className={`bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-xs p-6 text-center border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`} onClick={e => e.stopPropagation()}>
        <h3 className="font-cairo text-base sm:text-lg mb-4 text-zinc-900 dark:text-zinc-100">الانتقال إلى صفحة</h3>
        <form onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="number"
            value={value}
            onChange={e => setValue(e.target.value)}
            className="w-full text-center bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white p-3 text-xl rounded-lg border border-zinc-300 dark:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="1" max={TOTAL_PAGES} aria-label="رقم الصفحة" placeholder="أدخل رقم الصفحة"
          />
          <button type="submit" className="w-full mt-4 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:ring-offset-zinc-900">اذهب</button>
        </form>
      </div>
    </div>
  );
};