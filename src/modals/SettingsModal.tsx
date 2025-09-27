

import React, { useState, useEffect } from 'react';
import type { Theme, SwipeDirection, Riwayah, DownloadStatus } from '../types';
import type { Reciter } from '../data/quran-data';

export const SettingsModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onOpenAbout: () => void;
    onOpenPrivacyPolicy: () => void;
    onOpenAiLicense: () => void;
    onOpenFeedback: () => void;
    initialTab?: 'general' | 'appearance' | 'advanced' | 'data';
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
    isFooterFrameEnabled: boolean;
    onFooterFrameChange: (enabled: boolean) => void;
    onBackup: () => void;
    onRestore: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onReset: () => void;
    reciters_warsh: Reciter[];
    reciters_hafs: Reciter[];
    defaultWarshReciterId: number;
    onDefaultWarshReciterChange: (id: number) => void;
    defaultHafsReciterId: number;
    onDefaultHafsReciterChange: (id: number) => void;
    riwayah: Riwayah;
    onRiwayahChange: (riwayah: Riwayah) => void;
    showMobileNavLabels: boolean;
    onShowMobileNavLabelsChange: (enabled: boolean) => void;
    isFooterVisible: boolean;
    onFooterVisibleChange: (visible: boolean) => void;
    downloadStatus: DownloadStatus;
    onStartDownload: () => void;
    onDeleteCache: () => void;
    installPrompt: any;
    onInstall: () => void;
    isFullScreenEnabled: boolean;
    onFullScreenEnabledChange: (enabled: boolean) => void;
    isFocusModeEnabled: boolean;
    onFocusModeEnabledChange: (enabled: boolean) => void;
    isAiFeaturesEnabled: boolean;
    onAiFeaturesChange: (enabled: boolean) => void;
    onManageApiKeys: () => void;
}> = ({
    isOpen, onClose, onOpenAbout, onOpenPrivacyPolicy, onOpenAiLicense, onOpenFeedback, initialTab = 'general', theme, onThemeChange, swipeDirection, onSwipeDirectionChange,
    isKeepAwake, onKeepAwakeChange, isPreloadingEnabled, onPreloadingChange,
    isGutterShadowHidden, onGutterShadowChange, isFooterFrameEnabled, onFooterFrameChange,
    onBackup, onRestore, onReset,
    reciters_warsh, reciters_hafs, defaultWarshReciterId, onDefaultWarshReciterChange,
    defaultHafsReciterId, onDefaultHafsReciterChange,
    riwayah, onRiwayahChange,
    showMobileNavLabels, onShowMobileNavLabelsChange,
    isFooterVisible, onFooterVisibleChange,
    downloadStatus, onStartDownload, onDeleteCache,
    installPrompt, onInstall,
    isFullScreenEnabled, onFullScreenEnabledChange,
    isFocusModeEnabled, onFocusModeEnabledChange,
    isAiFeaturesEnabled, onAiFeaturesChange, onManageApiKeys
}) => {
    const [activeTab, setActiveTab] = useState(initialTab);

    useEffect(() => {
        if(isOpen) {
            setActiveTab(initialTab);
        }
    }, [isOpen, initialTab]);


    if (!isOpen) return null;

    const TabButton: React.FC<{ tab: string; icon: string; children: React.ReactNode }> = ({ tab, icon, children }) => (
        <button
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-2 text-xs sm:py-3 sm:text-sm font-cairo transition-all duration-200 ${
                activeTab === tab
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500 bg-blue-500/5 dark:bg-blue-500/10'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
            }`}
        >
            <i className={`fas ${icon} text-base sm:text-lg`}></i>
            <span>{children}</span>
        </button>
    );
    
    const SettingRow: React.FC<{ icon: string; title: string; description: string; children: React.ReactNode; }> = ({ icon, title, description, children }) => (
      <div className="flex items-center justify-between gap-4 p-2 sm:p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 rounded-lg">
            <i className={`fas ${icon} text-zinc-600 dark:text-zinc-300 text-base sm:text-lg`}></i>
          </div>
          <div>
            <h5 className="font-cairo text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100">{title}</h5>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-rubik">{description}</p>
          </div>
        </div>
        <div>{children}</div>
      </div>
    );
    
    const ModernToggle: React.FC<{ id: string; enabled: boolean; onChange: (enabled: boolean) => void; }> = ({ id, enabled, onChange }) => (
      <label htmlFor={id} className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" id={id} className="sr-only peer" checked={enabled} onChange={(e) => onChange(e.target.checked)} />
        <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-blue-600"></div>
      </label>
    );
    
    const DataActionRow: React.FC<{ title: string; description: string; children: React.ReactNode; color?: 'default' | 'red' }> = ({ title, description, children, color = 'default' }) => {
        const colorClasses = {
            default: 'bg-zinc-50 dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700/60',
            red: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800/50'
        };
        const titleColorClasses = {
            default: 'text-zinc-900 dark:text-zinc-100',
            red: 'text-red-800 dark:text-red-200'
        };
        const descriptionColorClasses = {
            default: 'text-zinc-500 dark:text-zinc-400',
            red: 'text-red-600 dark:text-red-300'
        };
    
        return (
            <div className={`flex flex-col gap-3 p-3 sm:p-4 rounded-lg border ${colorClasses[color]}`}>
                <div>
                    <h5 className={`font-cairo font-semibold text-sm ${titleColorClasses[color]}`}>{title}</h5>
                    <p className={`text-xs mt-1 ${descriptionColorClasses[color]}`}>{description}</p>
                </div>
                <div className="flex">{children}</div>
            </div>
        );
    };

    const ChoiceButton: React.FC<{ value: string; icon: string; label: string; isActive: boolean; onClick: () => void; }> = ({ value, icon, label, isActive, onClick }) => (
        <button
            onClick={onClick}
            className={`flex-1 flex flex-row items-center justify-center gap-2 sm:gap-3 p-3 rounded-lg border-2 transition-colors ${isActive ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
        >
            <i className={`fas ${icon} text-lg`}></i>
            <span className="font-cairo text-sm sm:text-base font-semibold">{label}</span>
        </button>
    );

    const renderDownloadButton = () => {
        const baseClasses = "w-full flex items-center justify-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 font-cairo text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-colors";
        switch (downloadStatus) {
            case 'idle': return <button onClick={onStartDownload} className={`${baseClasses} text-white bg-blue-600 hover:bg-blue-700`}><i className="fas fa-cloud-download-alt"></i><span>تحميل</span></button>;
            case 'preparing': return <button disabled className={`${baseClasses} text-white bg-zinc-400 cursor-not-allowed`}><i className="fas fa-spinner fa-spin"></i><span>تحضير...</span></button>;
            case 'downloading': return <button disabled className={`${baseClasses} text-white bg-zinc-400 cursor-not-allowed`}><i className="fas fa-spinner fa-spin"></i><span>جارٍ التحميل...</span></button>;
            case 'paused': return <button onClick={onStartDownload} className={`${baseClasses} text-white bg-blue-600 hover:bg-blue-700`}><i className="fas fa-play"></i><span>استئناف</span></button>;
            case 'complete': return <button disabled className={`${baseClasses} text-white bg-green-600 cursor-not-allowed`}><i className="fas fa-check-circle"></i><span>مكتمل</span></button>;
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700" onClick={e => e.stopPropagation()}>
                <header className="flex justify-between items-center p-3 sm:p-4 border-b border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center gap-1 sm:gap-2">
                        <h3 className="font-cairo text-base sm:text-lg min-[900px]:text-xl text-zinc-900 dark:text-zinc-100">الإعدادات</h3>
                        <button
                            onClick={onOpenAbout}
                            title="حول التطبيق"
                            className="text-zinc-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors w-8 h-8 flex items-center justify-center rounded-full"
                        >
                            <i className="fas fa-info-circle text-lg"></i>
                        </button>
                        <button
                            onClick={onOpenPrivacyPolicy}
                            title="سياسة الخصوصية"
                            className="text-zinc-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors w-8 h-8 flex items-center justify-center rounded-full"
                        >
                            <i className="fas fa-shield-alt text-lg"></i>
                        </button>
                         <button
                            onClick={onOpenAiLicense}
                            title="الحصول على ترخيص AI"
                            className="text-zinc-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors w-8 h-8 flex items-center justify-center rounded-full"
                        >
                            <i className="fas fa-key text-lg"></i>
                        </button>
                        <button
                            onClick={onOpenFeedback}
                            title="أفكار لتطوير التطبيق"
                            className="text-zinc-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors w-8 h-8 flex items-center justify-center rounded-full"
                        >
                            <i className="fas fa-envelope-open-text text-lg"></i>
                        </button>
                    </div>
                     <button onClick={onClose} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors" aria-label="إغلاق">
                        <i className="fas fa-times fa-lg"></i>
                    </button>
                </header>

                <div className="flex border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
                    <TabButton tab="general" icon="fa-sliders-h">عام</TabButton>
                    <TabButton tab="appearance" icon="fa-palette">المظهر</TabButton>
                    <TabButton tab="advanced" icon="fa-cogs">متقدم</TabButton>
                    <TabButton tab="data" icon="fa-database">البيانات</TabButton>
                </div>
                
                <div className="overflow-y-auto p-4 sm:p-5 space-y-5 custom-scrollbar">
                    {activeTab === 'general' && (
                        <div className="space-y-4">
                            <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                                <label className="font-cairo text-sm sm:text-base mb-2 block text-zinc-800 dark:text-zinc-100 font-semibold">الرواية الحالية</label>
                                <div className="flex gap-3">
                                    <ChoiceButton value="hafs" icon="fa-sync-alt" label="حفص" isActive={riwayah === 'hafs'} onClick={() => onRiwayahChange('hafs')} />
                                    <ChoiceButton value="warsh" icon="fa-circle-notch" label="ورش" isActive={riwayah === 'warsh'} onClick={() => onRiwayahChange('warsh')} />
                                </div>
                            </div>
                            <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                                <label className="font-cairo text-sm sm:text-base mb-2 block text-zinc-800 dark:text-zinc-100 font-semibold">اتجاه قلب الصفحات</label>
                                <div className="flex gap-3">
                                  <ChoiceButton value="horizontal" icon="fa-arrows-alt-h" label="جانبي" isActive={swipeDirection === 'horizontal'} onClick={() => onSwipeDirectionChange('horizontal')} />
                                  <ChoiceButton value="vertical" icon="fa-arrows-alt-v" label="رأسي" isActive={swipeDirection === 'vertical'} onClick={() => onSwipeDirectionChange('vertical')} />
                               </div>
                           </div>
                           <SettingRow icon="fa-mobile-alt" title="إبقاء تشغيل الشاشة" description="يمنع شاشة الجهاز من الإطفاء تلقائياً."><ModernToggle id="keep-awake-toggle" enabled={isKeepAwake} onChange={onKeepAwakeChange} /></SettingRow>
                           <SettingRow icon="fa-crosshairs" title="تفعيل وضع التركيز" description="وضع القراءة الخالي من المشتتات."><ModernToggle id="focusmode-toggle" enabled={isFocusModeEnabled} onChange={onFocusModeEnabledChange} /></SettingRow>
                           <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                               <label htmlFor="hafs-reciter" className="font-cairo text-sm sm:text-base mb-2 block text-zinc-800 dark:text-zinc-100 font-semibold">القارئ المفضل لرواية حفص</label>
                               <select id="hafs-reciter" value={defaultHafsReciterId} onChange={e => onDefaultHafsReciterChange(Number(e.target.value))} className="w-full p-2 sm:p-3 text-sm sm:text-base bg-white dark:bg-zinc-700 rounded-lg border border-zinc-300 dark:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500">
                                   {reciters_hafs.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                               </select>
                           </div>
                           <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                               <label htmlFor="warsh-reciter" className="font-cairo text-sm sm:text-base mb-2 block text-zinc-800 dark:text-zinc-100 font-semibold">القارئ المفضل لرواية ورش</label>
                               <select id="warsh-reciter" value={defaultWarshReciterId} onChange={e => onDefaultWarshReciterChange(Number(e.target.value))} className="w-full p-2 sm:p-3 text-sm sm:text-base bg-white dark:bg-zinc-700 rounded-lg border border-zinc-300 dark:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500">
                                   {reciters_warsh.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                               </select>
                           </div>
                        </div>
                    )}
                    {activeTab === 'appearance' && (
                         <div className="space-y-4">
                            <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                                 <label className="font-cairo text-sm sm:text-base mb-2 block text-zinc-800 dark:text-zinc-100 font-semibold">السمة</label>
                                 <div className="flex gap-3">
                                    <ChoiceButton value="light" icon="fa-sun" label="فاتح" isActive={theme === 'light'} onClick={() => onThemeChange('light')} />
                                    <ChoiceButton value="dark" icon="fa-moon" label="داكن" isActive={theme === 'dark'} onClick={() => onThemeChange('dark')} />
                                </div>
                            </div>
                            <SettingRow icon="fa-layer-group" title="ظل اتجاه الصفحة" description="إظهار أو إخفاء الظل الذي يبين الجهة."><ModernToggle id="gutter-shadow-toggle" enabled={!isGutterShadowHidden} onChange={enabled => onGutterShadowChange(!enabled)} /></SettingRow>
                            <SettingRow icon="fa-border-style" title="إطار الشريط السفلي" description="إظهار إطار  حول الشريط السفلي."><ModernToggle id="footer-frame-toggle" enabled={isFooterFrameEnabled} onChange={onFooterFrameChange} /></SettingRow>
                            <SettingRow icon="fa-eye" title="إظهار الشريط السفلي" description="تعطيله سيخفي الشريط عند التمرير للأسفل."><ModernToggle id="footer-visible-toggle" enabled={isFooterVisible} onChange={onFooterVisibleChange} /></SettingRow>
                            <SettingRow icon="fa-tag" title="إظهار عناوين الأزرار" description="عرض عناوين الأيقونات في الشريط السفلي."><ModernToggle id="mobile-labels-toggle" enabled={showMobileNavLabels} onChange={onShowMobileNavLabelsChange} /></SettingRow>
                        </div>
                    )}
                    {activeTab === 'advanced' && (
                         <div className="space-y-4">
                            <SettingRow icon="fa-cloud-download-alt" title="التحميل المسبق للصفحات" description="تحميل الصفحات المجاورة لتصفح أسرع."><ModernToggle id="preloading-toggle" enabled={isPreloadingEnabled} onChange={onPreloadingChange} /></SettingRow>
                            <SettingRow icon="fa-expand" title="تفعيل زر ملء الشاشة" description="إظهار زر التحكم في وضع ملء الشاشة."><ModernToggle id="fullscreen-toggle" enabled={isFullScreenEnabled} onChange={onFullScreenEnabledChange} /></SettingRow>
                            <SettingRow icon="fa-brain" title="تفعيل الميزات الذكية" description="مثل تدارس الآيات، والبحث بالمعنى."><ModernToggle id="ai-toggle" enabled={isAiFeaturesEnabled} onChange={onAiFeaturesChange} /></SettingRow>
                            <DataActionRow title="إدارة مفاتيح API" description="أضف أو حدّث مفاتيح API الخاصة بك.">
                                <button onClick={onManageApiKeys} className="w-full flex items-center justify-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 font-cairo text-xs sm:text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                                    <i className="fas fa-key"></i>
                                    <span>إدارة</span>
                                </button>
                            </DataActionRow>
                         </div>
                    )}
                    {activeTab === 'data' && (
                         <div className="space-y-4">
                            <DataActionRow title="تحميل البيانات للاستخدام دون اتصال" description="تحميل جميع الصور والبيانات للاستخدام الكامل دون نت.">
                                {renderDownloadButton()}
                            </DataActionRow>
                            {installPrompt && (
                                <DataActionRow title="تثبيت التطبيق على الجهاز" description="أضف التطبيق إلى شاشتك الرئيسية.">
                                    <button onClick={onInstall} className="w-full flex items-center justify-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 font-cairo text-xs sm:text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors shadow-sm">
                                        <i className="fas fa-mobile-alt"></i>
                                        <span>تثبيت</span>
                                    </button>
                                </DataActionRow>
                            )}
                             {downloadStatus !== 'idle' && (
                                <DataActionRow title="حذف البيانات المحملة" description="سيؤدي هذا إلى حذف جميع الصور والبيانات المحملة من جهازك." color="red">
                                    <button onClick={onDeleteCache} className="w-full flex items-center justify-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 font-cairo text-xs sm:text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                                        <i className="fas fa-trash-alt"></i>
                                        <span>حذف</span>
                                    </button>
                                </DataActionRow>
                            )}
                            <DataActionRow title="نسخ احتياطي للبيانات" description="احفظ علاماتك، خواطرك، وإعداداتك في ملف آمن.">
                                <button onClick={onBackup} className="w-full flex items-center justify-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 font-cairo text-xs sm:text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                                    <i className="fas fa-download"></i>
                                    <span>تصدير</span>
                                </button>
                            </DataActionRow>
                            <DataActionRow title="استعادة البيانات" description="استورد بياناتك من ملف نسخة احتياطية سابق.">
                                <label htmlFor="restore-input" className="cursor-pointer w-full flex items-center justify-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 font-cairo text-xs sm:text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors shadow-sm">
                                    <i className="fas fa-upload"></i>
                                    <span>استيراد</span>
                                </label>
                                <input id="restore-input" type="file" accept=".json" className="hidden" onChange={onRestore} />
                            </DataActionRow>
                            <DataActionRow title="إعادة تعيين التطبيق" description="تحذير: سيتم حذف جميع البيانات نهائياً." color="red">
                                <button onClick={onReset} className="w-full flex items-center justify-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 font-cairo text-xs sm:text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                                    <i className="fas fa-trash-alt"></i>
                                    <span>إعادة تعيين</span>
                                </button>
                            </DataActionRow>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};