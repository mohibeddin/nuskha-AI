import React, { useState, useEffect, useRef } from 'react';
import type { Note } from '../types';

/**
 * @component NotesModal
 * @description نافذة منبثقة لإدارة خواطر المستخدم. تتيح إضافة خاطرة جديدة على الصفحة الحالية،
 * وعرض قائمة بجميع الخواطر المحفوظة مع إمكانية تعديلها أو حذفها.
 * 
 * @param {object} props - الخصائص.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة.
 * @param {number} props.currentPage - رقم الصفحة الحالية.
 * @param {string | undefined} props.currentSuraName - اسم السورة الحالية.
 * @param {Note[]} props.notes - مصفوفة بجميع خواطر المستخدم.
 * @param {(content: string, page: number, suraName: string) => void} props.onAddNote - دالة لإضافة خاطرة جديدة.
 * @param {(note: Note) => void} props.onStartEdit - دالة لفتح نافذة تعديل الخاطرة.
 * @param {(id: number) => void} props.onDeleteNote - دالة لحذف خاطرة.
 * @param {(page: number) => void} props.onNavigate - دالة للانتقال إلى صفحة معينة.
 */
export const NotesModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  currentPage: number;
  currentSuraName: string | undefined;
  notes: Note[];
  onAddNote: (content: string, page: number, suraName: string) => void;
  onStartEdit: (note: Note) => void;
  onDeleteNote: (id: number) => void;
  onNavigate: (page: number) => void;
}> = ({ isOpen, onClose, currentPage, currentSuraName, notes, onAddNote, onStartEdit, onDeleteNote, onNavigate }) => {
  // حالة لإدارة التبويب النشط (إضافة أو عرض القائمة)
  const [activeTab, setActiveTab] = useState<'add' | 'list'>('add');
  // حالة لتخزين محتوى الخاطرة الجديدة
  const [newNoteContent, setNewNoteContent] = useState('');
  // حالة لتتبع الخاطرة التي يتم تأكيد حذفها
  const [noteToDelete, setNoteToDelete] = useState<number | null>(null);
  const addTextareaRef = useRef<HTMLTextAreaElement>(null);

  // تأثير لإعادة تعيين الحالات عند فتح النافذة والتركيز على حقل النص
  useEffect(() => {
    if (isOpen) {
      setActiveTab('add');
      setNewNoteContent('');
      setNoteToDelete(null); // إلغاء أي عملية حذف معلقة
      const isTouchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      if (!isTouchDevice) { // التركيز التلقائي على الأجهزة غير المعتمدة على اللمس
        setTimeout(() => addTextareaRef.current?.focus(), 100);
      }
    }
  }, [isOpen]);

  // دالة لمعالجة إرسال نموذج إضافة خاطرة جديدة
  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim() || !currentSuraName) return;
    onAddNote(newNoteContent, currentPage, currentSuraName);
    setNewNoteContent('');
    setActiveTab('list'); // الانتقال إلى قائمة الخواطر بعد الإضافة
  };
  
  // ترتيب الخواطر من الأحدث إلى الأقدم
  const sortedNotes = [...notes].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
      <div
        className={`relative z-50 w-full max-w-md max-h-[85vh] flex flex-col bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl text-zinc-800 dark:text-zinc-200 transition-all duration-300 ease-in-out border border-zinc-300 dark:border-zinc-700 ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}
        onClick={e => e.stopPropagation()}
      >
        {/* رأس النافذة */}
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h2 className="text-base sm:text-lg min-[900px]:text-xl font-cairo text-zinc-900 dark:text-white">خواطر وتأملات</h2>
          <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
            <i className="fas fa-times fa-lg"></i>
          </button>
        </header>

        {/* أزرار التبويبات */}
        <div className="flex border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <button onClick={() => setActiveTab('add')} className={`flex-1 p-4 font-cairo text-sm min-[900px]:text-base transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'add' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}>
              <i className="fas fa-plus-circle"></i>
              <span>إضافة خاطرة</span>
          </button>
          <button onClick={() => setActiveTab('list')} className={`flex-1 p-4 font-cairo text-sm min-[900px]:text-base transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'list' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}>
              <i className="fas fa-sticky-note"></i>
              <span>خواطري</span>
          </button>
        </div>

        {/* محتوى التبويبات */}
        <div className="overflow-y-auto p-4 custom-scrollbar">
          {/* تبويب إضافة خاطرة */}
          {activeTab === 'add' && (
            <form onSubmit={handleAddNoteSubmit} className="flex flex-col gap-4">
              <textarea
                ref={addTextareaRef}
                value={newNoteContent}
                onChange={e => setNewNoteContent(e.target.value)}
                placeholder={`اكتب تأملاتك حول الصفحة ${currentPage} (سورة ${currentSuraName || ''})`}
                rows={8}
                className="w-full bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white p-3 rounded-lg border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-rubik text-sm"
                required
              />
              <button type="submit" disabled={!newNoteContent.trim()} className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-zinc-400 dark:disabled:bg-zinc-600 disabled:cursor-not-allowed font-cairo flex items-center justify-center gap-2">
                <i className="fas fa-save"></i>
                <span>حفظ الخاطرة</span>
              </button>
            </form>
          )}

          {/* تبويب قائمة الخواطر */}
          {activeTab === 'list' && (
             <div className="space-y-4">
              {sortedNotes.length > 0 ? sortedNotes.map(note => (
                <div key={note.id} className="group p-4 bg-white dark:bg-zinc-800/50 rounded-xl transition-all duration-200 border border-zinc-200 dark:border-zinc-700/50 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600/50 flex items-start gap-4">
                    <button 
                        onClick={() => { if(noteToDelete !== note.id) { onNavigate(note.page); onClose(); } }}
                        className="flex-grow text-right space-y-2 cursor-pointer w-full"
                    >
                        <p className="font-rubik font-semibold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 leading-relaxed line-clamp-3">
                            {note.content}
                        </p>
                        <div className="flex items-center justify-center text-xs text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-200 dark:border-zinc-700/50">
                            <span className="font-rubik text-blue-600 dark:text-blue-400 font-medium">
                                <i className="fas fa-book-open ml-1"></i>
                                سورة {note.suraName}, ص {note.page}
                            </span>
                        </div>
                    </button>
                    
                    <div className="flex flex-col items-center gap-2 flex-shrink-0 border-r border-zinc-200 dark:border-zinc-700/50 pr-4">
                        {noteToDelete === note.id ? (
                            <>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); setNoteToDelete(null); }}
                                    className="w-9 h-9 flex items-center justify-center bg-red-600 text-white rounded-full hover:bg-red-700 transition-transform hover:scale-110"
                                    title="تأكيد الحذف"
                                >
                                    <i className="fas fa-check"></i>
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setNoteToDelete(null); }}
                                    className="w-9 h-9 flex items-center justify-center bg-zinc-200 dark:bg-zinc-600 text-zinc-800 dark:text-zinc-100 rounded-full hover:bg-zinc-300 dark:hover:bg-zinc-500 transition-transform hover:scale-110"
                                    title="إلغاء"
                                >
                                    <i className="fas fa-times"></i>
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onStartEdit(note); }}
                                    className="w-9 h-9 flex items-center justify-center bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 rounded-full hover:bg-blue-500/20 dark:hover:bg-blue-500/30 transition-transform hover:scale-110"
                                    title="تعديل"
                                >
                                    <i className="fas fa-pencil-alt text-sm"></i>
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setNoteToDelete(note.id); }}
                                    className="w-9 h-9 flex items-center justify-center bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400 rounded-full hover:bg-red-500/20 dark:hover:bg-red-500/30 transition-transform hover:scale-110"
                                    title="حذف"
                                >
                                    <i className="fas fa-trash-alt text-sm"></i>
                                </button>
                            </>
                        )}
                    </div>
                </div>
              )) : (
                // حالة عدم وجود خواطر
                <div className="text-center p-8 text-zinc-500 dark:text-zinc-400">
                  <i className="far fa-sticky-note fa-3x mb-4"></i>
                  <p className="font-cairo text-base min-[900px]:text-xl">لم تقم بتدوين أي خواطر بعد</p>
                  <p className="text-xs min-[900px]:text-sm mt-1">استخدم تبويب "إضافة خاطرة" لتبدأ.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};