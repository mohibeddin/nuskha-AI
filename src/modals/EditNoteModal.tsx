import React, { useState, useEffect, useRef } from 'react';
import type { Note } from '../types';

/**
 * @component EditNoteModal
 * @description نافذة منبثقة تسمح للمستخدم بتعديل محتوى خاطرة موجودة.
 * @param {object} props - الخصائص التي يستقبلها المكون.
 * @param {Note | null} props.note - الخاطرة المراد تعديلها. إذا كانت `null`، تكون النافذة مغلقة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة.
 * @param {(id: number, newContent: string) => void} props.onSave - دالة لحفظ التغييرات على الخاطرة.
 */
export const EditNoteModal: React.FC<{
  note: Note | null;
  onClose: () => void;
  onSave: (id: number, newContent: string) => void;
}> = ({ note, onClose, onSave }) => {
  // حالة محلية لتخزين محتوى الخاطرة أثناء التعديل
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // تأثير (Effect) لتحديث المحتوى والتركيز على حقل النص عند فتح النافذة
  useEffect(() => {
    if (note) {
      setContent(note.content);
      // التركيز التلقائي على حقل النص على الأجهزة غير المعتمدة على اللمس (مثل الحواسيب المكتبية)
      const isTouchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      if (!isTouchDevice) {
        setTimeout(() => textareaRef.current?.focus(), 100);
      }
    }
  }, [note]);

  // تحديد ما إذا كانت النافذة مفتوحة بناءً على وجود خاطرة
  const isOpen = !!note;

  // لا تقم بعرض أي شيء إذا كانت النافذة مغلقة
  if (!isOpen) return null;

  // دالة لمعالجة عملية الحفظ
  const handleSave = () => {
    // التأكد من أن المحتوى ليس فارغًا قبل الحفظ
    if (content.trim()) {
      onSave(note.id, content.trim());
    }
  };

  return (
    // حاوية النافذة المنبثقة مع خلفية معتمة
    <div className={`fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}>
      <div
        className={`bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-lg flex flex-col border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}
        onClick={e => e.stopPropagation()} // منع إغلاق النافذة عند النقر بداخلها
      >
        {/* رأس النافذة */}
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700">
          <h3 className="font-cairo text-base sm:text-lg text-zinc-900 dark:text-zinc-100">تعديل الخاطرة</h3>
          <button onClick={onClose} className="text-zinc-500 dark:text-zinc-400 hover:text-red-500"><i className="fas fa-times"></i></button>
        </header>
        
        {/* محتوى النافذة */}
        <div className="p-5 space-y-4">
          <p className="font-cairo text-sm text-blue-600 dark:text-blue-400 text-center">
            سورة {note.suraName} - صفحة {note.page}
          </p>
          <textarea
            ref={textareaRef}
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={10}
            className="w-full bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white p-3 rounded-lg border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-rubik text-sm custom-scrollbar"
          />
        </div>
        
        {/* تذييل النافذة مع أزرار التحكم */}
        <footer className="p-4 flex justify-end gap-3 border-t border-zinc-300 dark:border-zinc-700">
          <button onClick={onClose} className="flex items-center gap-2 px-5 py-2 rounded-lg text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors font-cairo">
            <i className="fas fa-times"></i>
            <span>إلغاء</span>
          </button>
          <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-cairo">
            <i className="fas fa-save"></i>
            <span>حفظ التغييرات</span>
          </button>
        </footer>
      </div>
    </div>
  );
};