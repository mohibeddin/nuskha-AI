import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { useAppController } from '../AppController';

// A smaller, refined ActionButton for the floating menu
const ActionButton: React.FC<{
  onClick: () => void;
  icon: string;
  title: string;
  isSpecial?: boolean;
  isBookmarked?: boolean;
  isRiwayahChanging?: boolean;
}> = ({ onClick, icon, title, isSpecial, isBookmarked, isRiwayahChanging }) => {
  
  // Base classes for a smaller, circular button
  const baseClasses = "w-12 h-12 flex items-center justify-center rounded-full shadow-lg transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-black";

  // Differentiating special button (features) from others
  const colorClasses = isSpecial 
    ? "bg-blue-600 text-white" 
    : "bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700";
  
  const iconAnimation = isRiwayahChanging ? 'animate-spin' : '';
  const iconColor = isBookmarked ? 'text-yellow-400' : '';

  return (
    <button
      onClick={onClick}
      title={title}
      className={`${baseClasses} ${colorClasses}`}
      aria-label={title}
    >
      <i className={`${icon} text-xl ${iconAnimation} ${iconColor}`}></i>
    </button>
  );
};

export const FocusModeFAB: React.FC<{
  controller: ReturnType<typeof useAppController>;
}> = ({ controller }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleAction = (action: () => void) => {
    action();
    setIsMenuOpen(false);
  };
  
  const menuActions = [
    { name: 'settings', action: () => controller.setIsSettingsModalOpen(true), icon: 'fas fa-sliders-h', title: 'الإعدادات' },
    { name: 'index', action: () => controller.openIndexModal('suras'), icon: 'fas fa-list-ul', title: 'الفهرس' },
    { name: 'notes', action: () => controller.setIsNotesModalOpen(true), icon: 'fas fa-pen-alt', title: 'الخواطر' },
    { name: 'bookmark', action: () => controller.handleToggleBookmark(), icon: controller.isPageBookmarked(controller.currentPage) ? 'fas fa-bookmark' : 'far fa-bookmark', title: 'علامة', isBookmarked: controller.isPageBookmarked(controller.currentPage) },
    { name: 'listen', action: () => controller.handlePlayPause(), icon: controller.isPlaying ? 'fas fa-pause' : 'fas fa-play', title: 'استماع' },
    { name: 'search', action: () => controller.setIsSearchModalOpen(true), icon: 'fas fa-search', title: 'بحث' },
    { name: 'riwayah', action: () => controller.toggleRiwayah(), icon: 'fas fa-sync-alt', title: 'الرواية', isRiwayahChanging: controller.isRiwayahChanging },
    { name: 'features', action: () => controller.setIsFeaturesModalOpen(true), icon: 'fas fa-layer-group', title: 'الخدمات', isSpecial: true },
  ];

  // Animation variants for the container and items
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
    exit: {
      opacity: 0,
      transition: {
        staggerChildren: 0.05,
        staggerDirection: -1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 10, scale: 0.95 },
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex flex-col-reverse items-center gap-3">
        {/* Main blue toggle button */}
        <button
            onClick={() => setIsMenuOpen(p => !p)}
            title={isMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-all duration-300 ease-in-out hover:scale-110 hover:bg-blue-700 ring-4 ring-white/20 dark:ring-black/20"
            aria-expanded={isMenuOpen}
        >
            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-xl transition-transform duration-300 ${isMenuOpen ? 'rotate-180' : ''}`}></i>
        </button>

        {/* Action Buttons Container - NO FRAME */}
        <AnimatePresence>
            {isMenuOpen && (
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="flex flex-col items-center gap-3"
                >
                    {/* Red Exit Button */}
                    <motion.div variants={itemVariants}>
                         <button
                            onClick={() => handleAction(controller.toggleFocusMode)}
                            title="الخروج من وضع التركيز"
                            className="w-12 h-12 flex items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition-transform hover:scale-110"
                        >
                            <i className="fas fa-times text-xl"></i>
                        </button>
                    </motion.div>
                    
                    {/* Grid of other actions */}
                    <div className="grid grid-cols-2 gap-3">
                       {menuActions.map(item => (
                            <motion.div key={item.name} variants={itemVariants}>
                                <ActionButton
                                    onClick={() => handleAction(item.action)}
                                    icon={item.icon}
                                    title={item.title}
                                    isSpecial={item.isSpecial}
                                    isBookmarked={item.isBookmarked}
                                    isRiwayahChanging={item.isRiwayahChanging}
                                />
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    </div>
  );
};