import React from 'react';

/**
 * @component ActionButton
 * @description مكون زر موحد للاستخدام داخل شريط الأدوات.
 * @deprecated هذا المكون لم يعد مستخدماً في التصميم الحالي.
 */
const ActionButton: React.FC<{
  onClick: () => void;
  icon: string;
  title: string;
  isActive?: boolean;
  iconColorClass?: string;
}> = ({ onClick, icon, title, isActive, iconColorClass }) => (
  <button
    onClick={onClick}
    title={title}
    className={`flex-1 flex flex-col items-center justify-center gap-1 p-2 h-16 transition-colors duration-200 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-600 dark:text-zinc-400'}`}
    aria-label={title}
  >
    <i className={`fa-lg ${icon} ${isActive && !iconColorClass ? 'text-blue-600 dark:text-blue-400' : ''} ${iconColorClass || ''}`}></i>
    <span className="font-cairo text-[11px] font-semibold mt-1">{title}</span>
  </button>
);

/**
 * @component MobileToolbar
 * @description مكون يمثل شريط الأدوات السفلي في واجهة الهاتف.
 * @deprecated هذا المكون لم يعد مستخدماً، تم استبداله بتصميم الشريط السفلي المدمج في `App.tsx`.
 */
export const MobileToolbar: React.FC<{
  onToggleIndex: () => void;
  onToggleBookmark: () => void;
  isPageBookmarked: boolean;
  onToggleAudioPlayer: () => void;
  onToggleFeatures: () => void;
  onToggleSettings: () => void;
}> = ({
  onToggleIndex,
  onToggleBookmark,
  isPageBookmarked,
  onToggleAudioPlayer,
  onToggleFeatures,
  onToggleSettings,
}) => {
  return (
    <footer className="flex-shrink-0 z-10 bg-white/95 dark:bg-black/95 backdrop-blur-sm shadow-[0_-2px_10px_rgba(0,0,0,0.1)] dark:shadow-[0_-2px_10px_rgba(0,0,0,0.3)]">
      <nav className="flex items-stretch justify-around">
        <ActionButton onClick={onToggleSettings} icon="fas fa-cog" title="الإعدادات" />
        <ActionButton onClick={onToggleFeatures} icon="fas fa-compass" title="الخدمات" />
        <ActionButton onClick={onToggleAudioPlayer} icon="fas fa-play-circle" title="استماع" />
        <ActionButton onClick={onToggleBookmark} icon={isPageBookmarked ? 'fas fa-bookmark' : 'far fa-bookmark'} title="علامة" iconColorClass={isPageBookmarked ? 'text-yellow-400' : ''} />
        <ActionButton onClick={onToggleIndex} icon="fas fa-list-ul" title="الفهرس" />
      </nav>
    </footer>
  );
};
