import React, { useState, useEffect } from 'react';

// تعريف نوع لنتائج التحقق من مفتاح API
type ValidationResult = {
  key: string;
  status: 'validating' | 'valid' | 'invalid';
  message: string;
};

/**
 * @component ApiKeyModal
 * @description نافذة منبثقة لإدارة مفاتيح Gemini API.
 * تتيح للمستخدم إدخال، حفظ، والتحقق من صحة مفاتيح API الخاصة به.
 */
export const ApiKeyModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSave: (keys: string) => Promise<void>;
  savedKeys: string[];
  validationResults: ValidationResult[];
}> = ({ isOpen, onClose, onSave, savedKeys, validationResults }) => {
  // حالة لتخزين نص الإدخال الذي يحتوي على المفاتيح
  const [keysInput, setKeysInput] = useState('');

  // تأثير (Effect) لملء حقل الإدخال بالمفاتيح المحفوظة عند فتح النافذة
  useEffect(() => {
    if (isOpen) {
      setKeysInput(savedKeys.join('\n'));
    }
  }, [isOpen, savedKeys]);

  if (!isOpen) return null;

  // دالة لمعالجة النقر على زر الحفظ
  const handleSaveClick = () => {
    onSave(keysInput);
  };
  
  // تحديد ما إذا كانت عملية التحقق جارية
  const isLoading = validationResults.some(r => r.status === 'validating');

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-lg flex flex-col border border-zinc-300 dark:border-zinc-700"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700">
          <h3 className="font-cairo text-lg text-zinc-900 dark:text-zinc-100">إدارة مفاتيح API</h3>
          <button onClick={onClose} className="text-zinc-500 dark:text-zinc-400 hover:text-red-500"><i className="fas fa-times"></i></button>
        </header>
        <div className="p-5 space-y-4">
          <p className="font-rubik text-sm text-zinc-600 dark:text-zinc-400">
            لاستخدام ميزات الذكاء الاصطناعي، يرجى إدخال مفتاح API الخاص بك. يمكنك إدخال عدة مفاتيح، كل واحد في سطر منفصل، للتبديل بينها تلقائياً.
          </p>
          <textarea
            value={keysInput}
            onChange={e => setKeysInput(e.target.value)}
            rows={5}
            placeholder="أدخل مفتاح API هنا...
يمكنك إدخال مفتاح آخر في سطر جديد..."
            className="w-full bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white p-3 rounded-lg border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm leading-relaxed"
          />
          {/* قسم عرض نتائج التحقق من صحة المفاتيح */}
          {validationResults.length > 0 && (
              <div className="mt-4 space-y-2">
                  <h4 className="font-cairo text-sm font-semibold text-zinc-500 dark:text-zinc-400">نتائج التحقق:</h4>
                  <div className="max-h-32 overflow-y-auto space-y-1.5 p-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg border border-zinc-200 dark:border-zinc-700/50 custom-scrollbar">
                      {validationResults.map(result => {
                          const maskedKey = `${result.key.slice(0, 4)}...${result.key.slice(-4)}`;
                          let icon = <i className="fas fa-spinner fa-spin text-blue-500"></i>;
                          let colorClass = 'text-zinc-600 dark:text-zinc-400';
                          if (result.status === 'valid') {
                              icon = <i className="fas fa-check-circle text-green-500"></i>;
                              colorClass = 'text-green-700 dark:text-green-400';
                          } else if (result.status === 'invalid') {
                              icon = <i className="fas fa-times-circle text-red-500"></i>;
                              colorClass = 'text-red-600 dark:text-red-400';
                          }

                          return (
                              <div key={result.key} className="flex items-center gap-3 text-sm px-2 py-1">
                                  <span className="w-5 text-center">{icon}</span>
                                  <span className="font-mono text-zinc-500 dark:text-zinc-500">{maskedKey}</span>
                                  <span className={`font-cairo font-semibold ${colorClass}`}>{result.message}</span>
                              </div>
                          )
                      })}
                  </div>
              </div>
          )}
        </div>
        <footer className="p-4 flex justify-end gap-3 border-t border-zinc-300 dark:border-zinc-700">
          <button onClick={onClose} className="px-5 py-2 rounded-lg text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors font-cairo">إلغاء</button>
          <button 
            onClick={handleSaveClick}
            disabled={isLoading}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-cairo flex items-center gap-2 disabled:bg-zinc-400 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-dashed rounded-full animate-spin border-white"></div>
                <span>جاري التحقق...</span>
              </>
            ) : "حفظ والتحقق"}
          </button>
        </footer>
      </div>
    </div>
  );
};
