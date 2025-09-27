import React, { useState, useEffect, useRef } from 'react';
import type { Reciter } from '../data/quran-data';
import type { Sura, Juz, RepeatState } from '../types';

/**
 * @component AudioPlayer
 * @description مكون واجهة المستخدم لمشغل الصوت. يعرض عناصر التحكم في التشغيل،
 * معلومات الصفحة والقارئ، وشريط التقدم. يمكن استخدامه كشريط سفلي مستقل أو داخل إطار آخر.
 * 
 * @param {object} props - الخصائص التي يستقبلها المكون.
 * @param {() => void} [props.onClose] - دالة لإغلاق المشغل (عندما يكون قابلاً للإغلاق).
 * @param {boolean} [props.showCloseButton=true] - تحديد ما إذا كان سيتم عرض زر الإغلاق.
 * @param {boolean} props.isPlaying - حالة ما إذا كان الصوت قيد التشغيل.
 * @param {boolean} props.isContinuousPlay - حالة ما إذا كان التشغيل المستمر مفعلاً.
 * @param {() => void} props.onPlayPause - دالة لمعالجة النقر على زر التشغيل/الإيقاف.
 * @param {() => void} props.onToggleContinuousPlay - دالة لتبديل وضع التشغيل المستمر.
 * @param {React.RefObject<HTMLAudioElement>} props.audioRef - مرجع لعنصر الصوت `HTMLAudioElement`.
 * @param {number} props.currentPage - رقم الصفحة الحالية.
 * @param {number} props.totalPages - العدد الإجمالي للصفحات.
 * @param {() => void} props.onNext - دالة للانتقال إلى الصفحة التالية.
 * @param {() => void} props.onPrev - دالة للانتقال إلى الصفحة السابقة.
 * @param {Reciter} props.selectedReciter - بيانات القارئ المختار حالياً.
 * @param {Sura | null} props.currentSura - بيانات السورة الحالية.
 * @param {Juz | null} [props.currentJuz] - بيانات الجزء الحالي.
 * @param {RepeatState} props.repeatState - حالة تكرار التلاوة.
 * @param {() => void} props.onToggleRepeatModal - دالة لفتح نافذة إعدادات التكرار.
 * @param {() => void} props.onToggleMoreOptions - دالة لفتح نافذة الخيارات الإضافية.
 * @param {() => void} props.onToggleReciterModal - دالة لفتح نافذة اختيار القارئ.
 * @param {boolean} props.sleepTimerActive - حالة ما إذا كان مؤقت النوم نشطاً.
 * @param {() => void} props.onGoToSuraIndex - دالة للانتقال إلى فهرس السور.
 * @param {() => void} props.onGoToPage - دالة لفتح نافذة الانتقال إلى صفحة.
 * @param {() => void} [props.onGoToJuz] - دالة لفتح نافذة الانتقال إلى جزء.
 * @param {string} [props.bgColorClass] - كلاس CSS مخصص لخلفية المشغل.
 * @param {'top' | 'bottom'} [props.progressBarPosition='top'] - تحديد موقع شريط التقدم.
 */
export const AudioPlayer: React.FC<{
  onClose?: () => void;
  showCloseButton?: boolean;
  isPlaying: boolean;
  isContinuousPlay: boolean;
  onPlayPause: () => void;
  onToggleContinuousPlay: () => void;
  audioRef: React.RefObject<HTMLAudioElement>;
  currentPage: number;
  totalPages: number;
  onNext: () => void;
  onPrev: () => void;
  selectedReciter: Reciter;
  currentSura: Sura | null;
  currentJuz?: Juz | null;
  repeatState: RepeatState;
  onToggleRepeatModal: () => void;
  onToggleMoreOptions: () => void;
  onToggleReciterModal: () => void;
  sleepTimerActive: boolean;
  onGoToSuraIndex: () => void;
  onGoToPage: () => void;
  onGoToJuz?: () => void;
  bgColorClass?: string;
  progressBarPosition?: 'top' | 'bottom';
}> = ({ onClose, showCloseButton = true, isPlaying, isContinuousPlay, onPlayPause, onToggleContinuousPlay, audioRef, currentPage, totalPages, onNext, onPrev, selectedReciter, currentSura, currentJuz, repeatState, onToggleRepeatModal, onToggleMoreOptions, onToggleReciterModal, sleepTimerActive, onGoToSuraIndex, onGoToPage, onGoToJuz, bgColorClass, progressBarPosition = 'top' }) => {
    // حالة لتخزين مدة المقطع الصوتي
    const [duration, setDuration] = useState(0);
    // حالة لتخزين الوقت الحالي للمقطع الصوتي
    const [currentTime, setCurrentTime] = useState(0);
    const progressBarRef = useRef<HTMLInputElement>(null);

    // تأثير (Effect) لإضافة مستمعين لأحداث عنصر الصوت وتحديث الحالات
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const setAudioData = () => { if (isFinite(audio.duration)) setDuration(audio.duration); setCurrentTime(audio.currentTime); };
        const setAudioTime = () => setCurrentTime(audio.currentTime);

        audio.addEventListener('loadeddata', setAudioData);
        audio.addEventListener('timeupdate', setAudioTime);
        
        // تحديث البيانات الأولية في حال كان المقطع محملاً بالفعل
        if (isFinite(audio.duration)) setDuration(audio.duration);
        setCurrentTime(audio.currentTime);

        // تنظيف المستمعين عند تفكيك المكون
        return () => {
            audio.removeEventListener('loadeddata', setAudioData);
            audio.removeEventListener('timeupdate', setAudioTime);
        };
    }, [audioRef, currentPage, selectedReciter]);

    // تأثير لتحديث شريط التقدم المرئي بناءً على الوقت الحالي
    useEffect(() => {
        if (progressBarRef.current && duration > 0) {
            const progress = (currentTime / duration) * 100;
            progressBarRef.current.style.setProperty('--progress-value', `${progress}%`);
        } else if (progressBarRef.current) {
            progressBarRef.current.style.setProperty('--progress-value', `0%`);
        }
    }, [currentTime, duration]);

    // دالة لمعالجة تغيير المستخدم لموضع شريط التقدم
    const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const audio = audioRef.current;
        if (!audio || !isFinite(duration)) return;
        audio.currentTime = Number(e.target.value);
    };
    
    // مكون شريط التقدم
    const progressBar = (
        <input
            ref={progressBarRef}
            type="range"
            min="0"
            max={duration || 1}
            value={currentTime}
            onChange={handleSeekChange}
            className="w-full progress-bar h-[12px] disabled:opacity-70"
            disabled={!duration}
            aria-label="شريط تقدم الصوت"
        />
    );
    
    // مكون عناصر التحكم
    const controls = (
        <div className="p-1 sm:p-2 flex items-center w-full gap-1" onClick={e => e.stopPropagation()}>
            <button onClick={onPrev} disabled={currentPage === 1 || !duration} className="w-8 h-8 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors disabled:opacity-50 flex-shrink-0" aria-label="السابق">
                <i className="fas fa-step-forward text-sm"></i>
            </button>

            <div className="flex-1 min-w-0 px-1 flex flex-col justify-center text-center">
                 <button onClick={onGoToSuraIndex} className="font-cairo font-bold text-zinc-900 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate text-sm" title="فهرس السور">
                    {currentSura?.name} - ص {currentPage}
                </button>
                <button onClick={onToggleReciterModal} title="تغيير القارئ" className="font-rubik text-xs text-zinc-600 dark:text-zinc-400 truncate w-full hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-center">
                    {selectedReciter.name}
                </button>
            </div>

            <button onClick={onPlayPause} disabled={!duration} className="w-8 h-8 text-base bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center text-white transition shadow-md disabled:bg-zinc-400 dark:disabled:bg-zinc-600 flex-shrink-0 mx-1" aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}>
                <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} ${isPlaying ? '' : 'pl-px'}`}></i>
            </button>

            <div className="flex-1 min-w-0 flex items-center justify-center gap-1 sm:gap-2">
                <button id="repeat-toggle-button" onClick={onToggleRepeatModal} title="تكرار الصفحة" className="relative w-8 h-8 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors" aria-label="خيارات تكرار الصفحة">
                    <i className={`fas fa-redo-alt text-sm ${repeatState.mode !== 'off' ? 'text-blue-500' : 'text-zinc-500'}`}></i>
                    {repeatState.mode === 'count' && repeatState.remaining > 0 && (
                        <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center border-2 border-white dark:border-black">
                            {repeatState.remaining}
                        </span>
                    )}
                </button>
                <button onClick={onToggleContinuousPlay} title="تشغيل مستمر" className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors" aria-label="تبديل التشغيل المستمر">
                    <i className={`fas fa-infinity text-sm ${isContinuousPlay ? 'text-blue-500' : 'text-zinc-500'}`}></i>
                </button>
                <button id="more-options-button" onClick={onToggleMoreOptions} title="خيارات إضافية" className="relative w-8 h-8 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors" aria-label="خيارات إضافية">
                    <i className="fas fa-ellipsis-v text-base text-zinc-500"></i>
                    {sleepTimerActive && <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-blue-500 border border-white dark:border-black"></span>}
                </button>
                {showCloseButton && (
                    <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-red-500 dark:hover:text-red-400 transition-colors" aria-label="إغلاق المشغل">
                       <i className="fas fa-times text-lg"></i>
                    </button>
                )}
            </div>
            
            <button onClick={onNext} disabled={currentPage === totalPages || !duration} className="w-8 h-8 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors disabled:opacity-50 flex-shrink-0" aria-label="التالي">
                <i className="fas fa-step-backward text-sm"></i>
            </button>
        </div>
    );
    
    return (
        <footer 
          className={`flex-shrink-0 z-20 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_-2px_10px_rgba(0,0,0,0.2)] backdrop-blur-sm flex flex-col pointer-events-auto ${bgColorClass || 'bg-white dark:bg-black'} min-[900px]:h-14`}
        >
            {progressBarPosition === 'top' && progressBar}
            <div className="flex-grow flex items-center">
                {controls}
            </div>
            {progressBarPosition === 'bottom' && progressBar}
        </footer>
    );
};