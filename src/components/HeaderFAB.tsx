import React, { useState } from 'react';
import type { useAppController } from '../AppController';

/**
 * @component HeaderActionButton
 * @description مكون زر فردي ضمن قائمة الزر العائم.
 * @deprecated لم يعد هذا المكون مستخدماً في التصميم الحالي.
 */
const HeaderActionButton: React.FC<{
  onClick: () => void;
  icon: string;
  title: string;
  delay: string;
}> = ({ onClick, icon, title, delay }) => (
  <div className="flex items-center justify-end gap-3 animate-fade-in-up" style={{ animationDelay: delay, animationDirection: 'reverse' }}>
    <span className="text-xs font-cairo font-semibold text-white bg-black/60 px-2.5 py-1 rounded-md shadow-md">{title}</span>
    <button
      onClick={onClick}
      title={title}
      className="w-11 h-11 flex items-center justify-center rounded-full shadow-lg transition-transform hover:scale-110 bg-white dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200"
    >
      <i className={`fas ${icon} text-lg`}></i>
    </button>
  </div>
);

/**
 * @component HeaderFAB
 * @description مكون الزر العائم (Floating Action Button) الذي كان يظهر في رأس الصفحة للوصول السريع للإعدادات والبحث.
 * @deprecated تم استبدال هذا المكون بشريط رأس الصفحة التقليدي في واجهة الكمبيوتر لتحسين تجربة المستخدم.
 */
export const HeaderFAB: React.FC<{
  controller: ReturnType<typeof useAppController>;
}> = ({ controller }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleAction = (action: () => void) => {
    action();
    setIsMenuOpen(false);
  };

  const menuItems = [
    { action: () => handleAction(() => controller.openIndexModal('suras')), icon: 'fa-list-ul', title: 'الفهرس', delay: '0ms' },
    { action: () => handleAction(() => controller.setIsSettingsModalOpen(true)), icon: 'fa-sliders-h', title: 'الإعدادات', delay: '40ms' },
    ...(controller.isFullScreenEnabled ? [{ action: () => handleAction(controller.toggleFullScreen), icon: controller.isFullScreenActive ? 'fa-compress' : 'fa-expand', title: 'ملء الشاشة', delay: '80ms' }] : []),
    { action: () => handleAction(controller.toggleFocusMode), icon: 'fa-crosshairs', title: 'تركيز', delay: '120ms' },
    { action: () => handleAction(() => controller.setIsSearchModalOpen(true)), icon: 'fa-search', title: 'بحث', delay: '160ms' },
  ];

  return (
      <div className="fixed top-4 right-4 z-50 flex flex-col items-end gap-3">
        {isMenuOpen && (
          <div className="flex flex-col gap-3">
            {menuItems.map(item => (
              <HeaderActionButton 
                key={item.title}
                onClick={item.action}
                icon={item.icon}
                title={item.title}
                delay={item.delay}
              />
            ))}
          </div>
        )}

        <button
          onClick={() => setIsMenuOpen(p => !p)}
          title={isMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
          className="w-14 h-14 flex items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-all duration-300 ease-in-out hover:scale-110 hover:bg-blue-700"
        >
          <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-plus'} text-xl transition-transform duration-300 ${isMenuOpen ? 'rotate-[225deg]' : ''}`}></i>
        </button>
      </div>
  );
};
