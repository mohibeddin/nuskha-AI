import React, { useState, useEffect, useRef, useMemo } from 'react';
import type { IndexTab, Bookmark, Sura, Favorite, Favoriteable } from '../types';

// قاموس لربط نوع الخدمة المحفوظة في المفضلة بأيقونة ولون مناسبين
const featureIconMap: Record<Favoriteable, { icon: string; color: string }> = {
    tafsir_simple: { icon: 'fa-book-open', color: 'text-blue-500' },
    tafsir_detailed: { icon: 'fa-book', color: 'text-indigo-500' },
    word_meanings: { icon: 'fa-lightbulb', color: 'text-yellow-500' },
    tajweed: { icon: 'fa-graduation-cap', color: 'text-orange-500' },
    translation_en: { icon: 'fa-globe', color: 'text-purple-500' },
    page_benefits: { icon: 'fa-seedling', color: 'text-teal-500' },
    tadabburat: { icon: 'fa-comment-dots', color: 'text-cyan-500' },
    quran_text: { icon: 'fa-quran', color: 'text-green-500' },
    ai_summary: { icon: 'fa-brain', color: 'text-purple-500' },
    ai_ayah_study: { icon: 'fa-microscope', color: 'text-purple-500' },
    ai_page_study: { icon: 'fa-microscope', color: 'text-purple-500' },
    riwayah_comparison: { icon: 'fa-balance-scale', color: 'text-purple-500' },
    listen: { icon: 'fa-headphones', color: 'text-pink-500' },
    toggle_riwayah: { icon: 'fa-sync-alt', color: 'text-gray-500' },
    review: { icon: 'fa-puzzle-piece', color: 'text-blue-500' }
};

/**
 * @component IndexModal
 * @description نافذة الفهرس الرئيسية للتطبيق. تحتوي على تبويبات لعرض السور، المفضلة، والعلامات المرجعية.
 * تدعم البحث في قائمة السور وتعديل وحذف العلامات المرجعية.
 */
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
  favorites: Favorite[];
  onNavigateToFavorite: (favorite: Favorite) => void;
  onDeleteFavorite: (id: number) => void;
}> = ({ 
  isOpen, onClose, onNavigate, 
  bookmarks, onDeleteBookmark, onRenameBookmark, 
  initialTab, suraList, onShowObjective,
  favorites, onNavigateToFavorite, onDeleteFavorite
}) => {
  // حالة لإدارة التبويب النشط
  const [activeTab, setActiveTab] = useState<IndexTab>(initialTab);
  // حالة لتتبع العلامة التي يتم تعديل اسمها
  const [editingBookmark, setEditingBookmark] = useState<{ id: number; name: string } | null>(null);
  // حالة لتخزين نص البحث في قائمة السور
  const [searchQuery, setSearchQuery] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // تأثير (Effect) لإعادة تعيين الحالات عند فتح النافذة
  useEffect(() => {
    if (isOpen) {
        setActiveTab(initialTab);
        setSearchQuery(''); // مسح البحث عند الفتح
        const isTouchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (initialTab !== 'bookmarks' && !isTouchDevice) {
             // التركيز على حقل البحث على الأجهزة غير المعتمدة على اللمس
             setTimeout(() => searchInputRef.current?.focus(), 150);
        }
    } else {
        setEditingBookmark(null); // إلغاء أي تعديل معلق عند الإغلاق
    }
  }, [isOpen, initialTab]);

  // تأثير للتركيز على حقل تعديل اسم العلامة عند بدء التعديل
  useEffect(() => {
    if (editingBookmark) editInputRef.current?.focus();
  }, [editingBookmark]);

  // دالة لحفظ اسم العلامة المرجعية الجديد
  const handleSaveRename = () => {
    if (editingBookmark) {
      onRenameBookmark(editingBookmark.id, editingBookmark.name);
      setEditingBookmark(null);
    }
  };

  // ترشيح قائمة السور بناءً على نص البحث (باستخدام useMemo لتحسين الأداء)
  const filteredSuraList = useMemo(() => {
      if (!searchQuery) return suraList;
      const query = searchQuery.trim().toLowerCase();
      if (!query) return suraList;
      return suraList.filter(sura => 
          sura.name.toLowerCase().includes(query) || 
          String(sura.id).includes(query)
      );
  }, [suraList, searchQuery]);
  
  // ترتيب المفضلة والعلامات من الأحدث إلى الأقدم
  const sortedFavorites = [...favorites].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const sortedBookmarks = useMemo(() => {
    return [...bookmarks].sort((a, b) => b.id - a.id);
  }, [bookmarks]);

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
      <div
        className={`relative z-50 w-full max-w-md max-h-[85vh] flex flex-col bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl text-zinc-800 dark:text-zinc-200 transition-all duration-300 ease-in-out border border-zinc-300 dark:border-zinc-700 ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={e => e.stopPropagation()}
      >
        {/* رأس النافذة */}
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <h2 className="font-cairo text-base sm:text-lg min-[900px]:text-xl text-zinc-900 dark:text-white">الفهرس</h2>
          <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق الفهرس">
            <i className="fas fa-times fa-lg"></i>
          </button>
        </header>

        {/* أزرار التبويبات */}
        <div className="flex border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
          <button onClick={() => setActiveTab('suras')} className={`flex-1 p-4 font-cairo text-sm min-[900px]:text-base transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'suras' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}>
              <i className="fas fa-list-ul"></i>
              <span>السور</span>
          </button>
          <button onClick={() => setActiveTab('favorites')} className={`flex-1 p-4 font-cairo text-sm min-[900px]:text-base transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'favorites' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}>
              <i className="fas fa-star"></i>
              <span>المفضلة</span>
          </button>
          <button onClick={() => setActiveTab('bookmarks')} className={`flex-1 p-4 font-cairo text-sm min-[900px]:text-base transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'bookmarks' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}>
              <i className="fas fa-bookmark"></i>
              <span>علاماتي</span>
          </button>
        </div>
        
        {/* حقل البحث (يظهر فقط في تبويب السور) */}
        { (activeTab === 'suras') && (
            <div className="p-3 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
                <div className="relative">
                    <input
                        ref={searchInputRef}
                        type="search"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="ابحث بالاسم أو الرقم..."
                        className="w-full bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white px-4 py-2 pl-10 rounded-lg border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500">
                        <i className="fas fa-search"></i>
                    </div>
                </div>
            </div>
        )}

        {/* محتوى التبويبات */}
        <div className="overflow-y-auto p-2 custom-scrollbar">
          {activeTab === 'suras' && (
            <div className="space-y-1">
              {filteredSuraList.length > 0 ? filteredSuraList.map(sura => (
                <button
                  key={sura.id}
                  onClick={() => onNavigate(sura.page)}
                  className="w-full grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-x-3 text-right p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors group"
                >
                  {/* Column 1: Surah Name */}
                  <span className="font-cairo text-sm min-[900px]:text-lg text-right truncate">
                    {sura.id}. {sura.name}
                  </span>
                  
                  {/* Column 2: Objective Icon */}
                  <div className="w-6 text-center col-objective">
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
                  
                  {/* Column 3: Revelation Place Icon */}
                  <div className="w-6 text-center col-place">
                    {sura.revelation_place && (
                      <span title={sura.revelation_place} className="text-zinc-400 dark:text-zinc-500 text-base">
                        <i className={`fas ${sura.revelation_place === 'مكية' ? 'fa-kaaba' : 'fa-mosque'}`}></i>
                      </span>
                    )}
                  </div>
                  
                  {/* Column 4: Sajda Icon */}
                  <div className="w-6 text-center col-sajda">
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
                  
                  {/* Column 5: Page Number */}
                  <span className="font-mono text-xs min-[900px]:text-sm text-zinc-500 dark:text-zinc-400 w-20 text-left col-page">
                    ص {sura.page}
                  </span>
                </button>
              )) : (
                 <div className="text-center p-8 text-zinc-500 dark:text-zinc-400">
                    <i className="fas fa-search-minus fa-3x mb-4"></i>
                    <p className="font-cairo text-base min-[900px]:text-xl">لا توجد نتائج مطابقة</p>
                </div>
              )}
            </div>
          )}
          {activeTab === 'favorites' && (
             <div className="space-y-1">
              {sortedFavorites.length > 0 ? sortedFavorites.map(fav => (
                <div key={fav.id} className="group hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
                  <button onClick={() => onNavigateToFavorite(fav)} className="w-full grid grid-cols-[auto_1fr_auto] items-center gap-x-3 text-right p-3">
                    <div className={`w-10 h-10 flex items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800 ${featureIconMap[fav.feature]?.color || 'text-zinc-500'}`}>
                      <i className={`fas ${featureIconMap[fav.feature]?.icon || 'fa-star'} fa-lg`}></i>
                    </div>
                    <div>
                      <p className="font-cairo text-sm sm:text-base font-semibold block truncate text-zinc-800 dark:text-zinc-200">{fav.name}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">صفحة {fav.page}</p>
                    </div>
                    <div className="flex-shrink-0">
                      <span onClick={(e) => { e.stopPropagation(); onDeleteFavorite(fav.id); }} className="text-red-600 hover:text-red-500 p-2 rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity" aria-label="حذف المفضلة">
                        <i className="fas fa-trash-alt text-sm"></i>
                      </span>
                    </div>
                  </button>
                </div>
              )) : (
                <div className="text-center p-8 text-zinc-500 dark:text-zinc-400">
                  <i className="far fa-star fa-3x mb-4"></i>
                  <p className="font-cairo text-base min-[900px]:text-xl">لا توجد مفضلات محفوظة</p>
                  <p className="text-xs mt-1">أضف خدمة إلى المفضلة للوصول إليها بسرعة.</p>
                </div>
              )}
            </div>
          )}
          {activeTab === 'bookmarks' && (
            <div className="space-y-1">
              {bookmarks.length > 0 ? sortedBookmarks.map(bookmark => (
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
                        className="w-full bg-white dark:bg-zinc-700 rounded px-2 py-1 font-cairo text-sm min-[900px]:text-lg border border-blue-500"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-[1fr_auto] items-center p-3">
                      <button onClick={() => onNavigate(bookmark.page)} className="text-right">
                        <span className="font-cairo text-sm min-[900px]:text-lg block truncate">{bookmark.name}</span>
                        <span className="block text-xs text-zinc-600 dark:text-zinc-400">صفحة {bookmark.page}</span>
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
                  <p className="font-cairo text-base min-[900px]:text-xl">لا توجد علامات محفوظة</p>
                  <p className="text-xs mt-1">لحفظ علامة، اضغط على أيقونة العلامة في الشريط السفلي.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};