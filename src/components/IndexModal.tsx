import React, { useState, useEffect, useRef } from 'react';
import { juzList } from '../constants';
import type { IndexTab, Bookmark, Sura } from '../types';

export const IndexModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: number) => void;
  bookmarks: Bookmark[];
  onDeleteBookmark: (id: number) => void;
  onRenameBookmark: (id: number, newName: string) => void;
  initialTab: IndexTab;
  suraList: Sura[];
  onShowObjective: (sura: Sura) => void;
}> = ({ isOpen, onClose, onNavigate, bookmarks, onDeleteBookmark, onRenameBookmark, initialTab, suraList, onShowObjective }) => {
  const [activeTab, setActiveTab] = useState<IndexTab>(initialTab);
  const [editingBookmark, setEditingBookmark] = useState<{ id: number; name: string } | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) setActiveTab(initialTab);
    else setEditingBookmark(null);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (editingBookmark) editInputRef.current?.focus();
  }, [editingBookmark]);

  const handleSaveRename = () => {
    if (editingBookmark) {
      onRenameBookmark(editingBookmark.id, editingBookmark.name);
      setEditingBookmark(null);
    }
  };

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
          <h2 className="text-lg lg:text-xl font-cairo text-zinc-900 dark:text-white">الفهرس</h2>
          <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق الفهرس">
            <i className="fas fa-times fa-lg"></i>
          </button>
        </header>

        <div className="flex border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <button onClick={() => setActiveTab('suras')} className={`flex-1 p-4 font-cairo transition-all duration-200 ${activeTab === 'suras' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}>السور</button>
          <button onClick={() => setActiveTab('juzs')} className={`flex-1 p-4 font-cairo transition-all duration-200 ${activeTab === 'juzs' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}>الأجزاء</button>
          <button onClick={() => setActiveTab('bookmarks')} className={`flex-1 p-4 font-cairo transition-all duration-200 ${activeTab === 'bookmarks' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}>علاماتي</button>
        </div>

        <div className="overflow-y-auto p-2">
          {activeTab === 'suras' && (
            <div className="space-y-1">
              {suraList.map(sura => (
                <button
                  key={sura.id}
                  onClick={() => onNavigate(sura.page)}
                  className="w-full grid grid-cols-[1fr_auto_auto] items-center gap-x-2 text-right p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors group"
                >
                  <span className="font-cairo text-lg truncate">
                    {sura.id}. {sura.name}
                  </span>

                  <div className="flex items-center justify-end gap-x-3">
                    {/* Objective Icon Column */}
                    <div className="w-6 text-center">
                      {sura.objective && (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            onShowObjective(sura);
                          }}
                          title="مقاصد السورة"
                          className="text-zinc-400 dark:text-zinc-500 hover:text-blue-500 dark:hover:text-blue-400 transition-colors text-base"
                        >
                          <i className="fas fa-info-circle"></i>
                        </span>
                      )}
                    </div>
                    {/* Revelation Place Icon Column */}
                    <div className="w-6 text-center">
                      {sura.revelation_place && (
                        <span title={sura.revelation_place} className="text-zinc-400 dark:text-zinc-500 text-base">
                          <i className={`fas ${sura.revelation_place === 'مكية' ? 'fa-kaaba' : 'fa-mosque'}`}></i>
                        </span>
                      )}
                    </div>
                    {/* Sajda Icon Column */}
                    <div className="w-6 text-center">
                      {sura.has_sajda && sura.sajda_page && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigate(sura.sajda_page as number);
                          }}
                          title={`الانتقال إلى صفحة السجدة (${sura.sajda_page})`}
                          className="text-emerald-500 dark:text-emerald-400 hover:text-emerald-400 dark:hover:text-emerald-300 transition-colors text-base p-1 -m-1 rounded-full"
                          aria-label={`الانتقال إلى صفحة السجدة في سورة ${sura.name}`}
                        >
                          <i className="fas fa-person-praying"></i>
                        </button>
                      )}
                    </div>
                  </div>

                  <span className="font-mono text-sm text-zinc-500 dark:text-zinc-400 w-20 text-left">ص {sura.page}</span>
                </button>
              ))}
            </div>
          )}
          {activeTab === 'juzs' && (
            <div className="space-y-1">
              {juzList.map(juz => (
                <button
                  key={juz.id}
                  onClick={() => onNavigate(juz.page)}
                  className="w-full grid grid-cols-[1fr_auto] items-center text-right p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <span className="font-cairo text-lg">الجزء {juz.id}</span>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400 text-left font-mono">صفحة {juz.page}</span>
                </button>
              ))}
            </div>
          )}
          {activeTab === 'bookmarks' && (
            <div className="space-y-1">
              {bookmarks.length > 0 ? [...bookmarks].reverse().map(bookmark => (
                <div key={bookmark.id} className="group hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
                  {editingBookmark?.id === bookmark.id ? (
                    <div className="p-3">
                      <input
                        ref={editInputRef}
                        type="text"
                        value={editingBookmark.name}
                        onChange={(e) => setEditingBookmark({ ...editingBookmark, name: e.target.value })}
                        onBlur={handleSaveRename}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveRename();
                          if (e.key === 'Escape') setEditingBookmark(null);
                        }}
                        className="w-full bg-white dark:bg-zinc-700 rounded px-2 py-1 font-cairo text-lg border border-blue-500"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-[1fr_auto] items-center p-3">
                      <button onClick={() => onNavigate(bookmark.page)} className="text-right">
                        <span className="font-cairo text-lg block truncate">{bookmark.name}</span>
                        <span className="block text-sm text-zinc-600 dark:text-zinc-400">صفحة {bookmark.page}</span>
                      </button>
                      <div className="flex items-center gap-3 pr-3 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                        <button onClick={() => setEditingBookmark({ id: bookmark.id, name: bookmark.name })} className="text-blue-600 hover:text-blue-500 p-2 -m-2 rounded-full" aria-label="إعادة تسمية"><i className="fas fa-pencil-alt"></i></button>
                        <button onClick={() => onDeleteBookmark(bookmark.id)} className="text-red-600 hover:text-red-500 p-2 -m-2 rounded-full" aria-label="حذف"><i className="fas fa-trash-alt"></i></button>
                      </div>
                    </div>
                  )}
                </div>
              )) : (
                <div className="text-center p-8 text-zinc-500 dark:text-zinc-400">
                  <i className="far fa-bookmark fa-3x mb-4"></i>
                  <p className="font-cairo text-lg">لا توجد علامات محفوظة</p>
                  <p className="text-sm mt-1">لحفظ علامة، اضغط على أيقونة العلامة في الشريط السفلي.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};