import React from 'react';
import type { Riwayah } from '../types';

/**
 * @component RiwayahCard
 * @description مكون بطاقة لعرض رواية واحدة (ورش أو حفص) مع أيقونة ووصف.
 * @param {object} props - الخصائص.
 * @param {string} props.riwayahName - اسم الرواية.
 * @param {string} props.riwayahDescription - وصف موجز للرواية.
 * @param {string} props.icon - كلاس أيقونة Font Awesome.
 * @param {boolean} props.isActive - لتحديد ما إذا كانت هذه الرواية هي النشطة حالياً.
 * @param {() => void} props.onClick - دالة يتم استدعاؤها عند النقر على البطاقة.
 */
const RiwayahCard: React.FC<{
  riwayahName: string;
  riwayahDescription: string;
  icon: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ riwayahName, riwayahDescription, icon, isActive, onClick }) => {
  const activeClasses = 'border-blue-500 bg-blue-500/10 dark:bg-blue-500/20 shadow-lg';
  const inactiveClasses = 'border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-800/50';
  
  return (
    <button
      onClick={onClick}
      className={`w-full p-6 text-right rounded-2xl border-2 transition-all duration-200 ease-in-out flex items-center gap-5 ${isActive ? activeClasses : inactiveClasses}`}
    >
      <div className={`text-4xl w-12 text-center flex-shrink-0 ${isActive ? 'text-blue-500' : 'text-zinc-500'}`}>
        <i className={`fas ${icon}`}></i>
      </div>
      <div>
        <h3 className={`font-cairo text-xl font-bold ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
          {riwayahName}
        </h3>
        <p className="text-sm font-rubik text-zinc-600 dark:text-zinc-400 mt-1">
          {riwayahDescription}
        </p>
      </div>
    </button>
  );
};

/**
 * @component RiwayahSelectionModal
 * @description نافذة منبثقة تتيح للمستخدم الاختيار بين روايتي حفص وورش.
 * 
 * @param {object} props - الخصائص.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة.
 * @param {(riwayah: Riwayah) => void} props.onSelectRiwayah - دالة لتحديد الرواية الجديدة.
 * @param {Riwayah} props.currentRiwayah - الرواية النشطة حالياً.
 */
export const RiwayahSelectionModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSelectRiwayah: (riwayah: Riwayah) => void;
  currentRiwayah: Riwayah;
}> = ({ isOpen, onClose, onSelectRiwayah, currentRiwayah }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative z-50 w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-300 dark:border-zinc-700"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700">
          <h2 className="text-xl font-cairo text-zinc-900 dark:text-white">اختر الرواية</h2>
          <button
            onClick={onClose}
            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
            aria-label="إغلاق"
          >
            <i className="fas fa-times fa-lg"></i>
          </button>
        </header>

        <div className="p-6 space-y-4">
          <RiwayahCard
            riwayahName="ورش عن نافع"
            riwayahDescription="من طريق الأزرق، وهي الرواية السائدة في دول المغرب العربي."
            icon="fa-feather-alt"
            isActive={currentRiwayah === 'warsh'}
            onClick={() => onSelectRiwayah('warsh')}
          />
          <RiwayahCard
            riwayahName="حفص عن عاصم"
            riwayahDescription="من طريق الشاطبية، وهي الرواية الأكثر انتشارًا في العالم الإسلامي."
            icon="fa-book-open"
            isActive={currentRiwayah === 'hafs'}
            onClick={() => onSelectRiwayah('hafs')}
          />
        </div>
      </div>
    </div>
  );
};
