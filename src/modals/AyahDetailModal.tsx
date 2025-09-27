import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { AyahData, Tadabbur } from '../data/quran-data';
import type { Favorite, Favoriteable, FavoriteType, DetailTab } from '../types';
import { PageLoader } from '../components/PageLoader';

// --- Helper Hook ---
// A simple hook to check for screen size, determining if we're on a desktop-like view.
const useIsDesktop = (breakpoint = 900) => {
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= breakpoint);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= breakpoint);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [breakpoint]);

  return isDesktop;
};


// --- Helper Components ---

const TabButton: React.FC<{
  tab: DetailTab;
  activeTab: DetailTab;
  onClick: (tab: DetailTab) => void;
  disabled?: boolean;
  children: React.ReactNode;
}> = ({ tab, activeTab, onClick, disabled = false, children }) => (
  <button
    onClick={() => onClick(tab)}
    disabled={disabled}
    className={`px-3 py-2 text-xs sm:px-4 sm:text-sm font-cairo rounded-lg transition-colors font-semibold flex-shrink-0
      ${activeTab === tab
        ? 'bg-blue-600 text-white shadow-md'
        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
      }
      ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
    `}
  >
    {children}
  </button>
);

const NavButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
    <button
        className="w-9 h-9 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        {...props}
    >
        {children}
    </button>
);

const FontButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
    <button
        className="w-9 h-9 flex items-center justify-center font-bold rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
        {...props}
    >
        <i className={`fas ${children === '+' ? 'fa-plus' : 'fa-minus'} text-xs`}></i>
    </button>
);

const LocalAiResponseSection: React.FC<{ icon: string; title: string; colorClass: string; children: React.ReactNode; }> = ({ icon, title, colorClass, children }) => (
    <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700/50 shadow-sm">
        <h4 className={`flex items-center gap-3 font-cairo text-lg font-bold mb-3 pb-2 border-b-2 ${colorClass} border-opacity-30`}>
            <i className={`fas ${icon} ${colorClass}`}></i>
            <span>{title}</span>
        </h4>
        <div className="font-rubik text-zinc-700 dark:text-zinc-300 space-y-2 leading-relaxed">
            {children}
        </div>
    </div>
);


// --- Main Component ---

export const AyahDetailModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  ayahData: AyahData | null;
  onNextAyah: () => void;
  onPrevAyah: () => void;
  isFirstAyah: boolean;
  isLastAyah: boolean;
  onReturnToFeatures: () => void;
  initialTab: DetailTab;
  onTabChange: (tab: DetailTab) => void;
  isFavorited: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number) => Favorite | undefined;
  onToggleFavorite: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number, suraName?: string, ayahNumber?: number) => void;
  onCopy: (ayah: AyahData | null) => void;
  onExport: (ayah: AyahData | null) => void;
  onShare: (ayah: AyahData | null) => void;
  onNavigateToPageService: (ayah: AyahData, tab: DetailTab) => void;
  onGetAiStudy: (ayah: AyahData) => void;
  aiStudyContent: any;
  isAiStudyLoading: boolean;
  isAiFeaturesEnabled: boolean;
  initialHeaderScroll?: number;
  onHeaderScroll?: (scrollTop: number) => void;
  initialContentScroll?: number;
  onContentScroll?: (scrollTop: number) => void;
  onAddTadabburAsNote: (tadabbur: Tadabbur) => void;
  ayahFontSize: number;
  onAyahFontSizeChange: (size: number) => void;
  contentFontSize: number;
  onContentFontSizeChange: (size: number) => void;
}> = ({
    isOpen, onClose, ayahData, onNextAyah, onPrevAyah, isFirstAyah, isLastAyah,
    onReturnToFeatures, initialTab, onTabChange, isFavorited, onToggleFavorite,
    onCopy, onExport, onShare, onNavigateToPageService, onGetAiStudy, aiStudyContent,
    isAiStudyLoading, isAiFeaturesEnabled,
    initialHeaderScroll, onHeaderScroll, initialContentScroll, onContentScroll, onAddTadabburAsNote,
    ayahFontSize: desktopAyahFontSize, onAyahFontSizeChange: onDesktopAyahFontSizeChange, 
    contentFontSize: desktopContentFontSize, onContentFontSizeChange: onDesktopContentFontSizeChange
}) => {
    const [activeTab, setActiveTab] = useState<DetailTab>(initialTab);
    const headerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const isDesktop = useIsDesktop();
    const activeTabRef = useRef(activeTab);
    const prevAyahId = useRef(ayahData?.id);

    const [tabScrollPositions, setTabScrollPositions] = useState<Record<string, number>>({});

    const [mobileAyahFontSize, setMobileAyahFontSize] = useState<number>(() => parseInt(localStorage.getItem('local_data_ayah_font_size') || '16', 10));
    const [mobileContentFontSize, setMobileContentFontSize] = useState<number>(() => parseInt(localStorage.getItem('local_data_content_font_size') || '14', 10));

    useEffect(() => { localStorage.setItem('local_data_ayah_font_size', String(mobileAyahFontSize)); }, [mobileAyahFontSize]);
    useEffect(() => { localStorage.setItem('local_data_content_font_size', String(mobileContentFontSize)); }, [mobileContentFontSize]);

    const currentAyahFontSize = isDesktop ? desktopAyahFontSize : mobileAyahFontSize;
    const currentContentFontSize = isDesktop ? desktopContentFontSize : mobileContentFontSize;
    
    const handleAyahFontChange = (amount: number) => {
        const newSize = currentAyahFontSize + amount;
        if (isDesktop) onDesktopAyahFontSizeChange(newSize);
        else setMobileAyahFontSize(prev => Math.max(14, Math.min(40, prev + amount)));
    };
    const handleContentFontChange = (amount: number) => {
        const newSize = currentContentFontSize + amount;
        if (isDesktop) onDesktopContentFontSizeChange(newSize);
        else setMobileContentFontSize(prev => Math.max(12, Math.min(30, prev + amount)));
    };

    // Effect 1: Manages the active tab state. It sets the active tab only when the modal is opened with a specific `initialTab` prop from the parent. It will NOT reset the tab during next/prev Ayah navigation because the `initialTab` prop doesn't change then.
    useEffect(() => {
        if (isOpen) {
            setActiveTab(initialTab);
        }
    }, [isOpen, initialTab]);

    // Effect 2: Manages scroll positions. It resets the scroll positions when the Ayah changes, ensuring that the view scrolls to the top for the new Ayah's content.
    useEffect(() => {
        if (isOpen && ayahData && ayahData.id !== prevAyahId.current) {
            setTabScrollPositions({}); // Clear all scroll positions for the new Ayah
        }
        prevAyahId.current = ayahData?.id;
    }, [isOpen, ayahData]);
    
    useEffect(() => {
        activeTabRef.current = activeTab;
        if (contentRef.current) {
            contentRef.current.scrollTop = tabScrollPositions[activeTab] || 0;
        }
        if (isOpen && ayahData) {
            onTabChange(activeTab);
            if (activeTab === 'ai_ayah_study' && !aiStudyContent) onGetAiStudy(ayahData);
        }
    }, [activeTab, tabScrollPositions, isOpen, ayahData, onTabChange, onGetAiStudy, aiStudyContent]);

    const handleContentScrollWithTabSaving = (e: React.UIEvent<HTMLDivElement>) => {
        const scrollTop = e.currentTarget.scrollTop;
        setTabScrollPositions(prev => ({ ...prev, [activeTabRef.current]: scrollTop }));
        onContentScroll?.(scrollTop);
    };

    if (!isOpen || !ayahData) return null;

    const isAyahFavorited = isFavorited('ayah_feature', ayahData.page, activeTab, ayahData.id);

    const tabs: { key: DetailTab, label: string }[] = [
        { key: 'tafsir_simple', label: 'الميسر' },
        { key: 'word_meanings', label: 'المعاني' },
        { key: 'tafsir_detailed', label: 'السعدي' },
        { key: 'tajweed', label: 'التجويد' },
        { key: 'translation_en', label: 'English' },
        { key: 'tadabburat', label: 'التدبرات' },
        { key: 'ai_ayah_study', label: 'تدارس' },
    ];

    const renderList = (items: string[] | undefined, emptyMessage = "لا توجد بيانات.") => {
        if (!items || items.length === 0) return <p className="text-sm text-zinc-500">{emptyMessage}</p>;
        return <ul className="list-disc pr-5 space-y-1.5">{items.map((item, index) => <li key={index} dangerouslySetInnerHTML={{ __html: item }}></li>)}</ul>;
    };

    const renderAiStudyContent = () => {
        if (isAiStudyLoading) return <div className="flex justify-center p-8"><PageLoader /></div>;
        if (!aiStudyContent || aiStudyContent.error) return <div className="text-center p-8 text-zinc-500">فشل في الحصول على الدراسة.</div>;
        const { interpretation_and_explanation, rhetorical_and_grammatical_secrets, derived_guidance_and_benefits, contemplation_axes } = aiStudyContent;
        return <div className="space-y-4" style={{ fontSize: `${currentContentFontSize}px`, lineHeight: '1.8' }}>{interpretation_and_explanation && <LocalAiResponseSection icon="fa-book-open" title="التفسير والبيان" colorClass="text-blue-500"><p><strong>المعنى الإجمالي:</strong> {interpretation_and_explanation.overall_meaning_and_vocab}</p><p><strong>سبب النزول:</strong> {interpretation_and_explanation.revelation_reason}</p><p><strong>خلاصة المفسرين:</strong> {interpretation_and_explanation.interpreters_summary}</p></LocalAiResponseSection>}{rhetorical_and_grammatical_secrets && <LocalAiResponseSection icon="fa-feather-alt" title="الأسرار البلاغية والنحوية" colorClass="text-purple-500"><p>{rhetorical_and_grammatical_secrets}</p></LocalAiResponseSection>}{derived_guidance_and_benefits && <LocalAiResponseSection icon="fa-seedling" title="الهدايات والفوائد المستنبطة" colorClass="text-teal-500"><div><h5 className="font-cairo font-semibold">فوائد إيمانية:</h5>{renderList(derived_guidance_and_benefits.faith_benefits)}</div><div><h5 className="font-cairo font-semibold">فوائد تشريعية:</h5>{renderList(derived_guidance_and_benefits.legislative_benefits)}</div><div><h5 className="font-cairo font-semibold">فوائد سلوكية:</h5>{renderList(derived_guidance_and_benefits.behavioral_benefits)}</div></LocalAiResponseSection>}{contemplation_axes && <LocalAiResponseSection icon="fa-brain" title="محاور للتدبر" colorClass="text-red-500"><div><h5 className="font-cairo font-semibold">أسئلة تدبرية:</h5>{renderList(contemplation_axes.questions)}</div><p><strong>رسالة إلى القلب:</strong> {contemplation_axes.message_to_the_heart}</p>{contemplation_axes.supplication_and_action && <> <p><strong>دعاء مستلهم:</strong> {contemplation_axes.supplication_and_action.supplication}</p><p><strong>عمل مقترح:</strong> {contemplation_axes.supplication_and_action.action}</p></>}</LocalAiResponseSection>}</div>;
    };

    const renderTabContent = () => {
        const contentProps = { style: { fontSize: `${currentContentFontSize}px`, lineHeight: '1.8' } };
        switch (activeTab) {
            case 'tafsir_simple': return <div className="font-rubik" {...contentProps} dangerouslySetInnerHTML={{ __html: ayahData.tabsit }} />;
            case 'word_meanings': if (!ayahData.maani_kalimat?.length) return <p className="text-zinc-500">لا توجد كلمات مفسرة.</p>; return <div className="space-y-3 font-rubik" {...contentProps}>{ayahData.maani_kalimat.map((k, i) => <div key={i}><span className="font-uthmani font-bold text-blue-500">{k.word}:</span> {k.meaning}</div>)}</div>;
            case 'tafsir_detailed': return <div className="font-rubik" {...contentProps} dangerouslySetInnerHTML={{ __html: ayahData.tafseer_muhaqqaq }} />;
            case 'tajweed': return <div className="font-rubik" {...contentProps} dangerouslySetInnerHTML={{ __html: ayahData.tajweed }} />;
            case 'translation_en': return <p className="text-left font-rubik" dir="ltr" {...contentProps}>{ayahData.text_en}</p>;
            case 'tadabburat': if (!ayahData.tadabburat?.length) return <p className="text-zinc-500">لا توجد تدبرات لهذه الآية.</p>; return <div className="space-y-4">{ayahData.tadabburat.map(t => <blockquote key={t.id} className="p-4 pr-6 bg-zinc-50 dark:bg-zinc-800/60 rounded-lg border-r-4 border-cyan-500"><p dangerouslySetInnerHTML={{ __html: t.ar_note }} {...contentProps}></p><footer className="flex items-center justify-between text-xs text-zinc-500 mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-700/50"><span className="font-rubik flex items-center gap-2 text-zinc-600 dark:text-zinc-400"><i className="fas fa-user-circle text-zinc-400"></i> {t.author}</span><button onClick={() => onAddTadabburAsNote(t)} className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-300 hover:text-cyan-500 dark:hover:text-cyan-200 transition-colors font-cairo font-semibold"><i className="fas fa-plus-circle"></i><span>إضافة</span></button></footer></blockquote>)}</div>;
            case 'ai_ayah_study': return renderAiStudyContent();
            default: return null;
        }
    };
    
    return (
        <div className="fixed inset-0 z-50 p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/70"></div>
            <div className="absolute inset-0 pointer-events-none backdrop-blur-md"></div>
            <div className="relative z-10 flex items-center justify-center h-full" onClick={e => e.stopPropagation()}>
                <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-4xl h-[90svh] max-h-[90svh] sm:h-auto sm:max-h-[90vh] flex flex-col min-h-0 border border-zinc-300 dark:border-zinc-700 overflow-hidden">
                    <header ref={headerRef} onScroll={onHeaderScroll ? e => onHeaderScroll(e.currentTarget.scrollTop) : undefined} className="flex-shrink-0">
                        <div className="flex items-center justify-between p-3 border-b border-zinc-300 dark:border-zinc-700">
                            <h3 className="font-cairo text-base sm:text-lg text-zinc-900 dark:text-zinc-100 truncate">سورة {ayahData.sura_name_ar} - الآية {ayahData.ayah_number}</h3>
                            <div className="flex items-center gap-1 sm:gap-2">
                                <NavButton onClick={() => onShare(ayahData)} title="مشاركة"><i className="fas fa-share-alt"></i></NavButton>
                                <button
                                    onClick={() => onToggleFavorite('ayah_feature', ayahData.page, activeTab, ayahData.id, ayahData.sura_name_ar, ayahData.ayah_number)}
                                    title={isAyahFavorited ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                                    className={`w-9 h-9 flex items-center justify-center rounded-full hover:bg-yellow-400/20 transition-colors ${isAyahFavorited ? 'text-yellow-400' : 'text-zinc-400 hover:text-yellow-400'}`}
                                >
                                    <i className={`${isAyahFavorited ? 'fas' : 'far'} fa-star text-lg`}></i>
                                </button>
                                <div className="hidden min-[900px]:flex items-center gap-1 sm:gap-2">
                                <NavButton onClick={() => onCopy(ayahData)} title="نسخ المحتوى للحافظة"><i className="fas fa-copy"></i></NavButton>
                                <NavButton onClick={() => onExport(ayahData)} title="تصدير المحتوى لملف نصي"><i className="fas fa-file-export"></i></NavButton>
                                </div>
                                <NavButton onClick={onClose} title="إغلاق"><i className="fas fa-times"></i></NavButton>
                            </div>
                        </div>
                        <div className="p-4 sm:p-5 bg-zinc-50 dark:bg-zinc-800/80 border-b border-zinc-300 dark:border-zinc-700">
                            <p
                                onClick={() => onNavigateToPageService(ayahData, activeTab)}
                                className="w-full font-uthmani text-zinc-900 dark:text-zinc-100 text-center custom-scrollbar cursor-pointer"
                                style={{
                                    fontSize: `${currentAyahFontSize}px`,
                                    lineHeight: 1.8,
                                    maxHeight: '5.4em', 
                                    overflowY: 'auto'
                                }}
                                title="الانتقال إلى موضع الآية في خدمة الصفحة"
                            >
                                {ayahData.text}
                                <span
                                    className="inline-flex items-center justify-center bg-zinc-200/70 dark:bg-zinc-700/70 border border-zinc-300 dark:border-zinc-600 rounded-full text-zinc-600 dark:text-zinc-300 mx-2 font-mono font-bold select-none align-middle"
                                    style={{
                                        width: `${currentAyahFontSize * 1.5}px`,
                                        height: `${currentAyahFontSize * 1.5}px`,
                                        fontSize: `${Math.max(10, currentAyahFontSize * 0.55)}px`
                                    }}
                                    aria-label={`الآية ${ayahData.ayah_number}`}
                                >
                                    {ayahData.ayah_number}
                                </span>
                            </p>
                        </div>
                        <div className="px-3 py-2 border-b border-zinc-300 dark:border-zinc-700">
                            <div className="flex flex-wrap items-center justify-center gap-2">
                            {tabs.map(t => {
                                if (t.key === 'ai_ayah_study' && !isAiFeaturesEnabled) return null;
                                return (
                                    <TabButton key={t.key} tab={t.key} activeTab={activeTab} onClick={setActiveTab}>
                                    {t.key === 'ai_ayah_study' ? (
                                        <span className="flex items-center gap-1.5">
                                        {t.label}
                                        <span className="text-[9px] font-mono font-bold bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 px-1.5 py-0.5 rounded-full leading-none">AI</span>
                                        </span>
                                    ) : (
                                        t.label
                                    )}
                                    </TabButton>
                                );
                            })}
                            </div>
                        </div>
                    </header>

                    <div
                        ref={contentRef}
                        onScroll={handleContentScrollWithTabSaving}
                        className="p-4 sm:p-6 overflow-y-auto flex-grow bg-zinc-50 dark:bg-zinc-900/50 custom-scrollbar transform-gpu will-change-transform"
                        style={{ contain: 'layout paint', scrollbarGutter: 'stable', overscrollBehaviorY: 'contain' }}
                    >
                        <div className="quran-content">{renderTabContent()}</div>
                    </div>

                    <footer className="p-2 border-t border-zinc-300 dark:border-zinc-700 flex-shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm">
                        {/* Mobile Footer */}
                        <div className="flex sm:hidden items-center justify-center gap-3">
                            <FontButton onClick={() => handleContentFontChange(-1)} title="تصغير خط المحتوى">-</FontButton>
                            <NavButton onClick={onPrevAyah} disabled={isFirstAyah} title="الآية السابقة"><i className="fas fa-chevron-right text-base"></i></NavButton>
                            <NavButton onClick={onReturnToFeatures} title="العودة للخدمات"><i className="fas fa-th-large text-lg"></i></NavButton>
                            <NavButton onClick={onNextAyah} disabled={isLastAyah} title="الآية التالية"><i className="fas fa-chevron-left text-base"></i></NavButton>
                            <FontButton onClick={() => handleContentFontChange(1)} title="تكبير خط المحتوى">+</FontButton>
                        </div>

                        {/* Desktop Footer */}
                        <div className="hidden sm:flex items-center justify-between gap-4 px-4">
                            <div className="flex items-center gap-2">
                                <span className="font-cairo text-xs text-zinc-700 dark:text-zinc-300 font-semibold">الآية</span>
                                <FontButton onClick={() => handleAyahFontChange(-2)} title="تصغير خط الآية">-</FontButton>
                                <FontButton onClick={() => handleAyahFontChange(2)} title="تكبير خط الآية">+</FontButton>
                            </div>
                            <div className="flex items-center gap-2">
                                <NavButton onClick={onPrevAyah} disabled={isFirstAyah} title="الآية السابقة"><i className="fas fa-chevron-right"></i></NavButton>
                                <NavButton onClick={onReturnToFeatures} title="العودة"><i className="fas fa-th-large"></i></NavButton>
                                <NavButton onClick={onNextAyah} disabled={isLastAyah} title="الآية التالية"><i className="fas fa-chevron-left"></i></NavButton>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-cairo text-xs text-zinc-700 dark:text-zinc-300 font-semibold">المحتوى</span>
                                <FontButton onClick={() => handleContentFontChange(-1)} title="تصغير خط المحتوى">-</FontButton>
                                <FontButton onClick={() => handleContentFontChange(1)} title="تكبير خط المحتوى">+</FontButton>
                            </div>
                        </div>
                    </footer>
                </div>
            </div>
        </div>
    );
};