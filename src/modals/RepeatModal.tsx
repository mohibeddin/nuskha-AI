import React, { useState } from 'react';
import type { RepeatState } from '../types';

/**
 * @component RepeatModal
 * @description نافذة منبثقة تتيح للمستخدم التحكم في إعدادات تكرار تلاوة الصفحة.
 * @param {object} props - الخصائص.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة.
 * @param {(newState: RepeatState) => void} props.onSetRepeat - دالة لتحديث حالة التكرار.
 * @param {RepeatState} props.currentRepeatState - حالة التكرار الحالية.
 */
export const RepeatModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSetRepeat: (newState: RepeatState) => void;
    currentRepeatState: RepeatState;
}> = ({ isOpen, onClose, onSetRepeat, currentRepeatState }) => {
    // حالة لتخزين عدد مرات التكرار المدخلة من قبل المستخدم
    const [count, setCount] = useState(() => currentRepeatState.mode === 'count' ? String(currentRepeatState.count) : '3');
    
    if (!isOpen) return null;

    // دالة لمعالجة تحديد التكرار بعدد معين
    const handleSetCount = (e: React.FormEvent) => {
        e.preventDefault();
        const num = parseInt(count, 10);
        // التحقق من أن العدد المدخل صالح (بين 1 و 100)
        if (num > 0 && num <= 100) {
            onSetRepeat({ mode: 'count', count: num, remaining: num });
            onClose();
        }
    };

    // دالة لتحديد تصميم الزر النشط
    const buttonClass = (mode: string) => `w-full text-right p-3 font-cairo rounded-lg transition-colors text-base ${currentRepeatState.mode === mode ? 'bg-blue-600 text-white' : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700'}`;

    return (
        <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}>
            <div 
                className={`bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-xs p-5 border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center pb-2 mb-3 border-b border-zinc-300 dark:border-zinc-700">
                    <h4 className="font-cairo text-base sm:text-lg text-zinc-900 dark:text-white">تكرار الصفحة</h4>
                    <button onClick={onClose} className="text-zinc-500 dark:text-zinc-400 hover:text-red-500"><i className="fas fa-times"></i></button>
                </div>
                <div className="space-y-2">
                    {/* زر إيقاف التكرار */}
                    <button onClick={() => { onSetRepeat({ mode: 'off', count: 0, remaining: 0 }); onClose(); }} className={buttonClass('off')}>
                        إيقاف التكرار
                    </button>
                    {/* زر التكرار المستمر */}
                    <button onClick={() => { onSetRepeat({ mode: 'indefinite', count: 0, remaining: 0 }); onClose(); }} className={buttonClass('indefinite')}>
                        تكرار مستمر
                    </button>
                    {/* نموذج تحديد عدد مرات التكرار */}
                    <form onSubmit={handleSetCount} className={`p-3 rounded-lg transition-colors ${currentRepeatState.mode === 'count' ? 'bg-blue-600/10' : 'hover:bg-zinc-100 dark:hover:bg-zinc-700'}`}>
                        <div className="flex items-center justify-between gap-2">
                            <label htmlFor="repeat-count" className="font-cairo text-base text-zinc-800 dark:text-zinc-200">تكرار بعدد:</label>
                            <input
                                id="repeat-count"
                                type="number"
                                value={count}
                                onChange={e => setCount(e.target.value)}
                                min="1"
                                max="100"
                                className="w-16 text-center bg-zinc-50 dark:bg-zinc-700 p-2 rounded-md border border-zinc-300 dark:border-zinc-600"
                            />
                        </div>
                        <button type="submit" className="w-full mt-3 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm">
                            تعيين
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
