import React from 'react';

/**
 * @component AudioMoreOptionsMenu
 * @description نافذة منبثقة لعرض خيارات إضافية لمشغل الصوت، مثل سرعة التشغيل ومؤقت النوم.
 * @param {object} props - الخصائص التي يستقبلها المكون.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة.
 * @param {number} props.playbackRate - سرعة التشغيل الحالية.
 * @param {(rate: number) => void} props.onPlaybackRateChange - دالة لتغيير سرعة التشغيل.
 * @param {(minutes: number) => void} props.onSetSleepTimer - دالة لضبط مؤقت النوم.
 * @param {boolean} props.sleepTimerActive - حالة ما إذا كان مؤقت النوم نشطًا.
 */
export const AudioMoreOptionsMenu: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    playbackRate: number;
    onPlaybackRateChange: (rate: number) => void;
    onSetSleepTimer: (minutes: number) => void;
    sleepTimerActive: boolean;
}> = ({ isOpen, onClose, playbackRate, onPlaybackRateChange, onSetSleepTimer, sleepTimerActive }) => {
    // الخيارات المتاحة لسرعة التشغيل
    const playbackRates = [0.75, 1.0, 1.25, 1.5];
    // الخيارات المتاحة لمؤقت النوم (بالدقائق)
    const timerMinutes = [15, 30, 60];

    if (!isOpen) return null;

    // دوال مساعدة لتحديد تصميم الأزرار بناءً على حالتها
    const rateButtonClass = (rate: number) => `flex-1 px-2 py-2 text-sm font-bold rounded-md transition-colors ${playbackRate === rate ? 'bg-blue-600 text-white' : 'bg-zinc-100 dark:bg-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200'}`;
    const timerButtonClass = (min: number) => `flex-1 px-2 py-2 text-sm font-bold rounded-md transition-colors bg-zinc-100 dark:bg-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200`;

    return (
        <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}>
            <div 
                className={`bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-xs p-5 border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center pb-2 mb-3 border-b border-zinc-300 dark:border-zinc-700">
                    <h4 className="font-cairo text-base sm:text-lg text-zinc-900 dark:text-white">خيارات إضافية</h4>
                    <button onClick={onClose} className="text-zinc-500 dark:text-zinc-400 hover:text-red-500"><i className="fas fa-times"></i></button>
                </div>
                <div className="space-y-4">
                    {/* قسم التحكم في سرعة التشغيل */}
                    <div>
                        <h4 className="font-cairo text-base mb-2 text-zinc-800 dark:text-zinc-200">سرعة التشغيل</h4>
                        <div className="flex items-center gap-2">
                            {playbackRates.map(rate => (
                                <button key={rate} onClick={() => onPlaybackRateChange(rate)} className={rateButtonClass(rate)}>
                                    {rate}x
                                </button>
                            ))}
                        </div>
                    </div>
                    {/* قسم التحكم في مؤقت النوم */}
                    <div>
                        <h4 className="font-cairo text-base mb-2 text-zinc-800 dark:text-zinc-200">مؤقت النوم</h4>
                        <div className="flex items-center gap-2">
                            {timerMinutes.map(min => (
                                <button key={min} onClick={() => onSetSleepTimer(min)} className={timerButtonClass(min)}>
                                    {min} د
                                </button>
                            ))}
                            <button onClick={() => onSetSleepTimer(0)} className={`flex-1 px-2 py-2 text-sm font-bold rounded-md transition-colors ${sleepTimerActive ? 'bg-red-500/10 text-red-600 hover:bg-red-500/20' : 'bg-zinc-100 dark:bg-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200'}`}>
                                إيقاف
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
