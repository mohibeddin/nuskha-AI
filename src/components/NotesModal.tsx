import React, { useState, useEffect, useRef } from 'react';
import type { Note } from '../types';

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
  const [activeTab, setActiveTab] = useState<'add' | 'list'>('add');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [noteToDelete, setNoteToDelete] = useState<number | null>(null);
  const addTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab('add');
      setNewNoteContent('');
      setNoteToDelete(null); // Reset pending deletion on modal open
      setTimeout(() => addTextareaRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim() || !currentSuraName) return;
    onAddNote(newNoteContent, currentPage, currentSuraName);
    setNewNoteContent('');
    setActiveTab('list');
  };
  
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
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h2 className="text-base sm:text-lg min-[900px]:text-xl font-cairo text-zinc-900 dark:text-white">خواطر وتأملات</h2>
          <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
            <i className="fas fa-times fa-lg"></i>
          </button>
        </header>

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

        <div className="overflow-y-auto p-4">
          {activeTab === 'add' && (
            <form onSubmit={handleAddNoteSubmit} className="flex flex-col gap-4">
              <textarea
                ref={addTextareaRef}
                value={newNoteContent}
                onChange={e => setNewNoteContent(e.target.value)}
                placeholder={`اكتب تأملاتك وخواطرك حول الصفحة ${currentPage} (سورة ${currentSuraName || ''})`}
                rows={8}
                className="w-full bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white p-3 rounded-lg border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-rubik text-sm custom-scrollbar"
                required
              />
              <button type="submit" disabled={!newNoteContent.trim()} className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-zinc-400 dark:disabled:bg-zinc-600 disabled:cursor-not-allowed font-cairo flex items-center justify-center gap-2">
                <i className="fas fa-save"></i>
                <span>حفظ الخاطرة</span>
              </button>
            </form>
          )}

          {activeTab === 'list' && (
             <div className="space-y-3">
              {sortedNotes.length > 0 ? sortedNotes.map(note => (
                <div key={note.id} className="p-3 bg-white dark:bg-zinc-800/50 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-700/50 hover:border-zinc-300 dark:hover:border-zinc-600">
                    <div className="flex items-start justify-between">
                        <button 
                          onClick={() => { if(noteToDelete !== note.id) {onNavigate(note.page); onClose();} }}
                          className="flex-grow text-right space-y-1.5 cursor-pointer"
                        >
                          <p className="font-rubik font-bold text-sm min-[900px]:text-base text-zinc-900 dark:text-zinc-100 truncate">
                            {note.content.substring(0, 25) + (note.content.length > 25 ? '...' : '')}
                          </p>
                          <p className="text-xs font-rubik text-blue-600 dark:text-blue-400">
                            سورة {note.suraName} - صفحة {note.page}
                          </p>
                        </button>
                        <div className="flex flex-col items-center justify-center gap-2 mr-3 flex-shrink-0 w-24">
                            {noteToDelete === note.id ? (
                                <>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); setNoteToDelete(null); }}
                                        className="w-full text-xs font-cairo px-2 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                                    >
                                        تأكيد الحذف
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setNoteToDelete(null); }}
                                        className="w-full text-xs font-cairo px-2 py-1.5 bg-zinc-200 dark:bg-zinc-600 text-zinc-800 dark:text-zinc-100 rounded-md hover:bg-zinc-300 dark:hover:bg-zinc-500 transition-colors"
                                    >
                                        إلغاء
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onStartEdit(note); }}
                                        className="w-full flex items-center justify-center gap-2 px-2 py-1.5 bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 rounded-md hover:bg-blue-500/20 dark:hover:bg-blue-500/30 transition-colors"
                                        aria-label="تعديل"
                                    >
                                        <i className="fas fa-pencil-alt text-xs"></i>
                                        <span className="text-xs font-cairo">تعديل</span>
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setNoteToDelete(note.id); }}
                                        className="w-full flex items-center justify-center gap-2 px-2 py-1.5 bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400 rounded-md hover:bg-red-500/20 dark:hover:bg-red-500/30 transition-colors"
                                        aria-label="حذف"
                                    >
                                        <i className="fas fa-trash-alt text-xs"></i>
                                        <span className="text-xs font-cairo">حذف</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
              )) : (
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