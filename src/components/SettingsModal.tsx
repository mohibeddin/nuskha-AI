

import React from 'react';
import type { Theme, SwipeDirection } from '../types';

export const SettingsModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    theme: Theme;
    onThemeChange: (theme: Theme) => void;
    swipeDirection: SwipeDirection;
    onSwipeDirectionChange: (direction: SwipeDirection) => void;
    isKeepAwake: boolean;
    onKeepAwakeChange: (enabled: boolean) => void;
    isPreloadingEnabled: boolean;
    onPreloadingChange: (enabled: boolean) => void;
    isGutterShadowHidden: boolean;
    onGutterShadowChange: (enabled: boolean) => void;
    onBackup: () => void;
    onRestore: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onReset: () => void;
    onOpenAbout: () => void;
    onOpenPrivacyPolicy: () => void;
    onOpenAiLicense: () => void;
}> = ({
    isOpen, onClose, theme, onThemeChange, swipeDirection, onSwipeDirectionChange,
    isKeepAwake, onKeepAwakeChange, isPreloadingEnabled, onPreloadingChange,
    isGutterShadowHidden, onGutterShadowChange, onBackup, onRestore, onReset,
    onOpenAbout, onOpenPrivacyPolicy, onOpenAiLicense
}) => {
    if (!isOpen) return null;

    const SettingSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
        <div>
            <h4 className="font-cairo text-sm font-semibold mb-3 text-zinc-500 dark:text-zinc-400 tracking-wide uppercase">{title}</h4>
            <div className="space-y-4">{children}</div>
        </div>
    );

    const ThemeButton: React.FC<{ value: Theme; icon: string; label: string }> = ({ value, icon, label }) => (
        <button
            onClick={() => onThemeChange(value)}
            className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors ${theme === value ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
        >
            <i className={`fas ${icon} fa-fw text-xl`}></i>
            <span className="font-cairo text-sm font-semibold">{label}</span>
        </button>
    );
    
    const SwipeDirectionButton: React.FC<{ value: SwipeDirection; icon: string; label: string }> = ({ value, icon, label }) => (
        <button
            onClick={() => onSwipeDirectionChange(value)}
            className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors ${swipeDirection === value ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
        >
            <i className={`fas ${icon} fa-fw text-xl`}></i>
            <span className="font-cairo text-sm font-semibold">{label}</span>
        </button>
    );
    
    const ModernToggle: React.FC<{ id: string; enabled: boolean; onChange: (enabled: boolean) => void; }> = ({ id, enabled, onChange }) => (
      <label htmlFor={id} className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" id={id} className="sr-only peer" checked={enabled} onChange={(e) => onChange(e.target.checked)} />
        <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-blue-600"></div>
      </label>
    );

    const SettingRow: React.FC<{ icon: string; title: string; description: string; children: React.ReactNode; }> = ({ icon, title, description, children }) => (
      <div className="flex items-center justify-between gap-4 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 rounded-lg">
            <i className={`fas ${icon} text-zinc-600 dark:text-zinc-300 text-lg`}></i>
          </div>
          <div>
            <h5 className="font-cairo text-base font-semibold text-zinc-900 dark:text-zinc-100">{title}</h5>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-rubik">{description}</p>
          </div>
        </div>
        <div>{children}</div>
      </div>
    );

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700" onClick={e => e.stopPropagation()}>
                <header className="flex justify-between items-center p-3 sm:p-4 border-b border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center gap-1 sm:gap-2">
                        <h3 className="font-cairo text-base sm:text-lg min-[900px]:text-xl text-zinc-900 dark:text-zinc-100">الإعدادات</h3>
                        <button onClick={onOpenAbout} title="حول التطبيق" className="text-zinc-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors w-8 h-8 flex items-center justify-center rounded-full"><i className="fas fa-info-circle text-lg"></i></button>
                        <button onClick={onOpenPrivacyPolicy} title="سياسة الخصوصية" className="text-zinc-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors w-8 h-8 flex items-center justify-center rounded-full"><i className="fas fa-shield-alt text-lg"></i></button>
                        <button onClick={onOpenAiLicense} title="الحصول على ترخيص AI" className="text-zinc-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors w-8 h-8 flex items-center justify-center rounded-full"><i className="fas fa-key text-lg"></i></button>
                    </div>
                     <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
                        <i className="fas fa-times fa-lg"></i>
                    </button>
                </header>
                
                <div className="overflow-y-auto p-5 space-y-8">
                    <SettingSection title="المظهر">
                         <div className="flex gap-3">
                            <ThemeButton value="light" icon="fa-sun" label="فاتح" />
                            <ThemeButton value="dark" icon="fa-moon" label="داكن" />
                        </div>
                        <SettingRow
                            icon="fa-layer-group"
                            title="ظل طية المصحف"
                            description="إظهار أو إخفاء الظل في منتصف المصحف."
                        >
                            <ModernToggle id="gutter-shadow-toggle" enabled={!isGutterShadowHidden} onChange={enabled => onGutterShadowChange(!enabled)} />
                        </SettingRow>
                    </SettingSection>

                    <div className="space-y-4">
                        <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                             <label className="font-cairo text-base mb-2 block text-zinc-800 dark:text-zinc-100 font-semibold">اتجاه قلب الصفحات</label>
                             <div className="flex gap-3">
                               <SwipeDirectionButton value="horizontal" icon="fa-arrows-alt-h" label="جانبي" />
                               <SwipeDirectionButton value="vertical" icon="fa-arrows-alt-v" label="رأسي" />
                            </div>
                        </div>
                        <SettingRow
                            icon="fa-mobile-alt"
                            title="إبقاء الشاشة قيد التشغيل"
                            description="يمنع شاشة الجهاز من الإطفاء تلقائياً."
                        >
                            <ModernToggle id="keep-awake-toggle" enabled={isKeepAwake} onChange={onKeepAwakeChange} />
                        </SettingRow>
                         <SettingRow
                            icon="fa-cloud-download-alt"
                            title="التحميل المسبق للصفحات"
                            description="تحميل الصفحات المجاورة لتصفح أسرع."
                        >
                            <ModernToggle id="preloading-toggle" enabled={isPreloadingEnabled} onChange={onPreloadingChange} />
                        </SettingRow>
                    </div>

                    <SettingSection title="بيانات التطبيق">
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/80 rounded-lg border border-zinc-200 dark:border-zinc-700/60">
                                <div>
                                    <h5 className="font-cairo font-semibold text-zinc-900 dark:text-zinc-100">نسخ احتياطي للبيانات</h5>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">احفظ علاماتك، خواطرك، وإعداداتك في ملف آمن.</p>
                                </div>
                                <button onClick={onBackup} className="flex items-center gap-2 px-4 py-2 font-cairo text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                                    <i className="fas fa-download"></i>
                                    <span>تصدير</span>
                                </button>
                            </div>
                            
                            <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/80 rounded-lg border border-zinc-200 dark:border-zinc-700/60">
                                 <div>
                                    <h5 className="font-cairo font-semibold text-zinc-900 dark:text-zinc-100">استعادة البيانات</h5>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">استورد بياناتك من ملف نسخة احتياطية سابق.</p>
                                </div>
                                <label htmlFor="restore-input" className="cursor-pointer flex items-center gap-2 px-4 py-2 font-cairo text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors shadow-sm">
                                    <i className="fas fa-upload"></i>
                                    <span>استيراد</span>
                                </label>
                                <input id="restore-input" type="file" accept=".json" className="hidden" onChange={onRestore} />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/50">
                                 <div>
                                    <h5 className="font-cairo font-semibold text-red-800 dark:text-red-200">إعادة تعيين التطبيق</h5>
                                    <p className="text-sm text-red-600 dark:text-red-300 mt-1">تحذير: سيتم حذف جميع البيانات نهائياً.</p>
                                </div>
                                <button onClick={onReset} className="flex items-center gap-2 px-4 py-2 font-cairo text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                                    <i className="fas fa-trash-alt"></i>
                                    <span>إعادة تعيين</span>
                                </button>
                            </div>
                        </div>
                    </SettingSection>
                </div>
            </div>
        </div>
    );
};