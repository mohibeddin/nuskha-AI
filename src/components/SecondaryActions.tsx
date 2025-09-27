import React from 'react';
import type { Riwayah } from '../types';

/**
 * @component ActionButton
 * @description مكون زر موحد للاستخدام داخل شريط الإجراءات الثانوية.
 * @deprecated هذا المكون لم يعد مستخدماً، تم استبداله بمكونات أزرار أحدث.
 */
const ActionButton: React.FC<{
  onClick: () => void;
  icon: string;
  title: string;
  children?: React.ReactNode;
}> = ({ onClick, icon, title, children }) => (
  <button
    onClick={onClick}
    title={title}
    className="group flex-1 flex flex-col items-center justify-center gap-1.5 p-2 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-xl text-zinc-700 dark:text-zinc-300 transition-all duration-200 hover:bg-white dark:hover:bg-zinc-800 hover:border-blue-400/50 hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
  >
    {children || <i className={`fas ${icon} text-xl transition-transform group-hover:scale-110`}></i>}
    <span className="font-cairo text-xs font-semibold">{title}</span>
  </button>
);

/**
 * @component SecondaryActions
 * @description مكون يعرض مجموعة من الأزرار للإجراءات الثانوية مثل الخواطر، تبديل الرواية، العلامات، والبحث.
 * @deprecated هذا المكون لم يعد مستخدماً في الواجهة الرئيسية، تم استبداله بتصميم الشريط السفلي الجديد.
 */
export const SecondaryActions: React.FC<{
  onToggleNotes: () => void;
  onToggleRiwayah: () => void;
  isRiwayahChanging: boolean;
  riwayah: Riwayah;
  onToggleBookmark: () => void;
  isPageBookmarked: boolean;
  onToggleSearch: () => void;
}> = ({ onToggleNotes, onToggleRiwayah, isRiwayahChanging, riwayah, onToggleBookmark, isPageBookmarked, onToggleSearch }) => {
  return (
    <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 flex-shrink-0">
      <div className="grid grid-cols-4 gap-2">
        <ActionButton onClick={onToggleNotes} icon="fa-pen-alt" title="الخواطر" />
        <ActionButton onClick={onToggleRiwayah} icon="" title="الرواية">
          <div className={`transition-transform duration-500 ${isRiwayahChanging ? 'rotate-180' : ''}`}>
            <i className={`fas fa-sync-alt text-xl ${riwayah === 'warsh' ? 'text-cyan-500' : 'text-purple-400'}`}></i>
          </div>
        </ActionButton>
        <ActionButton onClick={onToggleBookmark} icon="" title="علامة">
            <i className={`fa-bookmark text-xl transition-all ${isPageBookmarked ? 'fas text-yellow-400' : 'far text-zinc-500'}`}></i>
        </ActionButton>
        <ActionButton onClick={onToggleSearch} icon="fa-search" title="بحث" />
      </div>
    </div>
  );
};
