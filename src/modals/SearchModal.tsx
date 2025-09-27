import React, { useEffect, FormEvent, useRef } from 'react';
import type { SearchResult, SearchMode } from '../types';
import { SkeletonSearchList } from '../components/SkeletonLoader';

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (page: number, ayahId?: number) => void;
    query: string;
    onQueryChange: (query: string) => void;
    onSearch: (e: FormEvent) => Promise<void>;
    isLoading: boolean;
    results: SearchResult[] | null;
    searchMode: SearchMode;
    onSearchModeChange: (mode: SearchMode) => void;
    isAiFeaturesEnabled: boolean;
    onCopyResults: () => void;
    onExportResults: () => void;
    onClearResults: () => void;
}

const ActionButton: React.FC<{ icon: string; title: string; onClick: () => void; disabled: boolean; isDestructive?: boolean }> = ({ icon, title, onClick, disabled, isDestructive }) => {
    // Make buttons slightly smaller on small screens for better fit
    const baseClasses = 'w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
    const colorClasses = isDestructive 
        ? 'text-red-500 hover:bg-red-500/10 disabled:hover:bg-transparent' 
        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:hover:bg-transparent';
        
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            title={title}
            className={`${baseClasses} ${colorClasses}`}
        >
            <i className={`fas ${icon} text-base sm:text-lg`}></i>
        </button>
    );
};

export const SearchModal: React.FC<SearchModalProps> = ({ 
    isOpen, onClose, onNavigate, 
    query, onQueryChange, onSearch, 
    isLoading, results,
    searchMode, onSearchModeChange,
    isAiFeaturesEnabled,
    onCopyResults, onExportResults, onClearResults
}) => {
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            const isTouchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
            if (!isTouchDevice) {
                // التركيز على حقل الإدخال على الأجهزة غير المعتمدة على اللمس (مثل الحواسيب المكتبية)
                setTimeout(() => inputRef.current?.focus(), 100);
            }
        }
    }, [isOpen]);

    const placeholderText = isAiFeaturesEnabled && searchMode === 'ai' ? 'اسأل عن قصة أو موضوع في القرآن...' : 'ابحث عن كلمة أو عبارة...';
    
    const loadingText = searchMode === 'ai' 
      ? 'جاري التجهيز للإجابة...' 
      : 'جاري البحث...';

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            onClick={onClose}
        >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
            <div 
                className={`relative bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] flex flex-col transition-all duration-300 ease-in-out border border-zinc-300 dark:border-zinc-700 ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
                onClick={e => e.stopPropagation()}
            >
                <header className="p-3 sm:p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                        {/* Left side: search mode toggle or indicator */}
                        <div className="flex-grow">
                            {isAiFeaturesEnabled ? (
                                <div className="flex items-stretch">
                                    <div className="flex-grow flex items-center p-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                                        <button
                                            onClick={() => onSearchModeChange('traditional')}
                                            className={`flex-1 flex items-center justify-center gap-2 text-center px-3 py-1.5 rounded-md font-cairo text-xs sm:text-sm font-semibold transition-colors ${
                                                searchMode === 'traditional' ? 'bg-blue-600 text-white shadow' : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                                            }`}
                                        >
                                            <i className="fas fa-search-plus"></i>
                                            <span>دقيق</span>
                                        </button>
                                        <button
                                            onClick={() => onSearchModeChange('ai')}
                                            className={`flex-1 flex items-center justify-center gap-2 text-center px-3 py-1.5 rounded-md font-cairo text-xs sm:text-sm font-semibold transition-colors ${
                                                searchMode === 'ai' ? 'bg-blue-600 text-white shadow' : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                                            }`}
                                        >
                                            <i className="fas fa-brain"></i>
                                            <span>بالمعنى</span>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center px-3 py-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg justify-start h-full">
                                    <span className="font-cairo text-sm sm:text-base font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                                      <i className="fas fa-search-plus"></i> 
                                      <span>بحث دقيق</span>
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Right side: action buttons */}
                        <div className="flex-shrink-0 flex items-center gap-1 sm:gap-2">
                            <ActionButton icon="fa-copy" title="نسخ النتائج" onClick={onCopyResults} disabled={!results || results.length === 0} />
                            <ActionButton icon="fa-file-export" title="تصدير النتائج" onClick={onExportResults} disabled={!results || results.length === 0} />
                            <ActionButton icon="fa-trash-alt" title="مسح النتائج" onClick={onClearResults} disabled={!results || results.length === 0} isDestructive />
                        </div>
                    </div>
                    
                    <form onSubmit={onSearch} className="flex gap-2">
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={e => onQueryChange(e.target.value)}
                            placeholder={placeholderText}
                            className="flex-grow bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white p-3 rounded-lg border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                        />
                        <button type="submit" disabled={isLoading || !query.trim()} className="px-4 sm:px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-zinc-400 dark:disabled:bg-zinc-600 disabled:cursor-not-allowed transition-colors">
                            {isLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-search"></i>}
                        </button>
                    </form>
                </header>
                <div className="p-2 sm:p-4 overflow-y-auto custom-scrollbar">
                    {isLoading && (
                        <div>
                            <div className="w-full opacity-50">
                                <SkeletonSearchList />
                            </div>
                            <div className="flex flex-col items-center justify-center mt-4 text-center">
                                <p className="font-cairo text-zinc-600 dark:text-zinc-400">{loadingText}</p>
                                {searchMode === 'ai' && (
                                    <p className="text-sm font-rubik text-zinc-500 dark:text-zinc-500">(قد يستغرق بضع ثوانٍ)</p>
                                )}
                            </div>
                        </div>
                    )}

                    {results && !isLoading && (
                        <div className="space-y-4">
                             {results.length > 0 ? (
                                <div className="space-y-3">
                                    {results.map((result, index) => (
                                        <button 
                                            key={index} 
                                            onClick={() => onNavigate(result.page, result.id)}
                                            className="w-full text-right p-4 bg-white dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700/50 shadow-sm hover:bg-blue-50 dark:hover:bg-zinc-800 hover:border-blue-400/50 transition-all duration-200 ease-in-out"
                                        >
                                            <p className="font-uthmani font-bold text-lg lg:text-xl text-zinc-800 dark:text-zinc-200 leading-relaxed mb-3" dir="rtl">{result.text}</p>
                                            <p className="text-xs lg:text-sm text-blue-700 dark:text-blue-400 font-semibold font-cairo">
                                                {result.sura} : الآية {result.verse} (ص {result.page})
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center p-8 text-zinc-500 dark:text-zinc-400">
                                    <i className="fas fa-search fa-3x mb-4"></i>
                                    <p className="font-cairo text-lg">لم يتم العثور على نتائج</p>
                                    <p className="text-sm mt-1">حاول البحث باستخدام كلمات أخرى.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {!results && !isLoading && (
                         <div className="text-center p-8 text-zinc-500 dark:text-zinc-400">
                            <i className="fas fa-quran fa-3x mb-4"></i>
                            <p className="font-cairo text-lg">ابحث في القرآن الكريم</p>
                            <p className="text-sm mt-1">{isAiFeaturesEnabled && searchMode === 'ai' ? 'اسأل عن المفاهيم والقصص القرآنية.' : 'ابحث عن آيات تحتوي على كلمات محددة.'}</p>
                        </div>
                     )}
                </div>
            </div>
        </div>
    );
};