
import React from 'react';
import type { Reciter } from '../data/quran-data';

export const ReciterSelectionModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    reciters: Reciter[];
    selectedReciter: Reciter;
    onSelectReciter: (reciter: Reciter) => void;
}> = ({ isOpen, onClose, reciters, selectedReciter, onSelectReciter }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 bg-black/60 backdrop-blur-sm" 
            onClick={onClose}
        >
            <div
                className="relative z-50 w-full max-w-md max-h-[85vh] flex flex-col bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700"
                onClick={e => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
                    <h2 className="text-lg font-cairo text-zinc-900 dark:text-white">اختر القارئ</h2>
                    <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
                        <i className="fas fa-times fa-lg"></i>
                    </button>
                </header>

                <div className="overflow-y-auto p-2">
                    <div className="space-y-1">
                        {reciters.map(reciter => (
                            <button 
                                key={reciter.id} 
                                onClick={() => { onSelectReciter(reciter); onClose(); }}
                                className={`w-full text-right p-3 font-cairo rounded-lg transition-colors text-base ${reciter.id === selectedReciter.id ? 'bg-blue-600 text-white' : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700'}`}
                            >
                                {reciter.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};