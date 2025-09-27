import React from 'react';

/**
 * @component AboutModal
 * @description نافذة منبثقة لعرض معلومات حول التطبيق، بما في ذلك الإصدار، الوصف، وحقوق المطور.
 * @param {object} props - الخصائص.
 * @param {boolean} props.isOpen - حالة فتح وإغلاق النافذة.
 * @param {() => void} props.onClose - دالة لإغلاق النافذة.
 */
export const AboutModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-opacity duration-300 bg-black/70 backdrop-blur-md ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700">
          <h3 className="font-cairo text-lg text-zinc-900 dark:text-zinc-100">حول التطبيق</h3>
          <button onClick={onClose} className="text-zinc-500 dark:text-zinc-400 hover:text-red-500"><i className="fas fa-times"></i></button>
        </header>

        <div className="overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 text-center custom-scrollbar">
          {/* Header Section */}
          <div className="flex flex-col items-center gap-2">
            <i className="fas fa-quran text-4xl sm:text-5xl text-blue-500"></i>
            <h4 className="font-cairo text-2xl sm:text-3xl font-bold text-zinc-800 dark:text-zinc-200">
              النسخة
            </h4>
            <p className="font-mono text-xs sm:text-sm text-zinc-500">
            الإصدار (1.33) : 27-09-2025
            </p>
          </div>

          {/* Description Card */}
          <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700/50">
            <h5 className="font-cairo text-base sm:text-lg font-semibold mb-2 text-zinc-800 dark:text-zinc-200">
              أصل محفوظ في عالم مرقوم
            </h5>
            <p className="text-xs sm:text-sm font-rubik text-zinc-600 dark:text-zinc-400 leading-relaxed">
              تطبيق قرآني جامع يهدف إلى توفير تجربة قراءة وتدبر مميزة، مع خدمات تفاعلية غنية لكل صفحة وآية.
            </p>
          </div>

          {/* Credits and Contact Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl h-full flex flex-col justify-center">
                  <p className="font-cairo font-semibold text-zinc-700 dark:text-zinc-300">
                   تطوير: <span className="font-bold">الأخضر بن ضيف</span>
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  الحقوق لكل مسلم شرط ذكر المصدر © 2025
                  </p>
              </div>
              
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl h-full flex flex-col justify-center">
                  <p className="font-cairo font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  للتواصل والملاحظات
                  </p>
                  <a href="mailto:UrbannessAR@gmail.com" className="font-mono text-blue-600 dark:text-blue-400 hover:underline break-all">
                  UrbannessAR@gmail.com
                  </a>
              </div>
          </div>

          {/* Disclaimer */}
          <div className="text-xs text-zinc-500 dark:text-zinc-400 px-2 sm:px-4">
            <p>
              كل المحتوى تم أخذه من مصادر موثوقة وتم تدقيقه قدر الاستطاعة. نسأل الله القبول والإخلاص.
            </p>
          </div>

          {/* Dua */}
          <p className="font-cairo font-bold text-base sm:text-lg text-zinc-700 dark:text-zinc-300 pt-2 sm:pt-4">
            ولا تنسونا من صالح دعائكم
          </p>
        </div>
      </div>
    </div>
  );
};
