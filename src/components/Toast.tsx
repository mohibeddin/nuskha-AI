import React from 'react';
import type { ToastType } from '../types';

/**
 * @component Toast
 * @description مكون لعرض تنبيهات صغيرة ومؤقتة (toast notifications) في الجزء السفلي من الشاشة.
 * @param {object} props - الخصائص.
 * @param {string} props.message - الرسالة التي ستظهر في التنبيه.
 * @param {boolean} props.show - حالة التحكم في ظهور وإخفاء التنبيه.
 * @param {ToastType} props.type - نوع التنبيه (info, success, error) لتحديد الأيقونة واللون.
 */
export const Toast: React.FC<{ message: string; show: boolean; type: ToastType }> = ({ message, show, type }) => {
    // قاموس لربط نوع التنبيه بالأيقونة واللون المناسبين من FontAwesome
    const iconMap: Record<ToastType, string> = {
        success: 'fa-check-circle text-green-500',
        info: 'fa-info-circle text-blue-500',
        error: 'fa-exclamation-triangle text-red-500',
    };
    const iconClass = iconMap[type] || iconMap.info;

    return (
      <div 
        className={`
          fixed bottom-24 left-1/2 -translate-x-1/2 
          flex items-center gap-3 
          font-cairo font-semibold 
          px-5 py-3 
          rounded-xl 
          border 
          shadow-lg 
          transition-all duration-300 ease-in-out
          z-50 pointer-events-none
          bg-white/80 dark:bg-zinc-900/80
          backdrop-blur-sm
          text-zinc-800 dark:text-zinc-100
          border-zinc-200 dark:border-zinc-700
          ${show ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'}
        `}
      >
        <i className={`fas ${iconClass}`}></i>
        <span>{message}</span>
      </div>
    );
};
