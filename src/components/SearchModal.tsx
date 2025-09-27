import React, { useEffect, FormEvent, useRef } from 'react';
import type { SearchResult } from '../types';
import { PageLoader } from './PageLoader';

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (page: number) => void;
    query: string;
    onQueryChange: (query: string) => void;
    onSearch: (e: FormEvent) => Promise<void>;
    isLoading: boolean;
    results: SearchResult[] | null;
}

export const SearchModal: React.FC<SearchModalProps> = ({ 
    isOpen, onClose, onNavigate, 
    query, onQueryChange, onSearch, 
    isLoading, results 
}) => {
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            // Focus input, but do not clear state as it's now managed by the controller
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            onClick={onClose}
        >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
            <div 
                className={`relative bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col transition-all duration-300 ease-in-out border border-zinc-300 dark:border-zinc-700 ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
                onClick={e => e.stopPropagation()}
            >
                <header className="p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
                    <form onSubmit={onSearch} className="flex gap-2">
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={e => onQueryChange(e.target.value)}
                            placeholder="ابحث عن آية أو موضوع..."
                            className="flex-grow bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white p-3 rounded-lg border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button type="submit" disabled={isLoading || !query.trim()} className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-zinc-400 dark:disabled:bg-zinc-600 disabled:cursor-not-allowed transition-colors">
                            {isLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-search"></i>}
                        </button>
                    </form>
                </header>
                <div className="p-2 sm:p-4 overflow-y-auto">
                    {isLoading && (
                         <div className="flex flex-col items-center justify-center min-h-[200px]">
                            <PageLoader />
                            <p className="mt-4 font-cairo text-zinc-600 dark:text-zinc-400">جاري البحث...</p>
                        </div>
                    )}
                    {results && !isLoading && (
                        <div className="space-y-2">
                            {results.length > 0 ? (
                                results.map((result, index) => (
                                    <button 
                                        key={index} 
                                        onClick={() => onNavigate(result.page)}
                                        className="w-full text-right p-4 bg-white dark:bg-zinc-800/50 rounded-lg hover:bg-blue-50 dark:hover:bg-zinc-800 transition-colors"
                                    >
                                        <p className="font-uthmani font-bold text-xl text-zinc-800 dark:text-zinc-200 leading-relaxed" dir="rtl">{result.text}</p>
                                        <p className="text-sm text-blue-700 dark:text-blue-400 mt-2 font-semibold">
                                            {result.sura} - الآية {result.verse} (صفحة {result.page})
                                        </p>
                                    </button>
                                ))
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
                            <p className="text-sm mt-1">ابحث عن قصص الأنبياء، أو آيات الأحكام، أو أي موضوع آخر.</p>
                        </div>
                     )}
                </div>
            </div>
        </div>
    );
};
