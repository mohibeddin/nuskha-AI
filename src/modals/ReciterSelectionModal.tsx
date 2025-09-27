import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { Reciter } from '../data/quran-data';
import type { Riwayah } from '../types';

/**
 * @component ReciterSelectionModal
 * @description نافذة منبثقة تتيح للمستخدم اختيار قارئ من القائمة المتاحة للرواية الحالية.
 * تدعم البحث لترشيح قائمة القراء.
 */
export const ReciterSelectionModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    reciters: Reciter[];
    selectedReciter: Reciter;
    onSelectReciter: (reciter: Reciter) => void;
    riwayah: Riwayah;
}> = ({ isOpen, onClose, reciters, selectedReciter, onSelectReciter, riwayah }) => {
    // حالة لتخزين نص البحث
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef<HTMLInputElement>(null);

    // تأثير (Effect) لمسح البحث والتركيز على حقل الإدخال عند فتح النافذة
    useEffect(() => {
        if (isOpen) {
            setSearchQuery('');
            const isTouchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
            if (!isTouchDevice) { // التركيز التلقائي على الأجهزة غير المعتمدة على اللمس
              setTimeout(() => searchInputRef.current?.focus(), 150);
            }
        }
    }, [isOpen]);

    // ترشيح قائمة القراء بناءً على نص البحث (باستخدام useMemo لتحسين الأداء)
    const filteredReciters = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return reciters;
        return reciters.filter(reciter =>
          reciter.name.toLowerCase().includes(query)
        );
    }, [reciters, searchQuery]);

    if (!isOpen) return null;

    // تحديد عنوان النافذة بناءً على الرواية الحالية
    const modalTitle = riwayah === 'warsh'
      ? 'اختر قارئ برواية ورش'
      : 'اختر قارئ برواية حفص';

    return (
        <div 
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 bg-black/60 backdrop-blur-sm ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
            onClick={onClose}
        >
            <div
                className={`relative z-50 w-full max-w-md max-h-[85vh] flex flex-col bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 translate-y-4'}`}
                onClick={e => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
                    <h2 className="text-base sm:text-lg font-cairo text-zinc-900 dark:text-white">{modalTitle}</h2>
                    <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
                        <i className="fas fa-times fa-lg"></i>
                    </button>
                </header>

                {/* حقل البحث */}
                <div className="p-3 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
                    <div className="relative">
                        <input
                            ref={searchInputRef}
                            type="search"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="ابحث عن قارئ..."
                            className="w-full bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white px-4 py-2 pl-10 rounded-lg border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500">
                            <i className="fas fa-search"></i>
                        </div>
                    </div>
                </div>

                {/* قائمة القراء */}
                <div className="overflow-y-auto p-2 custom-scrollbar">
                    {filteredReciters.length > 0 ? (
                        <div className="space-y-1">
                            {filteredReciters.map(reciter => (
                                <button 
                                    key={reciter.id} 
                                    onClick={() => { onSelectReciter(reciter); onClose(); }}
                                    className={`w-full text-right p-3 font-cairo rounded-lg transition-colors text-sm sm:text-base ${reciter.id === selectedReciter.id ? 'bg-blue-600 text-white' : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700'}`}
                                >
                                    {reciter.name}
                                </button>
                            ))}
                        </div>
                    ) : (
                         <div className="text-center p-8 text-zinc-500 dark:text-zinc-400">
                            <i className="fas fa-microphone-slash fa-3x mb-4"></i>
                            <p className="font-cairo text-base">لم يتم العثور على القارئ</p>
                            <p className="text-xs mt-1">جرّب اسمًا آخر.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};