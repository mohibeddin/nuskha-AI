import React, { useState, useEffect, useRef } from 'react';

// Controller Hook
import { useAppController } from './AppController';

// Components & Data
import { ZoomableImage } from './components/ZoomableImage';
import { AudioPlayer } from './components/AudioPlayer';
import { Toast } from './components/Toast';
import { BigIconToast } from './components/BigIconToast';
import { UthmanicTextView } from './components/UthmanicTextView';
import { FocusHotCorners } from './components/FocusHotCorners';
import { PageLoader } from './components/PageLoader';
import { IMG_BASE_URL_HAFS, IMG_BASE_URL_WARSH, TOTAL_PAGES } from './constants';
import { FocusModeFAB } from './components/FocusModeFAB';


// Modals (now mostly for mobile)
import { NotesModal } from './modals/NotesModal';
import { EditNoteModal } from './modals/EditNoteModal';
import { IndexModal } from './modals/IndexModal';
import { GoToPageModal } from './modals/GoToPageModal';
import { GoToJuzModal } from './modals/GoToJuzModal';
import { SettingsModal } from './modals/SettingsModal';
import { SearchModal } from './modals/SearchModal';
import { ReciterSelectionModal } from './modals/ReciterSelectionModal';
import { RepeatModal } from './modals/RepeatModal';
import { AudioMoreOptionsMenu } from './modals/AudioMoreOptionsMenu';
import { SurahObjectiveModal } from './modals/SurahObjectiveModal';
import { ConfirmationModal } from './modals/ConfirmationModal';
import { DownloadProgressModal } from './modals/DownloadProgressModal';
import { WelcomeModal } from './modals/WelcomeModal';
import { ApiKeyModal } from './modals/ApiKeyModal';
import { AboutModal } from './modals/AboutModal';
import { PrivacyPolicyModal } from './modals/PrivacyPolicyModal';
import { AiLicenseModal } from './modals/AiLicenseModal';
import { FeedbackModal } from './modals/FeedbackModal';
import { ReviewModal } from './modals/ReviewModal';
import { LocalDataModal } from './modals/LocalDataModal';
import { FawaedModal } from './modals/FawaedModal';
import { TadabburatModal } from './modals/TadabburatModal';
import { QuranTextModal } from './modals/QuranTextModal';
import { AyahDetailModal } from './modals/AyahDetailModal';
import { GeminiResponseModal, AiResponseSection } from './modals/GeminiResponseModal';
import { FeaturesModal } from './modals/FeaturesModal';

import type { Feature, LocalDataFeature, DetailTab } from './types';


// --- Desktop-Specific Sub-components ---

const DesktopHeaderButton: React.FC<{ title: string; iconClasses: string; onClick: () => void; isActive?: boolean }> = ({ title, iconClasses, onClick, isActive }) => (
    <button onClick={onClick} title={title} className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}>
        <i className={`${iconClasses} text-lg`}></i>
    </button>
);

const MobileActionButton: React.FC<{ icon: string; title: string; onClick: () => void; iconClasses?: string; showLabel?: boolean; }> = ({ icon, title, onClick, iconClasses, showLabel }) => (
    <button onClick={onClick} title={title} className={`flex flex-col items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors ${showLabel ? 'h-14 gap-1.5' : 'h-16 gap-2'}`}>
        <i className={`${icon} ${showLabel ? 'fa-lg' : 'fa-2x'} ${iconClasses || ''}`}></i>
        {showLabel && <span className="font-cairo text-[10px] font-semibold">{title}</span>}
    </button>
);

const featureTitles: Record<Feature, string> = {
    tafsir_simple: 'التفسير الميسر',
    tafsir_detailed: 'تفسير السعدي',
    word_meanings: 'معاني الكلمات',
    tajweed: 'أحكام التجويد',
    translation_en: 'English Translation',
    listen: 'استماع',
    page_benefits: 'الفوائد والإرشادات',
    tadabburat: 'خواطر وتدبرات',
    quran_text: 'القرآن الكريم',
    ai_summary: 'ملخص الصفحة',
    ai_ayah_study: 'تدراس الآية',
    ai_page_study: 'تدارس الصفحة',
    riwayah_comparison: 'مقارنة الروايات',
    toggle_riwayah: 'تبديل الرواية',
    review: 'مراجعة الحفظ',
};

const DesktopViewerControls: React.FC<{
  showAyahControls: boolean;
  showContentControls: boolean;
  ayahFontSize: number;
  onAyahFontSizeChange: (size: number) => void;
  contentFontSize: number;
  onContentFontSizeChange: (size: number) => void;
  contentLabel?: string;
}> = ({
  showAyahControls, showContentControls,
  ayahFontSize, onAyahFontSizeChange,
  contentFontSize, onContentFontSizeChange,
  contentLabel
}) => {
  const SliderControl: React.FC<{ label: string; value: number; onChange: (val: number) => void; min: number; max: number; step: number }> =
    ({ label, value, onChange, min, max, step }) => (
      <div className="flex items-center gap-2">
        <label className="font-cairo text-xs font-semibold text-zinc-600 dark:text-zinc-400 whitespace-nowrap">{label}</label>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="w-20 md:w-24 h-2 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer"
        />
      </div>
    );

  return (
    <div className="flex items-center gap-3">
      {showAyahControls && (
        <SliderControl
          label="خط الآية"
          value={ayahFontSize}
          onChange={onAyahFontSizeChange}
          min={18} max={80} step={1}
        />
      )}
      {showContentControls && (
        <SliderControl
          label={contentLabel || "خط الشرح"}
          value={contentFontSize}
          onChange={onContentFontSizeChange}
          min={12} max={60} step={1}
        />
      )}
    </div>
  );
};

// --- Dropdown Components for Desktop Header ---

const DropdownMenu: React.FC<{ trigger: React.ReactElement<{ onClick?: () => void }>; children: React.ReactNode; }> = ({ trigger, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);
  
  const triggerWithHandler = React.cloneElement(trigger, {
      onClick: () => setIsOpen(prev => !prev)
  });

  return (
    <div ref={wrapperRef} className="relative">
      {triggerWithHandler}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 origin-top-right bg-white dark:bg-zinc-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
          <div className="py-1" role="menu" aria-orientation="vertical">
            {React.Children.map(children, child => {
              if (React.isValidElement<{ onClick: () => void }>(child)) {
                return React.cloneElement(child, {
                  onClick: () => {
                    child.props.onClick();
                    setIsOpen(false);
                  }
                });
              }
              return child;
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const DropdownItem: React.FC<{ icon: string; children: React.ReactNode; onClick: () => void; }> = ({ icon, children, onClick }) => (
    <button
      onClick={onClick}
      className="w-full text-right flex items-center gap-3 px-4 py-2 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700"
      role="menuitem"
    >
      <i className={`fas ${icon} w-5 text-center text-zinc-500 dark:text-zinc-400`}></i>
      <span className="font-cairo">{children}</span>
    </button>
);


const App: React.FC = () => {
  const controller = useAppController();
  const [mobileFooterMode, setMobileFooterMode] = useState<'read' | 'listen'>('read');
  
  // State for Desktop View
  const [desktopContentFontSize, setDesktopContentFontSize] = useState<number>(() => Number(localStorage.getItem('desktopContentFontSize_v1') || 18));
  const [desktopAyahFontSize, setDesktopAyahFontSize] = useState<number>(() => Number(localStorage.getItem('desktopAyahFontSize_v1') || 24));
  const [desktopReviewPuzzleFontSize, setDesktopReviewPuzzleFontSize] = useState<number>(() => Number(localStorage.getItem('desktopReviewPuzzleFontSize_v1') || 24));
  const [desktopReviewWordBankFontSize, setDesktopReviewWordBankFontSize] = useState<number>(() => Number(localStorage.getItem('desktopReviewWordBankFontSize_v1') || 16));


  useEffect(() => {
    localStorage.setItem('desktopContentFontSize_v1', String(desktopContentFontSize));
  }, [desktopContentFontSize]);

  useEffect(() => {
    localStorage.setItem('desktopAyahFontSize_v1', String(desktopAyahFontSize));
  }, [desktopAyahFontSize]);
  
  useEffect(() => {
    localStorage.setItem('desktopReviewPuzzleFontSize_v1', String(desktopReviewPuzzleFontSize));
  }, [desktopReviewPuzzleFontSize]);

  useEffect(() => {
    localStorage.setItem('desktopReviewWordBankFontSize_v1', String(desktopReviewWordBankFontSize));
  }, [desktopReviewWordBankFontSize]);


  // Effect to fetch AI data when desktop view changes
  useEffect(() => {
    if (controller.desktopView === 'ai_summary') {
      controller.handleGetAiSummary();
    }
    if (controller.desktopView === 'ai_page_study') {
        controller.handleGetAiPageStudy();
    }
    if (controller.desktopView === 'riwayah_comparison') {
        controller.handleGetRiwayahComparison();
    }
  }, [controller.desktopView, controller.currentPage]);

  // Effect to reset view if AI features are disabled while viewing one
  useEffect(() => {
    if (!controller.isAiFeaturesEnabled && (controller.desktopView === 'ai_summary' || controller.desktopView === 'ai_page_study' || controller.desktopView === 'riwayah_comparison')) {
      controller.setDesktopView('features');
    }
  }, [controller.isAiFeaturesEnabled, controller.desktopView]);
  
  const handleDesktopFeatureSelect = (feature: Feature) => {
    if (feature === 'listen') {
      const isMobile = window.innerWidth < 1024;
      if (isMobile) {
        setMobileFooterMode('listen');
      }
      if (!controller.isPlaying) {
        controller.handlePlayPause();
      }
    } else {
      if (feature === 'review') {
        controller.setReviewResults([]);
      }
      controller.setDesktopView(feature);
    }
  };

  const handleListenClick = () => {
    if (mobileFooterMode === 'read' && !controller.isPlaying) {
        controller.handlePlayPause();
    }
    setMobileFooterMode(prev => prev === 'read' ? 'listen' : 'read');
  };
  
  // --- Inline Components for Desktop Views ---
  
  const DesktopViewer: React.FC<{ 
    title: string; 
    children: React.ReactNode; 
    onBack: () => void; 
    controls: React.ReactNode; 
    feature: Feature;
    controller: ReturnType<typeof useAppController>;
  }> = ({ title, children, onBack, controls, feature, controller }) => {
    
    const isCurrentFeatureFavorited = controller.isFavorited('page_feature', controller.currentPage, feature);

    return (
        <div className="flex flex-col h-full bg-white dark:bg-black">
          <header className="flex items-center justify-between gap-4 p-3 border-b border-zinc-200 dark:border-zinc-800 flex-shrink-0">
             <div className="flex items-center gap-2">
                <button onClick={onBack} title="العودة للخدمات" className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                  <i className="fas fa-arrow-right"></i>
                </button>
                <h3 className="font-cairo text-xl font-bold text-zinc-900 dark:text-zinc-100 truncate">{title}</h3>
             </div>

            <div className="flex items-center gap-2">
                <DesktopHeaderButton
                    title="مشاركة"
                    iconClasses="fas fa-share-alt"
                    onClick={() => controller.handleSharePage(controller.currentPage)}
                />
                <DesktopHeaderButton
                    title={isCurrentFeatureFavorited ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                    iconClasses={`${isCurrentFeatureFavorited ? 'fas text-yellow-400' : 'far'} fa-star`}
                    onClick={() => controller.handleToggleFavorite('page_feature', controller.currentPage, feature)}
                />
                <DesktopHeaderButton
                    title="نسخ المحتوى"
                    iconClasses="fas fa-copy"
                    onClick={() => controller.handleCopyPageToClipboard(feature, controller.currentPage)}
                />
                <DesktopHeaderButton
                    title="تصدير كملف نصي"
                    iconClasses="fas fa-file-export"
                    onClick={() => controller.handleExportPageAsText(feature, controller.currentPage)}
                />

                <div className="w-px h-8 bg-zinc-200 dark:bg-zinc-700 mx-2"></div>
                
                {controls}
            </div>
          </header>
          <div className="flex-grow overflow-y-auto overflow-x-hidden">
            {children}
          </div>
        </div>
    );
  };
  
  const DesktopQuranFooter: React.FC<{ controller: ReturnType<typeof useAppController> }> = ({ controller }) => {
    const Separator = () => <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-700"></div>;
    return (
      <footer className="flex-shrink-0 flex items-center justify-between px-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-black h-12">
        <button
          onClick={controller.goToPreviousPage}
          disabled={controller.currentPage === 1 || controller.isLoading}
          className="h-10 w-10 flex items-center justify-center rounded-full disabled:opacity-50 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
          aria-label="الصفحة السابقة"
        >
          <i className="fas fa-chevron-right text-lg"></i>
        </button>
  
        <div className="flex-grow flex items-center justify-around text-zinc-600 dark:text-zinc-400 font-cairo truncate px-4">
          <button onClick={() => controller.setIsGoToModalOpen(true)} className="hover:text-blue-500 transition-colors p-2 -m-2">
            <span>ص {controller.currentPage}</span>
          </button>
          <Separator />
          <button onClick={() => controller.openIndexModal('suras')} className="hover:text-blue-500 dark:hover:text-blue-400 transition-colors flex items-baseline justify-center gap-2 p-2 -m-2" title="فهرس السور">
            {controller.currentSura && (
              <>
                 <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 hidden lg:inline">[{controller.currentSura.id}]</span>
                <span className="font-cairo text-base font-bold text-zinc-800 dark:text-zinc-200">{controller.currentSura.name}</span>
                 <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 hidden lg:inline">[{controller.currentSura.ayahs}]</span>
              </>
            )}
          </button>
          <Separator />
          <button onClick={() => controller.setIsGoToJuzModalOpen(true)} className="hover:text-blue-500 transition-colors p-2 -m-2">
            <span>ج {controller.currentJuz?.id}</span>
          </button>
        </div>
  
        <button
          onClick={controller.goToNextPage}
          disabled={controller.currentPage === TOTAL_PAGES || controller.isLoading}
          className="h-10 w-10 flex items-center justify-center rounded-full disabled:opacity-50 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
          aria-label="الصفحة التالية"
        >
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
      </footer>
    );
  };

  const PageFeaturesDesktop: React.FC<{ onSelect: (feature: Feature) => void, isAiFeaturesEnabled: boolean }> = ({ onSelect, isAiFeaturesEnabled }) => {
    const featureOptions: { value: Feature, label: string, icon: string, iconClasses: string }[] = [
        { value: 'quran_text', label: featureTitles['quran_text'], icon: 'fa-book-open', iconClasses:'text-green-500' },
        { value: 'word_meanings', label: featureTitles['word_meanings'], icon: 'fa-lightbulb', iconClasses:'text-yellow-500' },
        { value: 'tafsir_simple', label: featureTitles['tafsir_simple'], icon: 'fa-book-open', iconClasses:'text-blue-500' },
        { value: 'tafsir_detailed', label: featureTitles['tafsir_detailed'], icon: 'fa-book-reader', iconClasses:'text-indigo-500' },
        { value: 'page_benefits', label: featureTitles['page_benefits'], icon: 'fa-seedling', iconClasses:'text-teal-500' },
        { value: 'tajweed', label: featureTitles['tajweed'], icon: 'fa-graduation-cap', iconClasses:'text-orange-500' },
        { value: 'translation_en', label: featureTitles['translation_en'], icon: 'fa-globe', iconClasses:'text-purple-500' },
        { value: 'tadabburat', label: featureTitles['tadabburat'], icon: 'fa-comment-dots', iconClasses:'text-cyan-500' },
    ];
    
    return (
      <div className="p-6 h-full flex flex-col">
        <h3 className="font-cairo text-3xl font-bold text-zinc-800 dark:text-zinc-200 mb-6 text-center bg-white dark:bg-zinc-900 py-4 px-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          خدمات الصفحة {controller.currentPage}
        </h3>
        <div className="grid grid-cols-2 gap-4 flex-grow">
          {featureOptions.map(({ value, label, icon, iconClasses }) => (
            <button
              key={value}
              onClick={() => onSelect(value)}
              className="group w-full h-full flex flex-col items-center justify-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-zinc-800 dark:text-zinc-200 transition-all duration-200 hover:bg-white dark:hover:bg-zinc-800/80 hover:border-blue-400/50 hover:shadow-lg hover:-translate-y-1"
            >
              <i className={`fas ${icon} fa-3x ${iconClasses} transition-transform group-hover:scale-110`}></i>
              <span className="font-cairo text-base text-center font-bold">{label}</span>
            </button>
          ))}
          <div className="col-span-2">
            <button
            onClick={() => onSelect('review')}
            className="group w-full h-full flex flex-row items-center justify-center gap-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 rounded-2xl text-blue-800 dark:text-blue-200 transition-all duration-200 hover:bg-white dark:hover:bg-blue-900/30 hover:border-blue-400/50 hover:shadow-lg hover:-translate-y-1"
            >
            <i className={`fas fa-puzzle-piece fa-3x text-blue-500 transition-transform group-hover:scale-110`}></i>
            <span className="font-cairo text-lg text-center font-bold flex items-center gap-2">{featureTitles['review']}</span>
            </button>
          </div>
          {isAiFeaturesEnabled && (
            <>
              <div className="col-span-2">
                  <button
                  onClick={() => onSelect('ai_summary')}
                  className="group w-full h-full flex flex-row items-center justify-center gap-4 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/50 rounded-2xl text-purple-800 dark:text-purple-200 transition-all duration-200 hover:bg-white dark:hover:bg-purple-900/30 hover:border-purple-400/50 hover:shadow-lg hover:-translate-y-1"
                  >
                  <i className={`fas fa-brain fa-3x text-purple-500 transition-transform group-hover:scale-110`}></i>
                  <span className="font-cairo text-lg text-center font-bold flex items-center gap-2">{featureTitles['ai_summary']} <span className="text-[10px] font-mono font-bold bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 px-1.5 py-0.5 rounded-full">AI</span></span>
                  </button>
              </div>
              <div className="col-span-2">
                  <button
                  onClick={() => onSelect('ai_page_study')}
                  className="group w-full h-full flex flex-row items-center justify-center gap-4 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/50 rounded-2xl text-purple-800 dark:text-purple-200 transition-all duration-200 hover:bg-white dark:hover:bg-purple-900/30 hover:border-purple-400/50 hover:shadow-lg hover:-translate-y-1"
                  >
                  <i className={`fas fa-microscope fa-3x text-purple-500 transition-transform group-hover:scale-110`}></i>
                  <span className="font-cairo text-lg text-center font-bold flex items-center gap-2">{featureTitles['ai_page_study']} <span className="text-[10px] font-mono font-bold bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 px-1.5 py-0.5 rounded-full">AI</span></span>
                  </button>
              </div>
              <div className="col-span-2">
                  <button
                  onClick={() => onSelect('riwayah_comparison')}
                  className="group w-full h-full flex flex-row items-center justify-center gap-4 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/50 rounded-2xl text-purple-800 dark:text-purple-200 transition-all duration-200 hover:bg-white dark:hover:bg-purple-900/30 hover:border-purple-400/50 hover:shadow-lg hover:-translate-y-1"
                  >
                  <i className={`fas fa-balance-scale fa-3x text-purple-500 transition-transform group-hover:scale-110`}></i>
                  <span className="font-cairo text-lg text-center font-bold flex items-center gap-2">{featureTitles['riwayah_comparison']} <span className="text-[10px] font-mono font-bold bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 px-1.5 py-0.5 rounded-full">AI</span></span>
                  </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };
  
  const DesktopLocalDataView: React.FC<{ feature: LocalDataFeature }> = ({ feature }) => {
    const { pageAyahs, coreDataStatus } = controller;

    const renderContent = (ayah: any) => { // Use 'any' to match existing structure temporarily
        switch (feature) {
            case 'tafsir_simple': return <div className="font-rubik whitespace-pre-wrap" dir="rtl" dangerouslySetInnerHTML={{ __html: ayah.tabsit }} />;
            case 'tafsir_detailed': return <div className="font-rubik whitespace-pre-wrap" dir="rtl" dangerouslySetInnerHTML={{ __html: ayah.tafseer_muhaqqaq }} />;
            case 'tajweed': return <div className="font-rubik whitespace-pre-wrap" dir="rtl" dangerouslySetInnerHTML={{ __html: ayah.tajweed }} />;
            case 'translation_en': return <p className="text-left font-rubik whitespace-pre-wrap" dir="ltr">{ayah.text_en}</p>;
            case 'word_meanings':
                if (!ayah.maani_kalimat || ayah.maani_kalimat.length === 0) return <p className="font-rubik text-zinc-500">لا توجد كلمات مفسرة.</p>;
                return <div className="space-y-3 font-rubik" dir="rtl">{ayah.maani_kalimat.map((k: any, i: number) => <div key={i}><span className="font-uthmani font-bold text-blue-500">{k.word}:</span> {k.meaning}</div>)}</div>;
        }
    };

    if (coreDataStatus === 'loading') return (
        <div className="flex-grow flex items-center justify-center h-full">
            <div className="flex flex-col items-center justify-center">
                <PageLoader />
                <p className="mt-4 font-cairo text-zinc-600 dark:text-zinc-400">جاري تحميل البيانات</p>
                <p className="text-sm font-rubik text-zinc-500 dark:text-zinc-500">(للمرة الأولى فقط)</p>
            </div>
        </div>
    );
    if (coreDataStatus === 'error') return <div className="p-8 text-center text-zinc-500">فشل تحميل البيانات. الرجاء التحقق من اتصالك بالإنترنت.</div>;
    
    return <div className="p-4 space-y-6">{pageAyahs.map(ayah => 
        <div key={ayah.id} onClick={() => controller.handleAyahSelect(ayah, feature)} className="bg-zinc-50 dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-blue-400/50 cursor-pointer transition-colors">
            <p className="font-uthmani text-zinc-900 dark:text-zinc-100 text-center leading-loose" style={{ fontSize: `${desktopAyahFontSize}px` }}>
              {ayah.text}
              <span 
                className="inline-flex items-center justify-center bg-zinc-200/70 dark:bg-zinc-700/70 border border-zinc-300 dark:border-zinc-600 rounded-full text-zinc-600 dark:text-zinc-300 mx-2 font-mono font-bold select-none align-middle"
                style={{
                  width: `${desktopAyahFontSize * 1.5}px`,
                  height: `${desktopAyahFontSize * 1.5}px`,
                  fontSize: `${Math.max(12, desktopAyahFontSize * 0.55)}px`
                }}
              >
                {ayah.ayah_number}
              </span>
            </p>
            <hr className="border-zinc-200 dark:border-zinc-700 my-4" />
            <div className="quran-content text-right" style={{ fontSize: `${desktopContentFontSize}px`, lineHeight: 1.7 }}>
                {renderContent(ayah)}
            </div>
        </div>
    )}</div>;
  };
  
  const DesktopFawaedView: React.FC = () => {
    const { pageFawaed, coreDataStatus } = controller;

    if (coreDataStatus === 'loading') return (
        <div className="flex-grow flex items-center justify-center h-full">
            <div className="flex flex-col items-center justify-center">
                <PageLoader />
                <p className="mt-4 font-cairo text-zinc-600 dark:text-zinc-400">جاري تحميل البيانات</p>
                <p className="text-sm font-rubik text-zinc-500 dark:text-zinc-500">(للمرة الأولى فقط)</p>
            </div>
        </div>
    );
    if (coreDataStatus === 'error') return <div className="p-8 text-center text-zinc-500">فشل تحميل البيانات. الرجاء التحقق من اتصالك بالإنترنت.</div>;
    if (pageFawaed.length === 0) return <div className="p-8 text-center text-zinc-500">لا توجد فوائد لهذه الصفحة.</div>;

    const allItems = pageFawaed.flatMap(c => c.split('•').filter(s => s.trim()));

    return (
        <ol className="p-4 space-y-3 custom-ol">
            {allItems.map((item, index) => (
                <li key={index} className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
                    <p 
                      className="flex-1 quran-content text-zinc-800 dark:text-zinc-200"
                      dangerouslySetInnerHTML={{ __html: item.trim() }} 
                      style={{ fontSize: `${desktopContentFontSize}px`, lineHeight: 1.7 }}
                    ></p>
                </li>
            ))}
        </ol>
    );
  };
  
  const DesktopTadabburatView: React.FC = () => {
    const { pageAyahs, coreDataStatus, handleAddTadabburAsNote, handleAyahSelect } = controller;
    const ayahsWithTadabbur = pageAyahs.filter(a => a.tadabburat && a.tadabburat.length > 0);

    if (coreDataStatus === 'loading') return (
        <div className="flex-grow flex items-center justify-center h-full">
            <div className="flex flex-col items-center justify-center">
                <PageLoader />
                <p className="mt-4 font-cairo text-zinc-600 dark:text-zinc-400">جاري تحميل البيانات</p>
                <p className="text-sm font-rubik text-zinc-500 dark:text-zinc-500">(للمرة الأولى فقط)</p>
            </div>
        </div>
    );
    if (coreDataStatus === 'error') return <div className="p-8 text-center text-zinc-500">فشل تحميل البيانات. الرجاء التحقق من اتصالك بالإنترنت.</div>;
    if (ayahsWithTadabbur.length === 0) return <div className="flex-grow flex items-center justify-center text-center p-8 text-zinc-500">لا توجد تدبرات لهذه الصفحة.</div>;

    return <div className="p-4"><div className="space-y-6">{ayahsWithTadabbur.map(ayah => 
        <div key={ayah.id} className="bg-zinc-50 dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <button onClick={() => handleAyahSelect(ayah, 'tadabburat')} className="w-full">
              <p className="font-uthmani text-zinc-900 dark:text-zinc-100 text-center leading-loose" style={{ fontSize: `${desktopAyahFontSize}px` }}>
                {ayah.text}
                <span className="inline-flex items-center justify-center bg-zinc-200/70 dark:bg-zinc-700/70 border border-zinc-300 dark:border-zinc-600 rounded-full text-zinc-600 dark:text-zinc-300 mx-2 font-mono font-bold select-none align-middle" style={{ width: `${desktopAyahFontSize * 1.5}px`, height: `${desktopAyahFontSize * 1.5}px`, fontSize: `${Math.max(12, desktopAyahFontSize * 0.55)}px` }}>
                  {ayah.ayah_number}
                </span>
              </p>
            </button>
            <hr className="border-zinc-200 dark:border-zinc-700 my-4" />
            <div className="space-y-3">
                {ayah.tadabburat?.map((t) => 
                    <blockquote key={t.id} className="p-4 pr-6 bg-white dark:bg-zinc-800/60 rounded-lg border-r-4 border-cyan-500 dark:border-cyan-400 shadow-sm">
                        <p className="quran-content whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: t.ar_note }} style={{ fontSize: `${desktopContentFontSize}px`, lineHeight: 1.7 }}></p>
                        <footer className="flex items-center justify-between text-xs text-zinc-500 mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-700/50">
                            <span className="font-rubik flex items-center gap-2 text-zinc-600 dark:text-zinc-400"><i className="fas fa-user-circle text-zinc-400"></i> {t.author}</span>
                            <button onClick={(e) => { e.stopPropagation(); handleAddTadabburAsNote(t); }} title="إضافة إلى خواطري" className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-300 hover:text-cyan-500 dark:hover:text-cyan-200 transition-colors font-cairo font-semibold">
                                <i className="fas fa-plus-circle"></i>
                                <span>إضافة</span>
                            </button>
                        </footer>
                    </blockquote>
                )}
            </div>
        </div>
    )}</div></div>;
  };

  const DesktopAiSummaryView: React.FC = () => {
    const { geminiSummary, isGeminiSummaryLoading } = controller;
  
    if (isGeminiSummaryLoading) {
      return (
        <div className="flex-grow flex items-center justify-center h-full">
          <div className="flex flex-col items-center justify-center">
            <PageLoader />
            <p className="mt-4 font-cairo text-zinc-600 dark:text-zinc-400">جاري تحليل الصفحة...</p>
          </div>
        </div>
      );
    }
  
    if (!geminiSummary || typeof geminiSummary !== 'object') {
      return (
        <div className="flex-grow flex items-center justify-center h-full">
           <div className="flex flex-col items-center justify-center p-4 text-center">
                <i className="fas fa-exclamation-circle fa-3x mb-4 text-zinc-500"></i>
                <p className="font-cairo text-zinc-600 dark:text-zinc-400">لا توجد بيانات لعرضها.</p>
                <p className="text-sm font-rubik text-zinc-500 dark:text-zinc-500">قد يكون هناك خطأ في الاتصال أو مفتاح API.</p>
            </div>
        </div>
      );
    }
  
    const { central_message_and_meaning, main_topics_map, practical_guidance } = geminiSummary;
    const renderList = (items: string[] | undefined, emptyMessage: string = "لا توجد بيانات.") => {
        if (!items || items.length === 0) {
          return <p className="text-sm text-zinc-500 dark:text-zinc-400">{emptyMessage}</p>;
        }
        return (
          <ul className="list-disc pr-5 space-y-1.5">
            {items.map((item, index) => <li key={index} dangerouslySetInnerHTML={{ __html: item }}></li>)}
          </ul>
        );
    };
  
    return (
      <div className="p-4 space-y-4" style={{ fontSize: `${desktopContentFontSize}px`, lineHeight: 1.8 }}>
        <AiResponseSection icon="fa-bullseye" title="الرسالة المحورية والمعنى العام" colorClass="text-blue-500">
            <p>{central_message_and_meaning || "لا يوجد محتوى."}</p>
        </AiResponseSection>
        <AiResponseSection icon="fa-map-signs" title="خارطة المواضيع الرئيسية" colorClass="text-indigo-500">
            {renderList(main_topics_map)}
        </AiResponseSection>
        <AiResponseSection icon="fa-shoe-prints" title="أبرز الهدايات العملية" colorClass="text-teal-500">
            {renderList(practical_guidance)}
        </AiResponseSection>
      </div>
    );
  };
  
  const DesktopAiPageStudyView: React.FC = () => {
    const { geminiPageStudy, isGeminiPageStudyLoading } = controller;
  
    if (isGeminiPageStudyLoading) {
      return (
        <div className="flex-grow flex items-center justify-center h-full">
          <div className="flex flex-col items-center justify-center">
            <PageLoader />
            <p className="mt-4 font-cairo text-zinc-600 dark:text-zinc-400">جاري تدارس الصفحة...</p>
          </div>
        </div>
      );
    }
  
    if (!geminiPageStudy || typeof geminiPageStudy !== 'object') {
       return (
        <div className="flex-grow flex items-center justify-center h-full">
           <div className="flex flex-col items-center justify-center p-4 text-center">
                <i className="fas fa-exclamation-circle fa-3x mb-4 text-zinc-500"></i>
                <p className="font-cairo text-zinc-600 dark:text-zinc-400">لا توجد بيانات لعرضها.</p>
                <p className="text-sm font-rubik text-zinc-500 dark:text-zinc-500">قد يكون هناك خطأ في الاتصال أو مفتاح API.</p>
            </div>
        </div>
      );
    }
  
    const { 
        context_and_revelation, 
        thematic_and_narrative_analysis, 
        rulings_and_legislative_purposes,
        major_tafsirs_summary,
        rhetorical_subtleties,
        contemplation_axes
    } = geminiPageStudy;

    const renderList = (items: string[] | undefined, emptyMessage: string = "لا توجد بيانات.") => {
        if (!items || items.length === 0) {
          return <p className="text-sm text-zinc-500 dark:text-zinc-400">{emptyMessage}</p>;
        }
        return (
          <ul className="list-disc pr-5 space-y-1.5">
            {items.map((item, index) => <li key={index} dangerouslySetInnerHTML={{ __html: item }}></li>)}
          </ul>
        );
    };
  
    return (
      <div className="p-4 space-y-4" style={{ fontSize: `${desktopContentFontSize}px`, lineHeight: 1.8 }}>
        <AiResponseSection icon="fa-link" title="السياق العام وأسباب النزول" colorClass="text-amber-500">
            <div className="space-y-3">
                <div>
                    <h5 className="font-cairo font-semibold text-zinc-800 dark:text-zinc-200">أ. الربط الموضوعي:</h5>
                    <p>{context_and_revelation?.thematic_connection || "لا يوجد محتوى."}</p>
                </div>
                <div>
                    <h5 className="font-cairo font-semibold text-zinc-800 dark:text-zinc-200">ب. أسباب النزول (إن وجدت):</h5>
                    <p>{context_and_revelation?.revelation_reasons || "لا يوجد محتوى."}</p>
                </div>
            </div>
        </AiResponseSection>

        <AiResponseSection icon="fa-puzzle-piece" title="التحليل الموضوعي والقصصي" colorClass="text-cyan-500">
            <div className="space-y-3">
                <div>
                    <h5 className="font-cairo font-semibold text-zinc-800 dark:text-zinc-200">أ. تفصيل المواضيع:</h5>
                    {thematic_and_narrative_analysis?.detailed_topics?.length > 0 ? (
                        <div className="space-y-2 mt-2">
                        {thematic_and_narrative_analysis.detailed_topics.map((topic: {title: string, explanation: string}, index: number) => (
                            <div key={index}>
                                <strong className="font-cairo">{topic.title}:</strong>
                                <p>{topic.explanation}</p>
                            </div>
                        ))}
                        </div>
                    ) : <p className="text-sm text-zinc-500 dark:text-zinc-400">لا يوجد محتوى.</p>}
                </div>
                <div>
                    <h5 className="font-cairo font-semibold text-zinc-800 dark:text-zinc-200">ب. تحليل القصص والأمثال:</h5>
                    <p>{thematic_and_narrative_analysis?.stories_and_parables_analysis || "لا يوجد محتوى."}</p>
                </div>
            </div>
        </AiResponseSection>
        
        <AiResponseSection icon="fa-gavel" title="الأحكام والمقاصد التشريعية" colorClass="text-green-500">
            <div className="space-y-3">
                <div>
                    <h5 className="font-cairo font-semibold text-zinc-800 dark:text-zinc-200">أ. الأحكام الفقهية:</h5>
                    {renderList(rulings_and_legislative_purposes?.fiqh_rulings)}
                </div>
                <div>
                    <h5 className="font-cairo font-semibold text-zinc-800 dark:text-zinc-200">ب. الفوائد التشريعية والسياسية:</h5>
                    {renderList(rulings_and_legislative_purposes?.legislative_benefits)}
                </div>
            </div>
        </AiResponseSection>

        <AiResponseSection icon="fa-book-reader" title="خلاصة التفاسير الكبرى" colorClass="text-indigo-500">
            <p>{major_tafsirs_summary || "لا يوجد محتوى."}</p>
        </AiResponseSection>

        <AiResponseSection icon="fa-feather-alt" title="اللطائف البلاغية والبيانية" colorClass="text-purple-500">
            {renderList(rhetorical_subtleties)}
        </AiResponseSection>
        
        <AiResponseSection icon="fa-brain" title="محاور للتدبر والتفكر" colorClass="text-red-500">
            {renderList(contemplation_axes?.questions, "لا توجد أسئلة تدبرية مقترحة.")}
        </AiResponseSection>
      </div>
    );
  };

  const DesktopRiwayahComparisonView: React.FC = () => {
    const { riwayahComparison, isRiwayahComparisonLoading } = controller;

    if (isRiwayahComparisonLoading) {
      return (
        <div className="flex-grow flex items-center justify-center h-full">
          <div className="flex flex-col items-center justify-center">
            <PageLoader />
            <p className="mt-4 font-cairo text-zinc-600 dark:text-zinc-400">جاري مقارنة الروايات...</p>
          </div>
        </div>
      );
    }
    if (!riwayahComparison || typeof riwayahComparison !== 'object' || riwayahComparison.error) {
       return (
        <div className="flex-grow flex items-center justify-center h-full">
           <div className="flex flex-col items-center justify-center p-4 text-center">
                <i className="fas fa-exclamation-circle fa-3x mb-4 text-zinc-500"></i>
                <p className="font-cairo text-zinc-600 dark:text-zinc-400">{riwayahComparison?.error || 'لا توجد بيانات لعرضها.'}</p>
                <p className="text-sm font-rubik text-zinc-500 dark:text-zinc-500">قد يكون هناك خطأ في الاتصال أو مفتاح API.</p>
            </div>
        </div>
      );
    }

    const { systematic_differences, word_specific_differences, impact_on_meaning, verse_count_differences } = riwayahComparison;

    return (
      <div className="p-4 space-y-4" style={{ fontSize: `${desktopContentFontSize}px`, lineHeight: 1.8 }}>
        <AiResponseSection icon="fa-ruler-combined" title="فروقات الأصول" colorClass="text-amber-500">
          {systematic_differences?.length > 0 ? (
            <div className="space-y-4">
              {systematic_differences.map((diff: any, index: number) => (
                <div key={index}>
                  <h5 className="font-cairo font-semibold text-zinc-800 dark:text-zinc-200">{diff.rule_name}</h5>
                  <p>{diff.explanation}</p>
                  {diff.occurrences?.length > 0 && (
                    <p className="text-sm mt-1 text-zinc-600 dark:text-zinc-400"><b>المواضع:</b> {diff.occurrences.join('، ')}</p>
                  )}
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-zinc-500 dark:text-zinc-400">لا توجد فروقات أصولية في هذه الصفحة.</p>}
        </AiResponseSection>

        <AiResponseSection icon="fa-file-word" title="فروقات الفرش (الكلمات المفردة)" colorClass="text-cyan-500">
          {word_specific_differences?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right border-collapse">
                <thead className="font-cairo text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800">
                  <tr>
                    <th className="p-2 border border-zinc-300 dark:border-zinc-600">الآية</th>
                    <th className="p-2 border border-zinc-300 dark:border-zinc-600 font-uthmani">الكلمة</th>
                    <th className="p-2 border border-zinc-300 dark:border-zinc-600 font-uthmani">قراءة حفص</th>
                    <th className="p-2 border border-zinc-300 dark:border-zinc-600 font-uthmani">قراءة ورش</th>
                  </tr>
                </thead>
                <tbody>
                  {word_specific_differences.map((item: any, index: number) => (
                    <tr key={index} className="font-uthmani odd:bg-white dark:odd:bg-zinc-900 even:bg-zinc-50 dark:even:bg-zinc-800/50">
                      <td className="p-2 border border-zinc-300 dark:border-zinc-600 font-mono text-center">{item.verse_number}</td>
                      <td className="p-2 border border-zinc-300 dark:border-zinc-600">{item.word_in_script}</td>
                      <td className="p-2 border border-zinc-300 dark:border-zinc-600">{item.hafs_reading}</td>
                      <td className="p-2 border border-zinc-300 dark:border-zinc-600">{item.warsh_reading}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-sm text-zinc-500 dark:text-zinc-400">لا توجد فروقات فرشية في هذه الصفحة.</p>}
        </AiResponseSection>
        
        <AiResponseSection icon="fa-lightbulb" title="الأثر المترتب على المعنى" colorClass="text-green-500">
          {impact_on_meaning?.length > 0 ? (
            <div className="space-y-3">
              {impact_on_meaning.map((impact: any, index: number) => (
                <div key={index}>
                  <p><strong className="font-uthmani">{impact.word_in_script}:</strong> {impact.explanation}</p>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-zinc-500 dark:text-zinc-400">لا يوجد أثر ملحوظ على المعنى.</p>}
        </AiResponseSection>
        
        <AiResponseSection icon="fa-sort-numeric-down" title="الاختلاف في عد الآي والرسم" colorClass="text-indigo-500">
          <p>{verse_count_differences || "لا توجد فروقات مذكورة."}</p>
        </AiResponseSection>
      </div>
    );
  };

  const audioPlayerProps = {
    isPlaying: controller.isPlaying,
    isContinuousPlay: controller.isContinuousPlay,
    onPlayPause: controller.handlePlayPause,
    onToggleContinuousPlay: () => controller.setIsContinuousPlay(prev => !prev),
    audioRef: controller.audioRef,
    currentPage: controller.currentPage,
    totalPages: TOTAL_PAGES,
    onNext: controller.goToNextPage,
    onPrev: controller.goToPreviousPage,
    selectedReciter: controller.selectedReciter,
    currentSura: controller.currentSura,
    currentJuz: controller.currentJuz,
    repeatState: controller.repeatState,
    onToggleRepeatModal: () => controller.setIsRepeatModalOpen(prev => !prev),
    onToggleMoreOptions: () => controller.setIsMoreOptionsOpen(prev => !prev),
    sleepTimerActive: controller.sleepTimer.active,
    onGoToSuraIndex: controller.handleGoToSuraIndexFromPlayer,
    onGoToPage: () => controller.setIsGoToModalOpen(true),
    onGoToJuz: () => controller.setIsGoToJuzModalOpen(true),
    onToggleReciterModal: controller.onToggleReciterModal,
  };

  const baseUrl = controller.riwayah === 'hafs' ? IMG_BASE_URL_HAFS : IMG_BASE_URL_WARSH;
  const prevPageUrl = controller.currentPage > 1 ? `${baseUrl}${controller.currentPage - 1}.webp?v=2` : '';
  const nextPageUrl = controller.currentPage < TOTAL_PAGES ? `${baseUrl}${controller.currentPage + 1}.webp?v=2` : '';

  // --- New icon logic for Desktop ---
  const desktopRiwayahIcon = `fas ${controller.riwayah === 'warsh' ? 'fa-circle-notch' : 'fa-sync-alt'} ${controller.isRiwayahChanging ? 'animate-spin' : ''}`;
  
  // --- New icon logic for Mobile ---
  const mobileRiwayahBaseIcon = controller.riwayah === 'warsh'
    ? 'fas fa-circle-notch'
    : 'fas fa-sync-alt';


  return (
    <div dir="rtl" className="h-screen text-zinc-800 dark:text-zinc-200 font-rubik flex flex-col antialiased transition-colors duration-300 bg-white dark:bg-black">
      
      {/* Main Content Area */}
      <div className="h-full">
        {/* --- MOBILE VIEW --- */}
        <div className="min-[900px]:hidden h-full flex flex-col bg-white dark:bg-black">
            {/* Header */}
            {!controller.isFocusModeActive && (
                <header className="relative flex-shrink-0 border-b border-zinc-300 dark:border-zinc-700 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-sm">
                    { !controller.isFooterVisible && mobileFooterMode === 'listen' ? (
                        <AudioPlayer {...audioPlayerProps} onClose={() => setMobileFooterMode('read')} showCloseButton={true} bgColorClass="bg-transparent" progressBarPosition="bottom" />
                    ) : (
                        <div className="flex items-center justify-between px-2 py-2">
                            <div className="flex items-center gap-0">
                                <button onClick={() => controller.openIndexModal('suras')} title="الفهرس" className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                                    <i className="fas fa-list-ul text-lg"></i>
                                </button>
                                <button onClick={() => controller.setIsSearchModalOpen(true)} title="بحث" className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                                    <i className="fas fa-search text-lg"></i>
                                </button>
                            </div>
                            <div className="text-center absolute left-1/2 -translate-x-1/2 w-max">
                                <h1 className="text-xl font-cairo font-bold text-zinc-900 dark:text-zinc-100">النسخة</h1>
                            </div>
                            <div className="flex items-center justify-end gap-0">
                                {controller.isFullScreenEnabled && (
                                    <button onClick={controller.toggleFullScreen} title="ملء الشاشة" className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                                        <i className={`fas ${controller.isFullScreenActive ? 'fa-compress' : 'fa-expand'} text-lg`}></i>
                                    </button>
                                )}
                                {controller.isFocusModeEnabled && (
                                    <button onClick={controller.toggleFocusMode} title="وضع التركيز" className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                                        <i className="fas fa-crosshairs text-lg"></i>
                                    </button>
                                )}
                                <button onClick={() => controller.setIsSettingsModalOpen(true)} title="الإعدادات" className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                                    <i className="fas fa-sliders-h text-lg"></i>
                                </button>
                            </div>
                        </div>
                    )}
                </header>
            )}

            <main className="flex-grow flex items-center justify-center relative p-2 min-[900px]:p-0 bg-white dark:bg-black">
                <ZoomableImage
                    imageUrl={controller.resolvedImageUrl}
                    prevPageUrl={prevPageUrl}
                    nextPageUrl={nextPageUrl}
                    altText={`صفحة القرآن رقم ${controller.currentPage}`}
                    isLoading={controller.isLoading}
                    hasError={controller.hasError}
                    onLoad={() => controller.setIsLoading(false)}
                    onError={() => { controller.setIsLoading(false); controller.setHasError(true); }}
                    onSwipeLeft={controller.goToNextPage}
                    onSwipeRight={controller.goToPreviousPage}
                    onSwipeUp={controller.goToPreviousPage}
                    onSwipeDown={controller.goToNextPage}
                    isPageEven={controller.currentPage % 2 === 0}
                    swipeDirection={controller.swipeDirection}
                    currentPage={controller.currentPage}
                    riwayah={controller.riwayah}
                    isFullScreenEnabled={controller.isFullScreenEnabled}
                    onLongPress={controller.toggleFullScreen}
                    onLongPressInFocusMode={() => controller.setIsFeaturesModalOpen(true)}
                    onRetry={controller.handleImageRetry}
                    onToggleFocusMode={controller.toggleFocusMode}
                    isFocusModeActive={controller.isFocusModeActive}
                    onScrollChange={controller.setPageScrollTop}
                    initialScrollTop={controller.initialScroll?.page}
                />
            </main>
          
            {/* Fused Footer */}
            {!controller.isFocusModeActive && (
                <footer className="flex-shrink-0 z-40 flex flex-col relative">
                    {/* Central Action Button (FAB) - extracted to be on top */}
                    <div
                      className="absolute z-30 left-1/2 -translate-x-1/2 pointer-events-none flex justify-center"
                      style={{ top: controller.isFooterFrameEnabled ? (controller.showMobileNavLabels ? '-1.25rem' : '-1.5rem') : (controller.showMobileNavLabels ? '-0.75rem' : '-1.0rem'), width: controller.showMobileNavLabels ? '3.5rem' : '4rem' }}
                    >
                        <button 
                            onClick={() => controller.setIsFeaturesModalOpen(true)} 
                            title="خدمات الصفحة" 
                            className={`relative flex items-center justify-center rounded-full text-white bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-lg ring-4 ring-white dark:ring-black transition-all transform hover:scale-105 pulse-effect-button pointer-events-auto ${controller.showMobileNavLabels ? 'h-14 w-14' : 'h-16 w-16'}`}
                        >
                            <i className={`fas fa-layer-group ${controller.showMobileNavLabels ? 'fa-lg' : 'fa-xl'}`}></i>
                        </button>
                    </div>
                    
                    <div className={controller.isFooterFrameEnabled ? "mx-2 mb-2 border-2 border-blue-400 dark:border-blue-500 rounded-2xl bg-white dark:bg-black overflow-hidden" : ""}>
                      {/* Main Actions Bar */}
                      <div className={`relative px-1.5 z-10 ${controller.isFooterVisible ? 'mb-3' : 'pt-7'}`}>
                          <div className="grid grid-cols-5 items-center gap-1">
                              <MobileActionButton icon="fas fa-pen-alt" title="خواطر" onClick={() => controller.setIsNotesModalOpen(true)} showLabel={controller.showMobileNavLabels} />
                              <MobileActionButton
                                  icon={mobileRiwayahBaseIcon}
                                  title="الرواية"
                                  onClick={controller.toggleRiwayah}
                                  showLabel={controller.showMobileNavLabels}
                                  iconClasses={controller.isRiwayahChanging ? 'animate-spin' : ''}
                              />

                              {/* Placeholder for the FAB */}
                              <div className={controller.showMobileNavLabels ? 'h-14' : 'h-16'}></div>
                              
                               <MobileActionButton
                                  onClick={handleListenClick}
                                  title={mobileFooterMode === 'read' ? 'استماع' : 'قراءة'}
                                  icon={mobileFooterMode === 'read' ? 'fas fa-headphones' : 'fas fa-book-open'}
                                  iconClasses={mobileFooterMode === 'listen' ? 'text-blue-500' : ''}
                                  showLabel={controller.showMobileNavLabels}
                              />

                              <MobileActionButton 
                                 icon={`${controller.isPageBookmarked(controller.currentPage) ? 'fas' : 'far'} fa-bookmark`} 
                                 title="علامة" 
                                 onClick={controller.handleToggleBookmark} 
                                 iconClasses={`${controller.isPageBookmarked(controller.currentPage) ? 'text-yellow-400' : ''}`}
                                 showLabel={controller.showMobileNavLabels}
                              />
                          </div>
                      </div>
                      
                      {/* Alternating View with negative margin */}
                      {controller.isFooterVisible && (
                        <div className="transition-all duration-300 -mt-16 pointer-events-none">
                            {mobileFooterMode === 'listen' ? (
                                <div className="relative z-10 pt-7 h-28 pointer-events-none flex flex-col justify-end pb-3">
                                  <AudioPlayer {...audioPlayerProps} showCloseButton={false} progressBarPosition="top" bgColorClass={controller.isFooterFrameEnabled ? "bg-transparent" : undefined} />
                                </div>
                            ) : (
                                <div className={`h-28 flex items-center justify-between px-3 pt-7 pb-3 pointer-events-auto ${controller.isFooterFrameEnabled ? 'bg-transparent' : 'bg-white dark:bg-black'}`}>
                                    <button onClick={controller.goToPreviousPage} disabled={controller.currentPage === 1 || controller.isLoading} className="h-10 w-10 flex items-center justify-center rounded-full disabled:opacity-50 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors pointer-events-auto" aria-label="الصفحة السابقة">
                                        <i className="fas fa-chevron-right text-lg"></i>
                                    </button>
                                    <div className="flex-grow flex items-center justify-between text-zinc-600 dark:text-zinc-400 font-cairo truncate px-2 pointer-events-auto">
                                        <button onClick={() => controller.setIsGoToModalOpen(true)} className="text-sm hover:text-blue-500 transition-colors">
                                            ص {controller.currentPage}
                                        </button>
                                        <button onClick={() => controller.openIndexModal('suras')} className="hover:text-blue-500 dark:hover:text-blue-400 transition-colors flex items-baseline justify-center gap-1.5" title="فهرس السور">
                                            {controller.currentSura && (
                                                <>
                                                    <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">[{controller.currentSura.id}]</span>
                                                    <span className="font-cairo text-sm font-bold text-zinc-800 dark:text-zinc-200">{controller.currentSura.name}</span>
                                                    <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">[{controller.currentSura.ayahs}]</span>
                                                </>
                                            )}
                                        </button>
                                        <button onClick={() => controller.setIsGoToJuzModalOpen(true)} className="text-sm hover:text-blue-500 transition-colors">
                                            ج {controller.currentJuz?.id}
                                        </button>
                                    </div>
                                     <button onClick={controller.goToNextPage} disabled={controller.currentPage === TOTAL_PAGES || controller.isLoading} className="h-10 w-10 flex items-center justify-center rounded-full disabled:opacity-50 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors pointer-events-auto" aria-label="الصفحة التالية">
                                        <i className="fas fa-chevron-left text-lg"></i>
                                    </button>
                                </div>
                            )}
                        </div>
                      )}
                    </div>
                </footer>
            )}
        </div>

        {/* --- DESKTOP VIEW --- */}
        <div className={`hidden min-[900px]:grid ${controller.isFocusModeActive ? 'min-[900px]:grid-cols-[1fr]' : 'min-[900px]:grid-cols-[1fr_clamp(400px,35vw,550px)]'} min-[900px]:p-4 min-[900px]:gap-4 h-full bg-white dark:bg-black`}>
            {/* Left Panel: Dynamic Content */}
            {!controller.isFocusModeActive && (
                <div className="flex flex-col h-full bg-white dark:bg-black rounded-xl shadow-lg overflow-hidden border border-zinc-200 dark:border-zinc-800">
                    <header className="p-3 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0 flex items-center justify-between gap-2 bg-white/95 dark:bg-black/95 backdrop-blur-sm">
                        <div className="flex items-center gap-3 flex-shrink min-w-0">
                            <DesktopHeaderButton title="الفهرس" iconClasses="fas fa-list-ul" onClick={() => controller.openIndexModal('suras')} />
                            <i className="fas fa-book-quran text-2xl lg:text-3xl text-blue-600 dark:text-blue-400"></i>
                            <h1 className="font-cairo text-xl lg:text-2xl font-bold text-zinc-900 dark:text-zinc-100 truncate">النسخة</h1>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                             {/* Group 1: Content Interaction */}
                            <DesktopHeaderButton title="بحث" iconClasses="fas fa-search" onClick={() => controller.setIsSearchModalOpen(true)} />
                            <DesktopHeaderButton title="علامة مرجعية" iconClasses={`fa-bookmark ${controller.isPageBookmarked(controller.currentPage) ? 'fas text-yellow-400' : 'far'}`} onClick={controller.handleToggleBookmark} />
                            <DesktopHeaderButton title="الخواطر" iconClasses="fas fa-pen-alt" onClick={() => controller.setIsNotesModalOpen(true)} />

                            <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700 mx-1"></div>
                            
                             {/* Group 2: Display Controls */}
                            <DesktopHeaderButton title="تغيير الرواية" iconClasses={desktopRiwayahIcon} onClick={controller.toggleRiwayah}/>
                            <DesktopHeaderButton title={controller.theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'} iconClasses={`fas ${controller.theme === 'light' ? 'fa-moon' : 'fa-sun'}`} onClick={controller.toggleTheme}/>

                             <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700 mx-1"></div>

                             {/* Group 3: View Modes & Settings */}
                            {controller.isFocusModeEnabled && <DesktopHeaderButton title="وضع التركيز" iconClasses="fas fa-crosshairs" onClick={controller.toggleFocusMode} />}
                            {controller.isFullScreenEnabled && <DesktopHeaderButton title="ملء الشاشة" iconClasses={`fas ${controller.isFullScreenActive ? 'fa-compress' : 'fa-expand'}`} onClick={controller.toggleFullScreen} />}
                            <DesktopHeaderButton title="الإعدادات" iconClasses="fas fa-cog" onClick={() => controller.setIsSettingsModalOpen(true)} />
                        </div>
                    </header>
                    <div className="flex-grow overflow-y-auto bg-zinc-50 dark:bg-zinc-900/50 custom-scrollbar overflow-x-hidden">
                         {
                            controller.desktopView === 'features' ? <PageFeaturesDesktop onSelect={handleDesktopFeatureSelect} isAiFeaturesEnabled={controller.isAiFeaturesEnabled} /> :
                            controller.desktopView === 'quran_text' ? <DesktopViewer title={featureTitles.quran_text} onBack={() => controller.setDesktopView('features')} feature={controller.desktopView} controller={controller} controls={<DesktopViewerControls showAyahControls showContentControls={false} ayahFontSize={desktopAyahFontSize} onAyahFontSizeChange={setDesktopAyahFontSize} contentFontSize={0} onContentFontSizeChange={() => {}} />}><UthmanicTextView ayahsForPage={controller.pageAyahs} currentPage={controller.currentPage} onAyahClick={(ayah) => controller.handleAyahSelect(ayah)} isLoading={controller.coreDataStatus === 'loading'} error={controller.coreDataStatus === 'error'} fontSize={desktopAyahFontSize} scrollToAyahId={controller.scrollToAyahId} onScrolledToAyah={() => controller.setScrollToAyahId(null)} /></DesktopViewer> :
                            controller.desktopView === 'page_benefits' ? <DesktopViewer title={featureTitles.page_benefits} onBack={() => controller.setDesktopView('features')} feature={controller.desktopView} controller={controller} controls={<DesktopViewerControls showAyahControls={false} showContentControls contentFontSize={desktopContentFontSize} onContentFontSizeChange={setDesktopContentFontSize} ayahFontSize={desktopAyahFontSize} onAyahFontSizeChange={setDesktopAyahFontSize} />}><DesktopFawaedView /></DesktopViewer> :
                            controller.desktopView === 'tadabburat' ? <DesktopViewer title={featureTitles.tadabburat} onBack={() => controller.setDesktopView('features')} feature={controller.desktopView} controller={controller} controls={<DesktopViewerControls showAyahControls showContentControls contentFontSize={desktopContentFontSize} onContentFontSizeChange={setDesktopContentFontSize} ayahFontSize={desktopAyahFontSize} onAyahFontSizeChange={setDesktopAyahFontSize} />}><DesktopTadabburatView /></DesktopViewer> :
                            controller.desktopView === 'review' ? <DesktopViewer title={featureTitles.review} onBack={() => controller.setDesktopView('features')} feature={controller.desktopView} controller={controller} controls={<DesktopViewerControls showAyahControls showContentControls contentLabel="بنك الكلمات" ayahFontSize={desktopReviewPuzzleFontSize} onAyahFontSizeChange={setDesktopReviewPuzzleFontSize} contentFontSize={desktopReviewWordBankFontSize} onContentFontSizeChange={setDesktopReviewWordBankFontSize} />}><ReviewModal isOpen={true} onClose={() => {}} pageAyahs={controller.pageAyahs} isLoading={controller.coreDataStatus === 'loading'} error={controller.coreDataStatus === 'error'} isEmbedded onReviewComplete={controller.handleReviewComplete} onReviewRestart={controller.handleReviewRestart} puzzleFontSize={desktopReviewPuzzleFontSize} wordBankFontSize={desktopReviewWordBankFontSize} currentPage={controller.currentPage} totalPages={0} onNextPage={()=>{}} onPrevPage={()=>{}} onReturnToFeatures={()=>{}} isFavorited={controller.isFavorited} onToggleFavorite={controller.handleToggleFavorite} initialResults={controller.reviewResults} onSharePage={() => controller.handleSharePage(controller.currentPage)} /></DesktopViewer> :
                            controller.desktopView === 'ai_summary' ? <DesktopViewer title={featureTitles.ai_summary} onBack={() => controller.setDesktopView('features')} feature={controller.desktopView} controller={controller} controls={<DesktopViewerControls showAyahControls={false} showContentControls contentFontSize={desktopContentFontSize} onContentFontSizeChange={setDesktopContentFontSize} ayahFontSize={desktopAyahFontSize} onAyahFontSizeChange={setDesktopAyahFontSize} />}><DesktopAiSummaryView /></DesktopViewer> :
                            controller.desktopView === 'ai_page_study' ? <DesktopViewer title={featureTitles.ai_page_study} onBack={() => controller.setDesktopView('features')} feature={controller.desktopView} controller={controller} controls={<DesktopViewerControls showAyahControls={false} showContentControls contentFontSize={desktopContentFontSize} onContentFontSizeChange={setDesktopContentFontSize} ayahFontSize={desktopAyahFontSize} onAyahFontSizeChange={setDesktopAyahFontSize} />}><DesktopAiPageStudyView /></DesktopViewer> :
                            controller.desktopView === 'riwayah_comparison' ? <DesktopViewer title={featureTitles.riwayah_comparison} onBack={() => controller.setDesktopView('features')} feature={controller.desktopView} controller={controller} controls={<DesktopViewerControls showAyahControls={false} showContentControls contentFontSize={desktopContentFontSize} onContentFontSizeChange={setDesktopContentFontSize} ayahFontSize={desktopAyahFontSize} onAyahFontSizeChange={setDesktopAyahFontSize} />}><DesktopRiwayahComparisonView /></DesktopViewer> :
                            <DesktopViewer title={featureTitles[controller.desktopView]} onBack={() => controller.setDesktopView('features')} feature={controller.desktopView} controller={controller} controls={<DesktopViewerControls showAyahControls showContentControls contentFontSize={desktopContentFontSize} onContentFontSizeChange={setDesktopContentFontSize} ayahFontSize={desktopAyahFontSize} onAyahFontSizeChange={setDesktopAyahFontSize} />}><DesktopLocalDataView feature={controller.desktopView as LocalDataFeature} /></DesktopViewer>
                        }
                    </div>
                     <AudioPlayer {...audioPlayerProps} showCloseButton={false} />
                </div>
            )}
            
            {/* Right Panel: Quran Page */}
            <div className={`flex flex-col bg-white dark:bg-black rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 ${controller.isFocusModeActive ? 'col-span-1' : 'overflow-hidden'}`}>
                 <main className="flex-grow relative">
                    <ZoomableImage
                        imageUrl={controller.resolvedImageUrl}
                        prevPageUrl={prevPageUrl}
                        nextPageUrl={nextPageUrl}
                        altText={`صفحة القرآن رقم ${controller.currentPage}`}
                        isLoading={controller.isLoading}
                        hasError={controller.hasError}
                        onLoad={() => controller.setIsLoading(false)}
                        onError={() => { controller.setIsLoading(false); controller.setHasError(true); }}
                        onSwipeLeft={controller.goToNextPage}
                        onSwipeRight={controller.goToPreviousPage}
                        onSwipeUp={controller.goToPreviousPage}
                        onSwipeDown={controller.goToNextPage}
                        isPageEven={controller.currentPage % 2 === 0}
                        swipeDirection={controller.swipeDirection}
                        currentPage={controller.currentPage}
                        riwayah={controller.riwayah}
                        isFullScreenEnabled={controller.isFullScreenEnabled}
                        onLongPress={controller.toggleFullScreen}
                        onLongPressInFocusMode={() => controller.setIsFeaturesModalOpen(true)}
                        onRetry={controller.handleImageRetry}
                        onToggleFocusMode={controller.toggleFocusMode}
                        isFocusModeActive={controller.isFocusModeActive}
                        onScrollChange={controller.setPageScrollTop}
                        initialScrollTop={controller.initialScroll?.page}
                    />
                </main>
                {!controller.isFocusModeActive && <DesktopQuranFooter controller={controller} />}
            </div>
        </div>
      </div>
      
      {/* --- Global Modals & Toasts --- */}
      <Toast message={controller.toast.message} show={controller.toast.show} type={controller.toast.type as any} />
      <BigIconToast {...controller.bigToast} />
      
      {/* Hot corners for focus mode - Mobile only */}
      <div className="min-[900px]:hidden">
          <FocusHotCorners 
              onToggle={controller.toggleFocusMode} 
              enabled={controller.isFocusModeEnabled} 
          />
      </div>

      {controller.isFocusModeActive && <FocusModeFAB controller={controller} />}
      
      <IndexModal isOpen={controller.isIndexOpen} onClose={() => controller.setIsIndexOpen(false)} onNavigate={controller.handleNavigate} bookmarks={controller.bookmarks} onDeleteBookmark={controller.handleDeleteBookmark} onRenameBookmark={controller.handleRenameBookmark} initialTab={controller.indexInitialTab} suraList={controller.suraList} onShowObjective={controller.handleShowObjective} favorites={controller.favorites} onNavigateToFavorite={controller.handleNavigateToFavorite} onDeleteFavorite={controller.handleDeleteFavorite} />
      <GoToPageModal isOpen={controller.isGoToModalOpen} onClose={() => controller.setIsGoToModalOpen(false)} onGo={controller.handleGoToPageFromModal} showToast={controller.showToast} />
      <GoToJuzModal isOpen={controller.isGoToJuzModalOpen} onClose={() => controller.setIsGoToJuzModalOpen(false)} onGo={controller.handleGoToJuzFromModal} showToast={controller.showToast} />
      <NotesModal isOpen={controller.isNotesModalOpen} onClose={() => controller.setIsNotesModalOpen(false)} currentPage={controller.currentPage} currentSuraName={controller.currentSura?.name} notes={controller.notes} onAddNote={controller.handleAddNote} onStartEdit={(note) => controller.setNoteToEdit(note)} onDeleteNote={controller.handleDeleteNote} onNavigate={controller.handleNavigate} />
      <EditNoteModal note={controller.noteToEdit} onClose={() => controller.setNoteToEdit(null)} onSave={(id, content) => { controller.handleUpdateNote(id, content); controller.setNoteToEdit(null); }} />
      <SettingsModal isOpen={controller.isSettingsModalOpen} onClose={() => { controller.setIsSettingsModalOpen(false); controller.setSettingsInitialTab('general'); }} initialTab={controller.settingsInitialTab} onOpenAbout={controller.handleOpenAboutFromSettings} onOpenPrivacyPolicy={controller.handleOpenPrivacyPolicyFromSettings} onOpenAiLicense={controller.handleOpenAiLicense} onOpenFeedback={controller.handleOpenFeedbackModal} theme={controller.theme} onThemeChange={controller.setTheme} swipeDirection={controller.swipeDirection} onSwipeDirectionChange={controller.handleSwipeDirectionChange} isKeepAwake={controller.isKeepAwake} onKeepAwakeChange={controller.handleKeepAwakeChange} isPreloadingEnabled={controller.isPreloadingEnabled} onPreloadingChange={controller.handlePreloadingChange} isGutterShadowHidden={controller.isGutterShadowHidden} onGutterShadowChange={controller.handleGutterShadowChange} isFooterFrameEnabled={controller.isFooterFrameEnabled} onFooterFrameChange={controller.handleFooterFrameChange} onBackup={controller.handleBackup} onRestore={controller.handleRestore} onReset={controller.handleResetApp} reciters_warsh={controller.reciters_warsh} reciters_hafs={controller.reciters_hafs} defaultWarshReciterId={controller.defaultWarshReciterId} onDefaultWarshReciterChange={controller.handleDefaultWarshReciterChange} defaultHafsReciterId={controller.defaultHafsReciterId} onDefaultHafsReciterChange={controller.handleDefaultHafsReciterChange} riwayah={controller.riwayah} onRiwayahChange={controller.selectRiwayah} showMobileNavLabels={controller.showMobileNavLabels} onShowMobileNavLabelsChange={controller.handleShowMobileNavLabelsChange} isFooterVisible={controller.isFooterVisible} onFooterVisibleChange={controller.handleFooterVisibleChange} downloadStatus={controller.downloadStatus} onStartDownload={controller.handleStartOrResumeDownload} onDeleteCache={controller.handleDeleteCache} installPrompt={controller.installPrompt} onInstall={controller.handleInstall} isFullScreenEnabled={controller.isFullScreenEnabled} onFullScreenEnabledChange={controller.handleFullScreenEnabledChange} isFocusModeEnabled={controller.isFocusModeEnabled} onFocusModeEnabledChange={controller.handleFocusModeEnabledChange} isAiFeaturesEnabled={controller.isAiFeaturesEnabled} onAiFeaturesChange={controller.handleAiFeaturesChange} onManageApiKeys={controller.handleManageApiKeys}/>
      <AboutModal isOpen={controller.isAboutModalOpen} onClose={() => controller.setIsAboutModalOpen(false)} />
      <PrivacyPolicyModal isOpen={controller.isPrivacyPolicyModalOpen} onClose={() => controller.setIsPrivacyPolicyModalOpen(false)} />
      <AiLicenseModal isOpen={controller.isAiLicenseModalOpen} onClose={() => controller.setIsAiLicenseModalOpen(false)} />
      <FeedbackModal isOpen={controller.isFeedbackModalOpen} onClose={() => controller.setIsFeedbackModalOpen(false)} />
      <SearchModal 
        isOpen={controller.isSearchModalOpen} 
        onClose={() => controller.setIsSearchModalOpen(false)} 
        onNavigate={controller.handleNavigate} 
        query={controller.searchQuery} 
        onQueryChange={controller.setSearchQuery} 
        onSearch={controller.handleSearch} 
        isLoading={controller.isSearchLoading} 
        results={controller.searchResults} 
        searchMode={controller.searchMode} 
        onSearchModeChange={controller.setSearchMode} 
        isAiFeaturesEnabled={controller.isAiFeaturesEnabled}
        onCopyResults={controller.handleCopySearchResults}
        onExportResults={controller.handleExportSearchResults}
        onClearResults={controller.handleClearSearchResults}
      />
      <ReciterSelectionModal isOpen={controller.isReciterModalOpen} onClose={() => controller.setIsReciterModalOpen(false)} reciters={controller.reciters} selectedReciter={controller.selectedReciter} onSelectReciter={controller.handleSelectReciter} riwayah={controller.riwayah} />
      <RepeatModal isOpen={controller.isRepeatModalOpen} onClose={() => controller.setIsRepeatModalOpen(false)} onSetRepeat={controller.handleSetRepeat} currentRepeatState={controller.repeatState} />
      <AudioMoreOptionsMenu isOpen={controller.isMoreOptionsOpen} onClose={() => controller.setIsMoreOptionsOpen(false)} playbackRate={controller.playbackRate} onPlaybackRateChange={controller.handlePlaybackRateChange} onSetSleepTimer={controller.handleSetSleepTimer} sleepTimerActive={controller.sleepTimer.active} />
      <SurahObjectiveModal isOpen={!!controller.objectiveSura} onClose={() => controller.setObjectiveSura(null)} sura={controller.objectiveSura} />
      <ConfirmationModal isOpen={controller.isConfirmResetOpen} onClose={() => controller.setIsConfirmResetOpen(false)} onConfirm={controller.handleConfirmReset} title="تأكيد إعادة التعيين" message="هل أنت متأكد من رغبتك في إعادة تعيين التطبيق؟ سيتم حذف جميع بياناتك المحفوظة (العلامات، الخواطر، المفضلة، الإعدادات) نهائياً ولا يمكن التراجع عن هذا الإجراء." confirmText="نعم، حذف كل شيء" />
      <ConfirmationModal isOpen={controller.isConfirmDeleteCacheOpen} onClose={controller.handleCloseConfirmDeleteCache} onConfirm={controller.handleConfirmDeleteCache} title="تأكيد حذف البيانات" message="هل أنت متأكد من رغبتك في حذف جميع البيانات المحملة؟ ستحتاج إلى اتصال بالإنترنت لتصفح المصحف مرة أخرى." confirmText="نعم، حذف" />
      <DownloadProgressModal isOpen={controller.isDownloadModalOpen} onCancel={controller.handleCancelDownload} progress={(controller.downloadProgress.current / (controller.downloadProgress.total || 1)) * 100} statusText={`${controller.downloadProgress.current} / ${controller.downloadProgress.total}`} status={controller.downloadStatus} stageName={controller.downloadStageName} fileProgress={controller.downloadFileProgress} />
      <WelcomeModal isOpen={controller.isWelcomeModalOpen} onComplete={controller.handleCompleteWelcomeWizard} reciters_hafs={controller.reciters_hafs} reciters_warsh={controller.reciters_warsh} />
      <ApiKeyModal isOpen={controller.isApiKeyModalOpen} onClose={() => controller.setIsApiKeyModalOpen(false)} onSave={controller.handleSaveAndValidateApiKeys} savedKeys={controller.geminiApiKeys} validationResults={controller.apiKeyValidationResults} />
      <ReviewModal isOpen={controller.isReviewModalOpen} onClose={() => controller.setIsReviewModalOpen(false)} onReviewRestart={controller.handleReviewRestart} pageAyahs={controller.pageAyahs} isLoading={controller.coreDataStatus === 'loading'} error={controller.coreDataStatus === 'error'} currentPage={controller.currentPage} totalPages={TOTAL_PAGES} onNextPage={controller.goToNextPage} onPrevPage={controller.goToPreviousPage} onReturnToFeatures={controller.handleReturnToFeatures} isFavorited={controller.isFavorited} onToggleFavorite={controller.handleToggleFavorite} onReviewComplete={controller.handleReviewComplete} initialResults={controller.reviewResults} onSharePage={() => controller.handleSharePage(controller.currentPage)} />

      <audio ref={controller.audioRef} src={controller.audioUrl} onEnded={controller.handleAudioEnded} onError={controller.handleAudioError} preload="auto" />

      {/* --- Service Modals --- */}
      <FeaturesModal isOpen={controller.isFeaturesModalOpen} onClose={() => controller.setIsFeaturesModalOpen(false)} onSelectFeature={controller.handleFeatureSelect} isAiFeaturesEnabled={controller.isAiFeaturesEnabled} />
      <LocalDataModal isOpen={controller.isLocalDataModalOpen} onClose={() => controller.setIsLocalDataModalOpen(false)} currentPage={controller.currentPage} feature={controller.selectedLocalFeature} onAyahSelect={controller.handleAyahSelect} onNextPage={controller.goToNextPage} onPrevPage={controller.goToPreviousPage} onReturnToFeatures={controller.handleReturnToFeatures} totalPages={TOTAL_PAGES} isFavorited={controller.isFavorited} onToggleFavorite={controller.handleToggleFavorite} scrollToAyahId={controller.scrollToAyahId} onScrolledToAyah={() => controller.setScrollToAyahId(null)} ayahsForPage={controller.pageAyahs} isLoading={controller.coreDataStatus === 'loading'} error={controller.coreDataStatus === 'error'} onSharePage={() => controller.handleSharePage(controller.currentPage)} />
      <FawaedModal isOpen={controller.isFawaedModalOpen} onClose={() => controller.setIsFawaedModalOpen(false)} currentPage={controller.currentPage} onNextPage={controller.goToNextPage} onPrevPage={controller.goToPreviousPage} onReturnToFeatures={controller.handleReturnToFeatures} totalPages={TOTAL_PAGES} isFavorited={controller.isFavorited} onToggleFavorite={controller.handleToggleFavorite} content={controller.pageFawaed} isLoading={controller.coreDataStatus === 'loading'} error={controller.coreDataStatus === 'error'} onSharePage={() => controller.handleSharePage(controller.currentPage)} />
      <TadabburatModal isOpen={controller.isTadabburatModalOpen} onClose={() => controller.setIsTadabburatModalOpen(false)} currentPage={controller.currentPage} onAyahSelect={controller.handleAyahSelect} onNextPage={controller.goToNextPage} onPrevPage={controller.goToPreviousPage} onReturnToFeatures={controller.handleReturnToFeatures} totalPages={TOTAL_PAGES} isFavorited={controller.isFavorited} onToggleFavorite={controller.handleToggleFavorite} onSharePage={() => controller.handleSharePage(controller.currentPage)} scrollToAyahId={controller.scrollToAyahId} onScrolledToAyah={() => controller.setScrollToAyahId(null)} ayahsForPage={controller.pageAyahs} isLoading={controller.coreDataStatus === 'loading'} error={controller.coreDataStatus === 'error'} onAddTadabburAsNote={controller.handleAddTadabburAsNote} />
      <QuranTextModal isOpen={controller.isQuranTextModalOpen} onClose={() => controller.setIsQuranTextModalOpen(false)} currentPage={controller.currentPage} onAyahSelect={controller.handleAyahSelect} onNextPage={controller.goToNextPage} onPrevPage={controller.goToPreviousPage} onReturnToFeatures={controller.handleReturnToFeatures} totalPages={TOTAL_PAGES} isFavorited={controller.isFavorited} onToggleFavorite={controller.handleToggleFavorite} scrollToAyahId={controller.scrollToAyahId} onScrolledToAyah={() => controller.setScrollToAyahId(null)} ayahsForPage={controller.pageAyahs} isLoading={controller.coreDataStatus === 'loading'} error={controller.coreDataStatus === 'error'} onSharePage={() => controller.handleSharePage(controller.currentPage)} />
      <AyahDetailModal 
        isOpen={controller.isAyahDetailModalOpen} 
        onClose={() => controller.setIsAyahDetailModalOpen(false)} 
        ayahData={controller.selectedAyah} 
        onNextAyah={controller.handleNextAyah} 
        onPrevAyah={controller.handlePrevAyah} 
        isFirstAyah={controller.isFirstAyah} 
        isLastAyah={controller.isLastAyah} 
        onReturnToFeatures={controller.handleReturnToFeatures} 
        initialTab={controller.initialAyahDetailTab} 
        onTabChange={controller.setActiveAyahTab} 
        isFavorited={controller.isFavorited} 
        onToggleFavorite={controller.handleToggleFavorite} 
        onCopy={controller.handleCopyAyahToClipboard} 
        onExport={controller.handleExportAyahAsText} 
        onShare={controller.handleShareAyah} 
        onNavigateToPageService={controller.handleNavigateToPageServiceFromAyah} 
        onGetAiStudy={controller.handleGetAiAyahStudy} 
        aiStudyContent={controller.aiAyahStudy} 
        isAiStudyLoading={controller.isAiAyahStudyLoading} 
        isAiFeaturesEnabled={controller.isAiFeaturesEnabled} 
        initialHeaderScroll={controller.initialScroll?.ayahHeader} 
        onHeaderScroll={controller.setAyahHeaderScrollTop} 
        initialContentScroll={controller.initialScroll?.ayahContent} 
        onContentScroll={controller.setAyahContentScrollTop} 
        onAddTadabburAsNote={controller.handleAddTadabburAsNote}
        ayahFontSize={desktopAyahFontSize}
        onAyahFontSizeChange={setDesktopAyahFontSize}
        contentFontSize={desktopContentFontSize}
        onContentFontSizeChange={setDesktopContentFontSize}
      />
      
      <GeminiResponseModal isOpen={controller.isGeminiSummaryModalOpen} onClose={() => controller.setIsGeminiSummaryModalOpen(false)} title="ملخص الصفحة بالذكاء الاصطناعي" content={controller.geminiSummary} isLoading={controller.isGeminiSummaryLoading} type="summary" onNextPage={controller.goToNextPage} onPrevPage={controller.goToPreviousPage} onReturnToFeatures={controller.handleReturnToFeaturesFromModal} currentPage={controller.currentPage} totalPages={TOTAL_PAGES} isFavorited={controller.isFavorited} onToggleFavorite={controller.handleToggleFavorite} onSharePage={() => controller.handleSharePage(controller.currentPage)} />
      <GeminiResponseModal isOpen={controller.isGeminiPageStudyModalOpen} onClose={() => controller.setIsGeminiPageStudyModalOpen(false)} title="تدارس الصفحة بالذكاء الاصطناعي" content={controller.geminiPageStudy} isLoading={controller.isGeminiPageStudyLoading} type="study" onNextPage={controller.goToNextPage} onPrevPage={controller.goToPreviousPage} onReturnToFeatures={controller.handleReturnToFeaturesFromModal} currentPage={controller.currentPage} totalPages={TOTAL_PAGES} isFavorited={controller.isFavorited} onToggleFavorite={controller.handleToggleFavorite} onSharePage={() => controller.handleSharePage(controller.currentPage)} />
      <GeminiResponseModal isOpen={controller.isRiwayahComparisonModalOpen} onClose={() => controller.setIsRiwayahComparisonModalOpen(false)} title="مقارنة الروايات بالذكاء الاصطناعي" content={controller.riwayahComparison} isLoading={controller.isRiwayahComparisonLoading} type="riwayah_comparison" onNextPage={controller.goToNextPage} onPrevPage={controller.goToPreviousPage} onReturnToFeatures={controller.handleReturnToFeaturesFromModal} currentPage={controller.currentPage} totalPages={TOTAL_PAGES} isFavorited={controller.isFavorited} onToggleFavorite={controller.handleToggleFavorite} onSharePage={() => controller.handleSharePage(controller.currentPage)} />
      
    </div>
  );
};

export default App;
