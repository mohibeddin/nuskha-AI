import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { loadSnapshot, saveSnapshot, clearSnapshot, type SessionSnapshot } from './SessionManager';

// Data and Constants
import { reciters_warsh, reciters_hafs, getObjectivesData, type Reciter, QURAN_DATA_URL, FAWAED_DATA_URL, type AyahData, type SuraData, type FawaedPage, Tadabbur } from './data/quran-data';
import {
    suraList as initialSuraList, juzList, TOTAL_PAGES, IMG_BASE_URL_WARSH, IMG_BASE_URL_HAFS, BOOKMARKS_KEY, NOTES_KEY,
    PLAYBACK_RATE_KEY, SWIPE_DIRECTION_KEY, KEEP_AWAKE_KEY, PRELOADING_KEY,
    GUTTER_SHADOW_KEY, OFFLINE_CACHE_NAME, DOWNLOAD_STATUS_KEY, FAVORITES_KEY,
    RIWAYAH_KEY, SELECTED_RECITER_ID_KEY, DEFAULT_RECITER_WARSH_KEY, DEFAULT_RECITER_HAFS_KEY, MOBILE_NAV_LABELS_KEY, FOOTER_FRAME_KEY,
    FULLSCREEN_ENABLED_KEY, AI_FEATURES_ENABLED_KEY, GEMINI_API_KEYS_KEY, MOBILE_FOOTER_VISIBLE_KEY, FOCUS_MODE_ENABLED_KEY, FONT_UTHMANI_URL
} from './constants';

// Types
import type {
    Sura, Juz, Bookmark, Note, RepeatState, SwipeDirection, Theme, IndexTab,
    Feature, ToastType, LocalDataFeature, DownloadStatus, Riwayah, Favorite, FavoriteType, Favoriteable, SearchResult, DetailTab, SearchMode
} from './types';

// Type for detailed review results, used for state and export
type ReviewResultData = {
    ayahId: number;
    ayahNumber: number;
    suraName: string;
    isCorrect: boolean;
    fullAyahText: string;
    hiddenWords: Map<number, string>;
    wordBank: Array<{ word: string; key: string }>;
};


// قاموس لترجمة أسماء الخدمات إلى نصوص قابلة للقراءة
const featureTitles: Record<Favoriteable, string> = {
    tafsir_simple: 'التفسير-الميسر',
    tafsir_detailed: 'تفسير-السعدي',
    word_meanings: 'معاني-الكلمات',
    tajweed: 'أحكام-التجويد',
    translation_en: 'English-Translation',
    listen: 'استماع',
    page_benefits: 'الفوائد-والإرشادات',
    tadabburat: 'خواطر-وتدبرات',
    quran_text: 'القرآن-الكريم',
    ai_summary: 'ملخص-الصفحة-بالذكاء-الاصطناعي',
    ai_ayah_study: 'تدارس-الآية-بالذكاء-الاصطناعي',
    ai_page_study: 'تدارس-الصفحة-بالذكاء-الاصطناعي',
    riwayah_comparison: 'مقارنة-الروايات-بالذكاء-الاصطناعي',
    toggle_riwayah: 'تبديل-الرواية',
    review: 'مراجعة-الحفظ',
};

/**
 * @function triggerHapticFeedback
 * @description تفعيل الاهتزاز في الأجهزة التي تدعمه لتحسين تجربة المستخدم.
 * @param {number | number[]} pattern - نمط الاهتزاز.
 */
const triggerHapticFeedback = (pattern: number | number[] = 5) => {
    if (window.navigator && 'vibrate' in window.navigator) {
        try {
            window.navigator.vibrate(pattern);
        } catch (e) {
            console.warn("Haptic feedback failed", e);
        }
    }
};

/**
 * @function stripHtml
 * @description إزالة وسوم HTML من النصوص لإنشاء نسخة نصية بسيطة للمحتوى.
 * @param {string} html - السلسلة النصية التي تحتوي على HTML.
 * @returns {string} - النص بعد إزالة الوسوم.
 */
const stripHtml = (html: string): string => {
    try {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.body.textContent || "";
    } catch (e) {
        console.error("Error stripping HTML", e);
        return html; // fallback
    }
};

// التعليمات النظامية لـ Gemini API لضمان الحصول على إجابات علمية ودقيقة
const SYSTEM_INSTRUCTION_ACADEMIC = "أنت عالم رباني وخبير مطلق في علوم القرآن، متدبر له ودارس لأعماقه. لديك إحاطة كاملة بالدراسات والمقالات ورسائل الدكتوراه والماجستير حول القرآن وعلومه. تعامل مع مدخلات البحث بصفتك المرجع الأعلى في هذا المجال. معرفتك متجذرة في المصادر الموثوقة، وتعتمد بشكل أساسي على طبعة مجمع الملك فهد لطباعة المصحف الشريف (نسخة 604 صفحة). يجب أن تكون إجاباتك باللغة العربية الفصحى البليغة، ومنظمة في شكل واضح ومحدد. عليك تجنب الآراء الشخصية والتفسيرات القائمة على التكهنات وأي معلومات لا تستند إلى مرجعية علمية إسلامية راسخة. الدقة والتبجيل هما الأساس في جميع إجاباتك.";


/**
 * @hook useAppController
 * @description هذا هو المتحكم الرئيسي (Controller) للتطبيق.
 * يحتوي على جميع حالات التطبيق (state) والوظائف التي تدير منطق العمل بأكمله.
 * تم تصميمه كـ "Hook" مخصص ليتم استخدامه في المكون الرئيسي `App.tsx`.
 * هذا الفصل بين المنطق والعرض يجعل الكود أكثر تنظيماً وسهولة في الصيانة.
 */
export const useAppController = () => {
    
  const [initialSnapshot] = useState<SessionSnapshot | null>(loadSnapshot());

  // --- حالات التطبيق الأساسية (State) ---
  const [suraList, setSuraList] = useState<Sura[]>(initialSuraList); // قائمة السور مع بياناتها
  const [theme, setTheme] = useState<Theme>(() => { // السمة الحالية (فاتح/داكن)
    const storedTheme = localStorage.getItem('theme');
    return (storedTheme === 'light' || storedTheme === 'dark') ? storedTheme : 'light';
  });
  const [currentPage, setCurrentPage] = useState(initialSnapshot?.page || 1); // رقم الصفحة الحالية
  const [isLoading, setIsLoading] = useState(true); // حالة تحميل صورة الصفحة
  const [hasError, setHasError] = useState(false); // حالة خطأ تحميل صورة الصفحة
  const [retryKey, setRetryKey] = useState(0); // مفتاح لإعادة محاولة تحميل الصورة
  const [isIndexOpen, setIsIndexOpen] = useState(false); // حالة فتح نافذة الفهرس
  const [indexInitialTab, setIndexInitialTab] = useState<IndexTab>('suras'); // التبويب الأولي في الفهرس
  const [isGoToModalOpen, setIsGoToModalOpen] = useState(false); // حالة فتح نافذة الانتقال لصفحة
  const [isGoToJuzModalOpen, setIsGoToJuzModalOpen] = useState(false); // حالة فتح نافذة الانتقال لجزء
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]); // قائمة العلامات المرجعية
  const [notes, setNotes] = useState<Note[]>([]); // قائمة الخواطر
  const [favorites, setFavorites] = useState<Favorite[]>([]); // قائمة المفضلة
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' as ToastType }); // حالة التنبيهات الصغيرة
  const [bigToast, setBigToast] = useState({ show: false, message: '', subMessage: '', icon: '', colorClass: '' }); // حالة التنبيهات الكبيرة
  const [currentSura, setCurrentSura] = useState<Sura | null>(suraList[0]); // السورة الحالية
  const [currentJuz, setCurrentJuz] = useState<Juz | null>(juzList[0]); // الجزء الحالي
  const [desktopView, setDesktopView] = useState<Feature | 'features'>(initialSnapshot?.desktopView as any || 'features');

  // --- حالات مشغل الصوت والخدمات ---
  const [isFeaturesModalOpen, setIsFeaturesModalOpen] = useState(false);
  const [isAudioPlayerOpen, setIsAudioPlayerOpen] = useState(false);
  const [isContinuousPlay, setIsContinuousPlay] = useState(true); // حالة التشغيل المستمر
  const [isPlaying, setIsPlaying] = useState(false); // حالة تشغيل/إيقاف الصوت
  const audioRef = useRef<HTMLAudioElement>(null); // مرجع لعنصر الصوت
  const [selectedReciter, setSelectedReciter] = useState<Reciter>(reciters_hafs[0]); // القارئ المختار
  const [repeatState, setRepeatState] = useState<RepeatState>({ mode: 'off', count: 0, remaining: 0 }); // حالة تكرار التلاوة
  const [isRepeatModalOpen, setIsRepeatModalOpen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0); // سرعة التشغيل
  const [sleepTimer, setSleepTimer] = useState<{ active: boolean; timeoutId: number | null }>({ active: false, timeoutId: null }); // مؤقت النوم
  const [isMoreOptionsOpen, setIsMoreOptionsOpen] = useState(false);
  const [isReciterModalOpen, setIsReciterModalOpen] = useState(false);

  // --- حالات النوافذ المنبثقة للخدمات ---
  const [isLocalDataModalOpen, setIsLocalDataModalOpen] = useState(false);
  const [isQuranTextModalOpen, setIsQuranTextModalOpen] = useState(false);
  const [selectedLocalFeature, setSelectedLocalFeature] = useState<LocalDataFeature | null>(null);
  const [objectiveSura, setObjectiveSura] = useState<Sura | null>(null);
  const [isFawaedModalOpen, setIsFawaedModalOpen] = useState(false);
  const [isTadabburatModalOpen, setIsTadabburatModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<'general' | 'appearance' | 'advanced' | 'data'>('general');
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isPrivacyPolicyModalOpen, setIsPrivacyPolicyModalOpen] = useState(false);
  const [isAiLicenseModalOpen, setIsAiLicenseModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [noteToEdit, setNoteToEdit] = useState<Note | null>(null);
  const [isConfirmResetOpen, setIsConfirmResetOpen] = useState(false);
  const [isWelcomeModalOpen, setIsWelcomeModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewResults, setReviewResults] = useState<ReviewResultData[]>([]);

  // --- حالات لتتبع التمرير واستعادة الجلسة ---
  const [initialScroll, setInitialScroll] = useState(initialSnapshot?.scroll || null);
  const [pageScrollTop, setPageScrollTop] = useState(initialSnapshot?.scroll?.page || 0);
  const [ayahHeaderScrollTop, setAyahHeaderScrollTop] = useState(initialSnapshot?.scroll?.ayahHeader || 0);
  const [ayahContentScrollTop, setAyahContentScrollTop] = useState(initialSnapshot?.scroll?.ayahContent || 0);


  // --- حالات البحث ---
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [searchMode, setSearchMode] = useState<SearchMode>('traditional');

  // --- حالات نافذة تفاصيل الآية ---
  const [isAyahDetailModalOpen, setIsAyahDetailModalOpen] = useState(false);
  const [selectedAyah, setSelectedAyah] = useState<AyahData | null>(null);
  const [initialAyahDetailTab, setInitialAyahDetailTab] = useState<DetailTab>('tafsir_simple');
  const [activeAyahTab, setActiveAyahTab] = useState<DetailTab>('tafsir_simple');
  const allAyahsRef = useRef<AyahData[]>([]); // مرجع لتخزين جميع آيات القرآن بعد تحميلها
  const [scrollToAyahId, setScrollToAyahId] = useState<number | null>(null);

  // --- حالات الذكاء الاصطناعي (Gemini) ---
  const [isAiFeaturesEnabled, setIsAiFeaturesEnabled] = useState<boolean>(false);
  const [geminiApiKeys, setGeminiApiKeys] = useState<string[]>([]);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [apiKeyValidationResults, setApiKeyValidationResults] = useState<Array<{ key: string; status: 'validating' | 'valid' | 'invalid'; message: string }>>([]);
  const [isGeminiSummaryModalOpen, setIsGeminiSummaryModalOpen] = useState(false);
  const [geminiSummary, setGeminiSummary] = useState<any>(null);
  const [isGeminiSummaryLoading, setIsGeminiSummaryLoading] = useState(false);
  const [aiAyahStudy, setAiAyahStudy] = useState<any>(null);
  const [isAiAyahStudyLoading, setIsAiAyahStudyLoading] = useState(false);
  const [isGeminiPageStudyModalOpen, setIsGeminiPageStudyModalOpen] = useState(false);
  const [geminiPageStudy, setGeminiPageStudy] = useState<any>(null);
  const [isGeminiPageStudyLoading, setIsGeminiPageStudyLoading] = useState(false);
  const [isRiwayahComparisonModalOpen, setIsRiwayahComparisonModalOpen] = useState(false);
  const [riwayahComparison, setRiwayahComparison] = useState<any>(null);
  const [isRiwayahComparisonLoading, setIsRiwayahComparisonLoading] = useState(false);

  // --- حالات الإعدادات ---
  const [riwayah, setRiwayah] = useState<Riwayah>('hafs'); // الرواية الحالية
  const [isRiwayahChanging, setIsRiwayahChanging] = useState(false); // حالة أثناء تغيير الرواية
  const [swipeDirection, setSwipeDirection] = useState<SwipeDirection>('horizontal'); // اتجاه تقليب الصفحات
  const [isKeepAwake, setIsKeepAwake] = useState(false); // إبقاء الشاشة قيد التشغيل
  const [isPreloadingEnabled, setIsPreloadingEnabled] = useState(true); // التحميل المسبق للصفحات
  const [isGutterShadowHidden, setIsGutterShadowHidden] = useState(false); // إخفاء ظل اتجاه الصفحة
  const [showMobileNavLabels, setShowMobileNavLabels] = useState(false); // إظهار عناوين الأزرار السفلية
  const [isFooterFrameEnabled, setIsFooterFrameEnabled] = useState(false); // إظهار إطار حول الشريط السفلي
  const [isFullScreenEnabled, setIsFullScreenEnabled] = useState(true); // تفعيل زر ملء الشاشة
  const [isFullScreenActive, setIsFullScreenActive] = useState(false); // هل التطبيق في وضع ملء الشاشة
  const [isFocusModeActive, setIsFocusModeActive] = useState(false); // هل وضع التركيز مفعل
  const [isFocusModeEnabled, setIsFocusModeEnabled] = useState(true); // تفعيل ميزة وضع التركيز
  const [isFooterVisible, setIsFooterVisible] = useState(true); // إظهار الشريط السفلي أثناء التمرير
  const wakeLockRef = useRef<any>(null); // مرجع لإدارة قفل الشاشة

  // --- حالات تطبيق الويب التقدمي (PWA) ---
  const [installPrompt, setInstallPrompt] = useState<any>(null); // حالة طلب التثبيت

  // --- حالات القراء الافتراضيين ---
  const [defaultWarshReciterId, setDefaultWarshReciterId] = useState<number>(reciters_warsh[0].id);
  const [defaultHafsReciterId, setDefaultHafsReciterId] = useState<number>(reciters_hafs[0].id);
  
  // --- حالات التحميل للاستخدام دون اتصال ---
  const [downloadStatus, setDownloadStatus] = useState<DownloadStatus>('idle');
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({ current: 0, total: 1 });
  const [isConfirmDeleteCacheOpen, setIsConfirmDeleteCacheOpen] = useState(false);
  const [downloadStageName, setDownloadStageName] = useState('');
  const [downloadFileProgress, setDownloadFileProgress] = useState<{ name: string; percent: number } | null>(null);

  // --- حالة رابط الصورة ---
  const baseUrl = riwayah === 'hafs' ? IMG_BASE_URL_HAFS : IMG_BASE_URL_WARSH;
  const [resolvedImageUrl, setResolvedImageUrl] = useState('');
  const colorGuideImageUrl = `https://images.weserv.nl/?url=archive.org/download/552_20250801/000.webp`;

  // قائمة جميع الملفات المطلوب تحميلها للاستخدام الكامل دون اتصال
  const allFilesToCache = useMemo(() => {
    const warshImages = Array.from({ length: TOTAL_PAGES }, (_, i) => `https://images.weserv.nl/?url=${IMG_BASE_URL_WARSH.replace(/^https?:\/\//, '')}${i + 1}.webp?v=2`);
    const hafsImages = Array.from({ length: TOTAL_PAGES }, (_, i) => `https://images.weserv.nl/?url=${IMG_BASE_URL_HAFS.replace(/^https?:\/\//, '')}${i + 1}.webp?v=2`);
    return [
        QURAN_DATA_URL,
        FAWAED_DATA_URL,
        colorGuideImageUrl,
        ...warshImages,
        ...hafsImages
    ];
  }, [colorGuideImageUrl]);

  // --- حالات البيانات الأساسية (القرآن والفوائد) ---
  const [coreDataStatus, setCoreDataStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const quranDataRef = useRef<SuraData[] | null>(null);
  const fawaedDataRef = useRef<FawaedPage[] | null>(null);

  /**
   * @function findCurrentInfo
   * @description دالة لتحديد السورة والجزء الحاليين بناءً على رقم الصفحة.
   * تستخدم `useCallback` لتحسين الأداء ومنع إعادة إنشائها في كل مرة.
   */
  const findCurrentInfo = useCallback((page: number) => {
      const sura = [...suraList].reverse().find(s => s.page <= page) ?? suraList[0];
      const juz = [...juzList].reverse().find(j => j.page <= page) ?? juzList[0];
      return { sura, juz };
  }, [suraList]);

  // تأثير لمسح بيانات تدارس الآية عند اختيار آية جديدة
  useEffect(() => {
    if(selectedAyah) {
        setAiAyahStudy(null);
    }
  }, [selectedAyah]);

  // تأثير لتغيير السمة في التطبيق وحفظها
  useEffect(() => {
    const root = document.documentElement;
    const metaThemeColor = document.querySelector('meta[name=theme-color]');
    if (theme === 'dark') {
      root.classList.add('dark');
      if (metaThemeColor) metaThemeColor.setAttribute('content', '#000000');
    } else {
      root.classList.remove('dark');
       if (metaThemeColor) metaThemeColor.setAttribute('content', '#ffffff');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'info' }), 3000);
  }, []);

  /**
   * @function initializeDownloadState
   * @description فحص حالة التخزين المؤقت (cache) عند بدء التشغيل لتحديد حالة التحميل (idle, paused, complete).
   */
  const initializeDownloadState = useCallback(async () => {
    try {
        if (!('caches' in window)) {
            setDownloadStatus('idle'); return;
        }
        const cache = await caches.open(OFFLINE_CACHE_NAME);
        const keys = await cache.keys();
        const totalFiles = allFilesToCache.length;

        if (keys.length === 0) {
            setDownloadStatus('idle');
            localStorage.setItem(DOWNLOAD_STATUS_KEY, 'idle');
        } else if (keys.length >= totalFiles) {
            setDownloadStatus('complete');
            localStorage.setItem(DOWNLOAD_STATUS_KEY, 'complete');
        } else {
            setDownloadStatus('paused');
            localStorage.setItem(DOWNLOAD_STATUS_KEY, 'paused');
        }
    } catch (error) {
        console.error("Error initializing download state:", error);
        setDownloadStatus('idle');
    }
  }, [allFilesToCache]);
    
  // تأثير لتحميل البيانات الأساسية (نص القرآن، الفوائد) باستخدام Web Worker لمنع تجميد الواجهة
  useEffect(() => {
    const workerCode = `
      const DB_NAME = 'annuskha-db';
      const DB_VERSION = 1;
      const STORE_NAME = 'coreData';
      const QURAN_DATA_URL = 'https://corsproxy.io/?https%3A%2F%2Fnuskha-ai.netlify.app%2Fdata_nuskha-ai%2Fquran_database%2Fquran_final_textonly_noaudio-v7.json';
      const FAWAED_DATA_URL = 'https://corsproxy.io/?https%3A%2F%2Fnuskha-ai.netlify.app%2Fdata_nuskha-ai%2Fquran_database%2Ffawaed-page-v1.json';

      const openDB = () => new Promise((resolve, reject) => {
          const request = indexedDB.open(DB_NAME, DB_VERSION);
          request.onupgradeneeded = () => {
              const db = request.result;
              if (!db.objectStoreNames.contains(STORE_NAME)) {
                  db.createObjectStore(STORE_NAME);
              }
          };
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
      });

      const idbGet = async (key) => {
          const db = await openDB();
          return new Promise((resolve, reject) => {
              const tx = db.transaction(STORE_NAME, 'readonly');
              const store = tx.objectStore(STORE_NAME);
              const request = store.get(key);
              request.onsuccess = () => resolve(request.result || null);
              request.onerror = () => reject(request.error);
          });
      };

      const idbSet = async (key, value) => {
          const db = await openDB();
          return new Promise((resolve, reject) => {
              const tx = db.transaction(STORE_NAME, 'readwrite');
              const store = tx.objectStore(STORE_NAME);
              tx.objectStore(STORE_NAME).put(value, key);
              tx.oncomplete = () => resolve(true);
              tx.onerror = () => reject(tx.error);
          });
      };

      const fetchAndCacheData = async () => {
          try {
              const [quranResponse, fawaedResponse] = await Promise.all([
                  fetch(QURAN_DATA_URL, { credentials: 'omit' }),
                  fetch(FAWAED_DATA_URL, { credentials: 'omit' })
              ]);

              if (!quranResponse.ok || !fawaedResponse.ok) {
                  return { quranData: null, fawaedData: null };
              }

              const quranData = await quranResponse.json();
              const fawaedData = await fawaedResponse.json();

              await Promise.all([
                  idbSet('quran', quranData),
                  idbSet('fawaed', fawaedData)
              ]);
              
              return { quranData, fawaedData };
          } catch (error) {
              console.error('Fetch and cache error:', error);
              return { quranData: null, fawaedData: null };
          }
      };

      const processData = (quranData, fawaedData) => {
          if (!quranData) return null;
          const allAyahs = quranData.flatMap(sura => sura.ayat.map(ayah => ({ ...ayah, sura_name_ar: sura.sura_name_ar }))).sort((a, b) => a.id - b.id);
          return { quranData, fawaedData, allAyahs };
      };

      self.onmessage = async (event) => {
          if (event.data.type === 'LOAD_DATA') {
              try {
                  const cachePromise = Promise.all([idbGet('quran'), idbGet('fawaed')]);
                  const networkPromise = fetchAndCacheData();

                  const [cachedQuran, cachedFawaed] = await cachePromise;
                  let isDataSent = false;
                  if (cachedQuran && cachedFawaed) {
                      const processedData = processData(cachedQuran, cachedFawaed);
                      if (processedData) {
                          self.postMessage({ type: 'LOAD_SUCCESS', payload: processedData });
                          isDataSent = true;
                      }
                  }
                  
                  const { quranData: freshQuran, fawaedData: freshFawaed } = await networkPromise;

                  if (!isDataSent && freshQuran && freshFawaed) {
                       const processedData = processData(freshQuran, freshFawaed);
                       if (processedData) {
                          self.postMessage({ type: 'LOAD_SUCCESS', payload: processedData });
                      } else {
                           throw new Error('Freshly fetched data could not be processed.');
                      }
                  } else if (!isDataSent && (!freshQuran || !freshFawaed)) {
                      throw new Error('Failed to load data from both cache and network.');
                  }

              } catch (error) {
                  self.postMessage({ type: 'LOAD_ERROR', payload: { message: error.message } });
              }
          }
      };
    `;

    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const dataWorker = new Worker(workerUrl);

    dataWorker.onmessage = (event) => {
        const { type, payload } = event.data;
        if (type === 'LOAD_SUCCESS') {
            quranDataRef.current = payload.quranData;
            fawaedDataRef.current = payload.fawaedData;
            allAyahsRef.current = payload.allAyahs;
            setCoreDataStatus('loaded');
        } else if (type === 'LOAD_ERROR') {
            console.error('Data worker error:', payload.message);
            setCoreDataStatus('error');
        }
        dataWorker.terminate(); URL.revokeObjectURL(workerUrl);
    };
    dataWorker.onerror = (error) => { console.error('Worker error:', error); setCoreDataStatus('error'); dataWorker.terminate(); URL.revokeObjectURL(workerUrl); };
    dataWorker.postMessage({ type: 'LOAD_DATA' });

    return () => { dataWorker.terminate(); URL.revokeObjectURL(workerUrl); };
  }, []);
  
  // تأثير رئيسي لبدء تشغيل التطبيق: تحميل الإعدادات والبيانات من localStorage
  useEffect(() => {
    const handleInstallPrompt = (e: Event) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);

    const loadInitialData = async () => {
        // طلب التخزين الدائم وانتظار جاهزية عامل الخدمة
        if (navigator.storage && navigator.storage.persist) {
            try { await navigator.storage.persist(); } catch(e) { console.warn('Storage persistence request failed.', e); }
        }
        try { await navigator.serviceWorker?.ready; } catch(e) { console.warn('Waiting for service worker failed.', e); }

        try {
            if (!localStorage.getItem('quran_welcome_seen_v3')) setIsWelcomeModalOpen(true);
            
            // تحميل البيانات المحفوظة
            setBookmarks(JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]'));
            setNotes(JSON.parse(localStorage.getItem(NOTES_KEY) || '[]'));
            setFavorites(JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]'));
            setPlaybackRate(Number(localStorage.getItem(PLAYBACK_RATE_KEY) || 1.0));
            setSwipeDirection((localStorage.getItem(SWIPE_DIRECTION_KEY) as SwipeDirection) || 'horizontal');
            
            const savedRiwayah = (localStorage.getItem(RIWAYAH_KEY) as Riwayah) || 'hafs';
            setRiwayah(savedRiwayah);
            
            setDefaultWarshReciterId(Number(localStorage.getItem(DEFAULT_RECITER_WARSH_KEY) || reciters_warsh[0].id));
            setDefaultHafsReciterId(Number(localStorage.getItem(DEFAULT_RECITER_HAFS_KEY) || reciters_hafs[0].id));
            
            // تحديد القارئ المختار بناءً على الرواية والإعدادات المحفوظة
            const reciterList = savedRiwayah === 'hafs' ? reciters_hafs : reciters_warsh;
            const savedReciterId = localStorage.getItem(SELECTED_RECITER_ID_KEY);
            const defaultId = savedRiwayah === 'hafs' ? defaultHafsReciterId : defaultWarshReciterId;
            const reciterIdToLoad = savedReciterId ? Number(savedReciterId) : defaultId;
            setSelectedReciter(reciterList.find(r => r.id === reciterIdToLoad) || reciterList[0]);

            // تحميل باقي الإعدادات
            const savedKeepAwake = localStorage.getItem(KEEP_AWAKE_KEY);
            setIsKeepAwake(savedKeepAwake === null ? true : savedKeepAwake === 'true');

            setIsPreloadingEnabled(localStorage.getItem(PRELOADING_KEY) !== 'false');

            const savedGutterShadow = localStorage.getItem(GUTTER_SHADOW_KEY);
            setIsGutterShadowHidden(savedGutterShadow === null ? true : savedGutterShadow === 'true');

            setShowMobileNavLabels(localStorage.getItem(MOBILE_NAV_LABELS_KEY) === 'true');
            setIsFooterVisible(localStorage.getItem(MOBILE_FOOTER_VISIBLE_KEY) !== 'false');

            const savedFooterFrame = localStorage.getItem(FOOTER_FRAME_KEY);
            setIsFooterFrameEnabled(savedFooterFrame === null ? true : savedFooterFrame === 'true');

            setIsFullScreenEnabled(localStorage.getItem(FULLSCREEN_ENABLED_KEY) !== 'false');
            setIsFocusModeEnabled(localStorage.getItem(FOCUS_MODE_ENABLED_KEY) !== 'false');
            
            // تحميل إعدادات الذكاء الاصطناعي
            const savedKeys = JSON.parse(localStorage.getItem(GEMINI_API_KEYS_KEY) || '[]');
            setGeminiApiKeys(savedKeys);
            const savedAiEnabled = localStorage.getItem(AI_FEATURES_ENABLED_KEY) === 'true';
            setIsAiFeaturesEnabled(savedAiEnabled && savedKeys.length > 0);

            // تحميل بيانات مقاصد السور وتحديث قائمة السور
            const objectivesData = await getObjectivesData();
            if (objectivesData) {
                const updatedSuraList = objectivesData.map(objSura => ({
                    ...initialSuraList.find(s => s.id === objSura.sura_number)!,
                    objective: objSura.maqsad,
                    revelation_place: objSura.revelation_place,
                    has_sajda: objSura.has_sajda,
                    sajda_page: objSura.sajda_locations[0]?.page
                }));
                setSuraList(updatedSuraList);
            }

            await initializeDownloadState();
        } catch (error) { console.error("Failed to load initial data", error); }
    };
    loadInitialData();

    return () => window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
  }, [initializeDownloadState, defaultHafsReciterId, defaultWarshReciterId]);

  // تأثير لإدارة رابط الصورة والاعتماد الكامل على عامل الخدمة
  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    const pageUrl = `${baseUrl}${currentPage}.webp?v=2${retryKey > 0 ? `&retry=${Date.now()}` : ''}`;
    // Use weserv.nl image proxy to handle caching and optimization, removing protocol from the source URL
    const finalUrl = `https://images.weserv.nl/?url=${pageUrl.replace(/^https?:\/\//, '')}`;
    setResolvedImageUrl(finalUrl);
  }, [currentPage, riwayah, retryKey, baseUrl]);

  // تأثير لإدارة قفل الشاشة (Wake Lock)
  useEffect(() => {
    const shouldStayAwake = isKeepAwake || isWelcomeModalOpen || isDownloadModalOpen;
    const manageWakeLock = async () => {
        if (shouldStayAwake && 'wakeLock' in navigator) {
            try { wakeLockRef.current = await navigator.wakeLock.request('screen'); } catch (err: any) { console.error(`Wake Lock failed: ${err.name}, ${err.message}`); }
        } else if (wakeLockRef.current) { wakeLockRef.current.release(); wakeLockRef.current = null; }
    };
    manageWakeLock();
    return () => { if (wakeLockRef.current) { wakeLockRef.current.release(); wakeLockRef.current = null; } };
  }, [isKeepAwake, isWelcomeModalOpen, isDownloadModalOpen]);

  // تأثير للتحميل المسبق للصفحات المجاورة
  useEffect(() => {
    if (!isPreloadingEnabled) return;
    [currentPage - 1, currentPage + 1].forEach(page => {
        if (page > 0 && page <= TOTAL_PAGES) {
            const pageUrl = `${baseUrl}${page}.webp?v=2`;
            const proxiedUrl = `https://images.weserv.nl/?url=${pageUrl.replace(/^https?:\/\//, '')}`;
            const link = document.createElement('link');
            link.rel = 'preload'; link.as = 'image'; link.href = proxiedUrl;
            document.head.appendChild(link);
            setTimeout(() => { try { document.head.removeChild(link); } catch(e){} }, 10000);
        }
    });
  }, [currentPage, isPreloadingEnabled, baseUrl]);

  // تأثير لتطبيق/إزالة ظل اتجاه الصفحة
  useEffect(() => { document.body.classList.toggle('gutter-shadow-hidden', isGutterShadowHidden); }, [isGutterShadowHidden]);

  // تأثير لمراقبة تغيير حالة ملء الشاشة
  useEffect(() => {
    const handleFullScreenChange = () => setIsFullScreenActive(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullScreenChange);
  }, []);

  // تأثير لإعادة تعيين نمط البحث إذا تم تعطيل ميزات الذكاء الاصطناعي
  useEffect(() => { if (!isAiFeaturesEnabled) setSearchMode('traditional'); }, [isAiFeaturesEnabled]);
  
  // رابط الملف الصوتي الحالي
  const audioUrl = `${selectedReciter.baseUrl}${selectedReciter.fileName(currentPage)}`;
  // قائمة القراء الحالية بناءً على الرواية
  const reciters = useMemo(() => riwayah === 'hafs' ? reciters_hafs : reciters_warsh, [riwayah]);

  // --- دوال مساعدة ووظائف رئيسية ---
  
  const showBigToast = useCallback((message: string, icon: string, colorClass: string, subMessage?: string) => {
    setBigToast({ show: true, message, icon, colorClass, subMessage: subMessage || '' });
    setTimeout(() => setBigToast(prev => ({ ...prev, show: false })), subMessage ? 2500 : 2000);
  }, []);

  const goToPreviousPage = useCallback(() => { if (currentPage > 1) setCurrentPage(p => p - 1); }, [currentPage]);
  const goToNextPage = useCallback(() => { if (currentPage < TOTAL_PAGES) setCurrentPage(p => p + 1); }, [currentPage]);
  
  // تأثير لإضافة اختصارات لوحة المفاتيح للتنقل
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isModalOpen = isGoToModalOpen || isGoToJuzModalOpen || isIndexOpen || isNotesModalOpen || isSettingsModalOpen || isSearchModalOpen || isLocalDataModalOpen || !!objectiveSura || isFawaedModalOpen || isTadabburatModalOpen || isAyahDetailModalOpen || isQuranTextModalOpen || isReviewModalOpen;
      if (isModalOpen || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') goToPreviousPage();
      if (e.key === 'ArrowLeft') goToNextPage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPreviousPage, goToNextPage, isGoToModalOpen, isGoToJuzModalOpen, isIndexOpen, isNotesModalOpen, isSettingsModalOpen, isSearchModalOpen, isLocalDataModalOpen, objectiveSura, isFawaedModalOpen, isTadabburatModalOpen, isAyahDetailModalOpen, isQuranTextModalOpen, isReviewModalOpen]);

  // تأثير لتحديث معلومات السورة والجزء عند تغيير الصفحة
  useEffect(() => {
    const { sura, juz } = findCurrentInfo(currentPage);
    setCurrentSura(sura);
    setCurrentJuz(juz);
    if (repeatState.mode === 'count') setRepeatState(prev => ({ ...prev, remaining: prev.count }));
    // Reset retry key on page change to avoid unnecessary cache busting
    setRetryKey(0);
  }, [currentPage, findCurrentInfo, repeatState.mode]);
  
  const handleNavigate = (page: number, ayahId: number | null = null) => {
    // إذا كان لدينا معرّف آية صالح (أكبر من صفر)، فهذا يعني أننا نعرف الآية بالضبط
    if (ayahId && ayahId > 0) {
        if (currentPage !== page) {
            setCurrentPage(page);
        }
        setScrollToAyahId(ayahId);
        setIsSearchModalOpen(false);
        const isMobile = window.innerWidth < 900;
        if (isMobile) {
            setIsQuranTextModalOpen(true);
        } else {
            setDesktopView('quran_text');
        }
    } else {
        // الحالات الأخرى (الانتقال من الفهرس، أو من نتيجة بحث غير دقيقة من AI)
        setCurrentPage(page);
        setIsIndexOpen(false);
        setIsSearchModalOpen(false);
        setIsNotesModalOpen(false);
    }
  };

  const handleGoToPageFromModal = (page: number) => {
    setCurrentPage(page);
    setIsGoToModalOpen(false);
  }

  const handleGoToJuzFromModal = (juzNum: number) => {
    const juz = juzList.find(j => j.id === juzNum);
    if (juz) {
        setCurrentPage(juz.page);
        setIsGoToJuzModalOpen(false);
    }
  };

  const isPageBookmarked = (page: number): boolean => bookmarks.some(b => b.page === page);

  const saveBookmarks = (updatedBookmarks: Bookmark[]) => {
    setBookmarks(updatedBookmarks);
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updatedBookmarks));
  };

  const handleToggleBookmark = () => {
    const existingBookmark = bookmarks.find(b => b.page === currentPage);
    if (existingBookmark) {
        saveBookmarks(bookmarks.filter(b => b.id !== existingBookmark.id));
        showBigToast('تمت إزالة العلامة', 'far fa-bookmark', 'text-zinc-500 dark:text-zinc-400');
    } else {
        const suraName = currentSura ? currentSura.name : '';
        const newBookmark: Bookmark = { id: Date.now(), page: currentPage, name: `سورة ${suraName} - صفحة ${currentPage}` };
        saveBookmarks([...bookmarks, newBookmark]);
        showBigToast('تم حفظ العلامة', 'fas fa-bookmark', 'text-yellow-400');
    }
    triggerHapticFeedback();
  };
  
  const handleDeleteBookmark = (id: number) => {
    saveBookmarks(bookmarks.filter(b => b.id !== id));
    showToast('تم حذف العلامة');
  };

  const handleRenameBookmark = (id: number, newName: string) => {
    if (!newName.trim()) {
        showToast('اسم العلامة لا يمكن أن يكون فارغاً', 'error');
        return;
    }
    saveBookmarks(bookmarks.map(b => b.id === id ? { ...b, name: newName.trim() } : b));
    showToast('تم تعديل اسم العلامة', 'success');
  };

  const handleAddNote = useCallback((content: string, page: number, suraName: string) => {
    const newNote: Note = {
      id: Date.now(),
      page,
      suraName,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    const updatedNotes = [newNote, ...notes];
    setNotes(updatedNotes);
    localStorage.setItem(NOTES_KEY, JSON.stringify(updatedNotes));
    showToast('تم حفظ الخاطرة بنجاح', 'success');
  }, [notes, showToast]);
  
  const handleAddTadabburAsNote = useCallback((tadabbur: Tadabbur) => {
    if (!currentSura) return;
    const content = `"${tadabbur.ar_note}"\n\n- منقول عن: ${tadabbur.author}`;
    handleAddNote(content, currentPage, currentSura.name);
    showToast('تمت الإضافة إلى خواطرك بنجاح', 'success');
    triggerHapticFeedback();
  }, [handleAddNote, showToast, currentPage, currentSura]);

  const handleUpdateNote = useCallback((id: number, newContent: string) => {
    const updatedNotes = notes.map(n => (n.id === id ? { ...n, content: newContent.trim() } : n));
    setNotes(updatedNotes);
    localStorage.setItem(NOTES_KEY, JSON.stringify(updatedNotes));
    showToast('تم تعديل الخاطرة بنجاح', 'success');
  }, [notes, showToast]);

  const handleDeleteNote = useCallback((id: number) => {
    const updatedNotes = notes.filter(n => n.id !== id);
    setNotes(updatedNotes);
    localStorage.setItem(NOTES_KEY, JSON.stringify(updatedNotes));
    showToast('تم حذف الخاطرة بنجاح');
  }, [notes, showToast]);

  const handleShowObjective = (sura: Sura) => {
    setObjectiveSura(sura);
    setIsIndexOpen(false); 
  };
  
  const handleAyahSelect = (ayah: AyahData, initialTab: DetailTab = 'tafsir_simple') => {
    setIsLocalDataModalOpen(false);
    setIsTadabburatModalOpen(false);
    setIsQuranTextModalOpen(false);
    setInitialAyahDetailTab(initialTab);
    setActiveAyahTab(initialTab);
    setTimeout(() => {
        setSelectedAyah(ayah);
        setIsAyahDetailModalOpen(true);
    }, 150);
  };

  const handleNavigateToPageServiceFromAyah = (ayah: AyahData, tab: DetailTab) => {
    setIsAyahDetailModalOpen(false);
    setTimeout(() => {
        if (currentPage !== ayah.page) setCurrentPage(ayah.page);
        setScrollToAyahId(ayah.id);
        const localFeatures: LocalDataFeature[] = ['tafsir_simple', 'tafsir_detailed', 'word_meanings', 'tajweed', 'translation_en'];
        if (tab === 'ai_ayah_study') setIsQuranTextModalOpen(true);
        else if (localFeatures.includes(tab as any)) { setSelectedLocalFeature(tab as LocalDataFeature); setIsLocalDataModalOpen(true); } 
        else if (tab === 'tadabburat') setIsTadabburatModalOpen(true);
    }, 200);
  };

  const handleFeatureSelect = (feature: Feature) => {
    setIsFeaturesModalOpen(false);
    if (feature === 'listen') { setIsAudioPlayerOpen(true); if(!audioRef.current?.src || audioRef.current.paused) setIsPlaying(true); return; }
    if (feature === 'toggle_riwayah') { toggleRiwayah(); return; }
    if (feature === 'quran_text') { setIsQuranTextModalOpen(true); return; }
    if (feature === 'review') { setIsReviewModalOpen(true); return; }
    if (feature === 'ai_summary') { setIsGeminiSummaryModalOpen(true); handleGetAiSummary(); return; }
    if (feature === 'ai_page_study') { setIsGeminiPageStudyModalOpen(true); handleGetAiPageStudy(); return; }
    if (feature === 'riwayah_comparison') { setIsRiwayahComparisonModalOpen(true); handleGetRiwayahComparison(); return; }
    const localFeatures: LocalDataFeature[] = ['tafsir_simple', 'tafsir_detailed', 'word_meanings', 'tajweed', 'translation_en'];
    if (localFeatures.includes(feature as any)) { setSelectedLocalFeature(feature as LocalDataFeature); setIsLocalDataModalOpen(true); } 
    else if (feature === 'page_benefits') setIsFawaedModalOpen(true);
    else if (feature === 'tadabburat') setIsTadabburatModalOpen(true);
  };
  
    const handleReturnToFeatures = () => {
        setIsLocalDataModalOpen(false); setIsFawaedModalOpen(false); setIsTadabburatModalOpen(false); setIsAyahDetailModalOpen(false); setIsQuranTextModalOpen(false); setIsReviewModalOpen(false);
        setTimeout(() => setIsFeaturesModalOpen(true), 150);
    };

    const handleReturnToFeaturesFromModal = () => {
        setIsGeminiSummaryModalOpen(false); setIsGeminiPageStudyModalOpen(false); setIsRiwayahComparisonModalOpen(false);
        setTimeout(() => setIsFeaturesModalOpen(true), 150);
    };
    
    const handleNextAyah = useCallback(() => {
        if (!allAyahsRef.current.length) return;
        setSelectedAyah(currentAyah => {
            if (!currentAyah) return null;
            const currentIndex = allAyahsRef.current.findIndex(a => a.id === currentAyah.id);
            return (currentIndex > -1 && currentIndex < allAyahsRef.current.length - 1) ? allAyahsRef.current[currentIndex + 1] : currentAyah;
        });
    }, []);

    const handlePrevAyah = useCallback(() => {
        if (!allAyahsRef.current.length) return;
        setSelectedAyah(currentAyah => {
            if (!currentAyah) return null;
            const currentIndex = allAyahsRef.current.findIndex(a => a.id === currentAyah.id);
            return (currentIndex > 0) ? allAyahsRef.current[currentIndex - 1] : currentAyah;
        });
    }, []);

    const isFirstAyah = useMemo(() => {
        if (!selectedAyah || !allAyahsRef.current.length) return true;
        return allAyahsRef.current.findIndex(a => a.id === selectedAyah.id) === 0;
    }, [selectedAyah]);

    const isLastAyah = useMemo(() => {
        if (!selectedAyah || !allAyahsRef.current.length) return true;
        return allAyahsRef.current.findIndex(a => a.id === selectedAyah.id) === allAyahsRef.current.length - 1;
    }, [selectedAyah]);

  const audioErrorHandledRef = useRef(false);

  useEffect(() => { audioErrorHandledRef.current = false; }, [audioUrl]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.play().catch(e => { console.error("Audio play failed", e); setIsPlaying(false); });
    else audioRef.current.pause();
  }, [isPlaying, audioUrl]);
  
  const handleSelectReciter = (reciter: Reciter) => {
    if (reciter.id === selectedReciter.id) return;
    setSelectedReciter(reciter);
    localStorage.setItem(SELECTED_RECITER_ID_KEY, String(reciter.id));
    showToast(`القارئ: ${reciter.name}`);
  };

  const handlePlayPause = () => {
    if (audioRef.current?.error) { audioErrorHandledRef.current = false; audioRef.current.load(); }
    setIsPlaying(prev => !prev);
    triggerHapticFeedback(10);
  };

  const handleAudioError = () => {
      if (!audioErrorHandledRef.current) { showToast('فشل تحميل الملف الصوتي', 'error'); audioErrorHandledRef.current = true; }
  };
  
  const handleSetRepeat = (newState: RepeatState) => {
      setRepeatState(newState);
      let message = newState.mode === 'indefinite' ? 'تم تفعيل التكرار المستمر' : newState.mode === 'count' ? `سيتم تكرار الصفحة ${newState.count} مرات` : 'تم إيقاف التكرار';
      if (newState.mode !== 'off') showToast(message); else showToast('تم إيقاف تكرار الصفحة');
  };
  
  const handleAudioEnded = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (repeatState.mode === 'indefinite') { audio.currentTime = 0; audio.play(); return; }
    if (repeatState.mode === 'count' && repeatState.remaining > 1) { setRepeatState(prev => ({ ...prev, remaining: prev.remaining - 1 })); audio.currentTime = 0; audio.play(); return; }
    if (repeatState.mode === 'count') setRepeatState(prev => ({ ...prev, remaining: prev.count }));
    if (isContinuousPlay && currentPage < TOTAL_PAGES) goToNextPage(); else setIsPlaying(false);
  };

  const handlePlaybackRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
    localStorage.setItem(PLAYBACK_RATE_KEY, String(rate));
    showToast(`سرعة التشغيل: ${rate}x`);
  };

  const handleSetSleepTimer = (minutes: number) => {
    if (sleepTimer.timeoutId) clearTimeout(sleepTimer.timeoutId);
    if (minutes > 0) {
        const timeoutId = window.setTimeout(() => { setIsPlaying(false); setSleepTimer({ active: false, timeoutId: null }); showToast('انتهى مؤقت النوم.'); }, minutes * 60 * 1000);
        setSleepTimer({ active: true, timeoutId });
        showToast(`تم ضبط مؤقت النوم على ${minutes} دقيقة.`);
    } else { setSleepTimer({ active: false, timeoutId: null }); showToast('تم إلغاء مؤقت النوم.'); }
    setIsMoreOptionsOpen(false);
  };
  
  const onToggleReciterModal = () => setIsReciterModalOpen(true);
  const handleGoToSuraIndexFromPlayer = () => openIndexModal('suras');
    
  const selectRiwayah = (newRiwayah: Riwayah) => {
    if (riwayah === newRiwayah || isRiwayahChanging) return;
    setIsRiwayahChanging(true);
    setRiwayah(newRiwayah);
    localStorage.setItem(RIWAYAH_KEY, newRiwayah);
    const newReciters = newRiwayah === 'hafs' ? reciters_hafs : reciters_warsh;
    const defaultReciterId = newRiwayah === 'hafs' ? defaultHafsReciterId : defaultWarshReciterId;
    const defaultReciter = newReciters.find(r => r.id === defaultReciterId) || newReciters[0];
    if (selectedReciter.id !== defaultReciter.id) { setSelectedReciter(defaultReciter); localStorage.setItem(SELECTED_RECITER_ID_KEY, String(defaultReciter.id)); }
    const riwayahName = newRiwayah === 'hafs' ? 'حفص عن عاصم' : 'ورش عن نافع';
    showBigToast(riwayahName, 'fas fa-check-circle', 'text-green-500', 'الرواية الحالية');
    setTimeout(() => setIsRiwayahChanging(false), 500);
  };
    
  const toggleRiwayah = () => selectRiwayah(riwayah === 'hafs' ? 'warsh' : 'hafs');
  const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'));

  const handleSwipeDirectionChange = (direction: SwipeDirection) => { setSwipeDirection(direction); localStorage.setItem(SWIPE_DIRECTION_KEY, direction); };
  const handleKeepAwakeChange = (enabled: boolean) => { setIsKeepAwake(enabled); localStorage.setItem(KEEP_AWAKE_KEY, String(enabled)); };
  const handlePreloadingChange = (enabled: boolean) => { setIsPreloadingEnabled(enabled); localStorage.setItem(PRELOADING_KEY, String(enabled)); };
  const handleGutterShadowChange = (hidden: boolean) => { setIsGutterShadowHidden(hidden); localStorage.setItem(GUTTER_SHADOW_KEY, String(hidden)); };
  const handleShowMobileNavLabelsChange = (enabled: boolean) => { setShowMobileNavLabels(enabled); localStorage.setItem(MOBILE_NAV_LABELS_KEY, String(enabled)); };
  const handleFooterVisibleChange = (visible: boolean) => { setIsFooterVisible(visible); localStorage.setItem(MOBILE_FOOTER_VISIBLE_KEY, String(visible)); };
  const handleFooterFrameChange = (enabled: boolean) => { setIsFooterFrameEnabled(enabled); localStorage.setItem(FOOTER_FRAME_KEY, String(enabled)); };
  const handleFullScreenEnabledChange = (enabled: boolean) => { setIsFullScreenEnabled(enabled); localStorage.setItem(FULLSCREEN_ENABLED_KEY, String(enabled)); };
  const handleFocusModeEnabledChange = (enabled: boolean) => { setIsFocusModeEnabled(enabled); localStorage.setItem(FOCUS_MODE_ENABLED_KEY, String(enabled)); if (!enabled && isFocusModeActive) { setIsFocusModeActive(false); if (document.fullscreenElement) document.exitFullscreen(); } };
  
  const handleAiFeaturesChange = (enabled: boolean) => {
    if (enabled) {
        if (geminiApiKeys.length === 0) { setApiKeyValidationResults([]); setIsApiKeyModalOpen(true); } 
        else { setIsAiFeaturesEnabled(true); localStorage.setItem(AI_FEATURES_ENABLED_KEY, 'true'); }
    } else { setIsAiFeaturesEnabled(false); localStorage.setItem(AI_FEATURES_ENABLED_KEY, 'false'); }
  };
  const handleManageApiKeys = () => { setApiKeyValidationResults([]); setIsApiKeyModalOpen(true); };

  const toggleFullScreen = useCallback(() => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(err => console.error(`Fullscreen failed: ${err.message}`));
    else if (document.exitFullscreen) document.exitFullscreen();
  }, []);

  const toggleFocusMode = () => {
    if (!isFocusModeEnabled) { showToast('تم تعطيل وضع التركيز من الإعدادات', 'info'); return; }
    setIsFocusModeActive(prev => {
        const isEntering = !prev;
        if (isEntering && isFullScreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(err => console.error(`Fullscreen failed: ${err.message}`));
        else if (!isEntering && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
        return isEntering;
    });
    triggerHapticFeedback();
  };

  const handleDefaultWarshReciterChange = (id: number) => { setDefaultWarshReciterId(id); localStorage.setItem(DEFAULT_RECITER_WARSH_KEY, String(id)); showToast('تم حفظ القارئ المفضل لورش', 'success'); };
  const handleDefaultHafsReciterChange = (id: number) => { setDefaultHafsReciterId(id); localStorage.setItem(DEFAULT_RECITER_HAFS_KEY, String(id)); showToast('تم حفظ القارئ المفضل لحفص', 'success'); };
  
  const handleBackup = () => {
    try {
        const dataToBackup = {
            version: '1.0',
            createdAt: new Date().toISOString(),
            bookmarks,
            notes,
            favorites,
            settings: {
                theme,
                swipeDirection,
                isKeepAwake,
                isPreloadingEnabled,
                isGutterShadowHidden,
                showMobileNavLabels,
                isFooterVisible,
                isFooterFrameEnabled,
                isFullScreenEnabled,
                isFocusModeEnabled,
                isAiFeaturesEnabled,
                riwayah,
                playbackRate,
                defaultHafsReciterId,
                defaultWarshReciterId,
                selectedReciterId: selectedReciter.id,
                geminiApiKeys,
            },
        };
        const blob = new Blob([JSON.stringify(dataToBackup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const date = new Date().toISOString().slice(0, 10);
        a.download = `نسخة-احتياطية-${date}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('تم تصدير النسخة الاحتياطية بنجاح.', 'success');
    } catch (error) {
        console.error('Backup failed:', error);
        showToast('فشل تصدير النسخة الاحتياطية.', 'error');
    }
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target?.result as string);
            if (!data.version || !data.createdAt) throw new Error("Invalid backup file.");
            
            saveBookmarks(data.bookmarks || []);
            setNotes(data.notes || []);
            localStorage.setItem(NOTES_KEY, JSON.stringify(data.notes || '[]'));
            setFavorites(data.favorites || []);
            localStorage.setItem(FAVORITES_KEY, JSON.stringify(data.favorites || '[]'));
            
            const { settings } = data;
            if (settings) {
                setTheme(settings.theme || 'light');
                handleSwipeDirectionChange(settings.swipeDirection || 'horizontal');
                handleKeepAwakeChange(settings.isKeepAwake ?? true);
                handlePreloadingChange(settings.isPreloadingEnabled ?? true);
                handleGutterShadowChange(settings.isGutterShadowHidden ?? false);
                handleShowMobileNavLabelsChange(settings.showMobileNavLabels ?? false);
                handleFooterVisibleChange(settings.isFooterVisible ?? true);
                handleFooterFrameChange(settings.isFooterFrameEnabled ?? false);
                handleFullScreenEnabledChange(settings.isFullScreenEnabled ?? true);
                handleFocusModeEnabledChange(settings.isFocusModeEnabled ?? true);
                handleAiFeaturesChange(settings.isAiFeaturesEnabled ?? false);
                selectRiwayah(settings.riwayah || 'hafs');
                handlePlaybackRateChange(settings.playbackRate || 1.0);
                handleDefaultHafsReciterChange(settings.defaultHafsReciterId || reciters_hafs[0].id);
                handleDefaultWarshReciterChange(settings.defaultWarshReciterId || reciters_warsh[0].id);
                localStorage.setItem(SELECTED_RECITER_ID_KEY, String(settings.selectedReciterId));
                setGeminiApiKeys(settings.geminiApiKeys || []);
                localStorage.setItem(GEMINI_API_KEYS_KEY, JSON.stringify(settings.geminiApiKeys || '[]'));
            }
            showToast('تم استعادة البيانات بنجاح!', 'success');
            setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
            console.error('Restore failed:', err);
            showToast('فشل استعادة البيانات. الملف غير صالح.', 'error');
        }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };
  
  const handleResetApp = () => setIsConfirmResetOpen(true);

  const handleConfirmReset = () => {
    try {
        clearSnapshot();
        localStorage.clear();
        caches.keys().then(keys => keys.forEach(key => caches.delete(key)));
        showToast('تم إعادة تعيين التطبيق. سيتم تحديث الصفحة.', 'success');
        setTimeout(() => window.location.reload(), 2000);
    } catch (error) {
        console.error("Reset failed:", error);
        showToast("فشل إعادة التعيين.", 'error');
    }
    setIsConfirmResetOpen(false);
  };
  
  const handleInstall = () => {
    if (installPrompt) {
        installPrompt.prompt();
        installPrompt.userChoice.then((choiceResult: { outcome: string }) => {
            if (choiceResult.outcome === 'accepted') {
                showToast('تم تثبيت التطبيق بنجاح!', 'success');
            }
            setInstallPrompt(null);
        });
    }
  };

  const openIndexModal = (tab: IndexTab) => {
    setIndexInitialTab(tab);
    setIsIndexOpen(true);
  };

    const ai = useMemo(() => {
    if (isAiFeaturesEnabled && geminiApiKeys.length > 0) {
      const randomKey = geminiApiKeys[Math.floor(Math.random() * geminiApiKeys.length)];
      try {
        return new GoogleGenAI({ apiKey: randomKey });
      } catch(e) {
        console.error("Failed to initialize GoogleGenAI", e);
        return null;
      }
    }
    return null;
  }, [isAiFeaturesEnabled, geminiApiKeys]);

  const getPageTextContent = useCallback((page: number): string => {
    if (!allAyahsRef.current) return "";
    return allAyahsRef.current
      .filter(ayah => ayah.page === page)
      .map(ayah => ayah.text_emlaey)
      .join(' ');
  }, []);

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (coreDataStatus !== 'loaded') {
      showToast('بيانات القرآن لم تحمل بعد، يرجى الانتظار.', 'info');
      return;
    }
    setIsSearchLoading(true);
    setSearchResults(null);
  
    try {
      if (searchMode === 'traditional') {
        const query = searchQuery.trim();
        const normalize = (text: string) => text.replace(/[ًٌٍَُِْ~]/g, '');
        const normalizedQuery = normalize(query);
  
        const results: SearchResult[] = allAyahsRef.current
          .filter(ayah => normalize(ayah.text_emlaey).includes(normalizedQuery))
          .map(ayah => ({
            id: ayah.id,
            sura: ayah.sura_name_ar || '',
            verse: String(ayah.ayah_number),
            page: ayah.page,
            text: ayah.text,
          }));
        
        setSearchResults(results);
      } else if (searchMode === 'ai' && ai) {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `ابحث في القرآن الكريم عن آيات تتعلق بالموضوع التالي: "${searchQuery.trim()}". قدم قائمة شاملة ومستفيضة بجميع الآيات المتعلقة بالموضوع، بشكل كامل قدر الإمكان.`,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_ACADEMIC + " عند البحث، أرجع النتائج كقائمة JSON فقط. كل عنصر في القائمة يجب أن يحتوي على: sura (اسم السورة), verse (رقم الآية كنص), page (رقم الصفحة كرقم), text (نص الآية بالرسم العثماني الأصلي). لا تقم بإرجاع أي نص آخر خارج مصفوفة JSON.",
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            sura: { type: Type.STRING, description: "اسم السورة باللغة العربية، مثال: 'البقرة'" },
                            verse: { type: Type.STRING, description: "رقم الآية كنص، مثال: '255'" },
                            page: { type: Type.INTEGER, description: "رقم الصفحة التي توجد بها الآية" },
                            text: { type: Type.STRING, description: "نص الآية الكامل بالرسم العثماني" }
                        },
                        required: ["sura", "verse", "page", "text"]
                    }
                }
            }
        });
        
        let jsonStr = response.text.trim();
        if (jsonStr.startsWith('```json')) {
          jsonStr = jsonStr.slice(7, -3).trim();
        } else if (jsonStr.startsWith('```')) {
          jsonStr = jsonStr.slice(3, -3).trim();
        }
        
        const jsonResponse = JSON.parse(jsonStr);

        if (!Array.isArray(jsonResponse)) {
            console.error("AI search response is not an array:", jsonResponse);
            setSearchResults([]);
            return;
        }
        
        const matchedResults: SearchResult[] = jsonResponse
            .map((res: any) => {
                if (!res.sura || !res.verse || !res.page || !res.text) return null;

                // Strategy 1: Match by Sura name and Ayah number (Most Accurate)
                const normalizeSuraName = (name: string) => name.replace(/^سورة\s+/, '').trim();
                const normalizedSuraFromAI = normalizeSuraName(res.sura);
                const suraData = suraList.find(s => normalizeSuraName(s.name) === normalizedSuraFromAI);

                if (suraData) {
                    const ayahData = allAyahsRef.current.find(a => 
                        a.sura_number === suraData.id && 
                        String(a.ayah_number) === String(res.verse).trim()
                    );
                    if (ayahData) {
                        return {
                            id: ayahData.id,
                            sura: ayahData.sura_name_ar || res.sura,
                            verse: String(ayahData.ayah_number),
                            page: ayahData.page,
                            text: ayahData.text // Use our official Uthmani text for consistency
                        };
                    }
                }
                
                // Strategy 2: Match by Page Number + Verse Number (Very Reliable Fallback)
                const ayahDataByPage = allAyahsRef.current.find(a =>
                    a.page === res.page &&
                    String(a.ayah_number) === String(res.verse).trim()
                );

                if (ayahDataByPage) {
                    return {
                        id: ayahDataByPage.id,
                        sura: ayahDataByPage.sura_name_ar || res.sura,
                        verse: String(ayahDataByPage.ayah_number),
                        page: ayahDataByPage.page,
                        text: ayahDataByPage.text
                    };
                }

                // If no definitive match is found, discard the result to ensure consistent behavior.
                console.warn('Could not match AI search result:', res);
                return null;
            })
            .filter((result): result is SearchResult => result !== null);

        if (jsonResponse.length > 0 && matchedResults.length === 0) {
            showToast('تم العثور على نتائج، ولكن تعذرت مطابقتها بدقة.', 'info');
        }

        setSearchResults(matchedResults);
      } else {
        setSearchResults([]);
        if (searchMode === 'ai') {
          showToast("البحث الذكي غير مفعل. الرجاء تفعيله من الإعدادات.", "error");
        }
      }
    } catch (error) {
      console.error("Search failed:", error);
      showToast("حدث خطأ أثناء البحث", "error");
      setSearchResults([]);
    } finally {
      setIsSearchLoading(false);
    }
  }, [searchQuery, searchMode, ai, coreDataStatus, showToast, suraList]);

  const generateSearchResultsAsText = useCallback((): string => {
    if (!searchResults || searchResults.length === 0) return "";
    
    const title = `نتائج البحث عن: "${searchQuery}" (${searchMode === 'ai' ? 'بحث بالمعنى' : 'بحث دقيق'})`;
    const titleSeparator = '\n-------\n';
    const resultSeparator = '\n' + '—'.repeat(30) + '\n';
    
    const content = searchResults.map(result => 
        `﴿${result.text}﴾\n[${result.sura}: ${result.verse}] (صفحة ${result.page})`
    ).join(resultSeparator);
    
    return `${title}${titleSeparator}\n${content}`;
  }, [searchResults, searchQuery, searchMode]);

  const handleCopySearchResults = useCallback(async () => {
      const textToCopy = generateSearchResultsAsText();
      if (!textToCopy) return;
      try {
          await navigator.clipboard.writeText(textToCopy);
          showToast('تم نسخ نتائج البحث بنجاح', 'success');
      } catch (err) {
          showToast('فشل نسخ النتائج', 'error');
          console.error('Failed to copy search results: ', err);
      }
  }, [generateSearchResultsAsText, showToast]);

  const handleExportSearchResults = useCallback(() => {
      const textToExport = generateSearchResultsAsText();
      if (!textToExport) return;
      try {
          const blob = new Blob([textToExport], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          const date = new Date().toISOString().slice(0, 10);
          a.download = `نتائج-بحث-${date}.txt`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
      } catch (err) {
          showToast('فشل تصدير النتائج', 'error');
          console.error('Failed to export search results: ', err);
      }
  }, [generateSearchResultsAsText, showToast]);

  const handleClearSearchResults = useCallback(() => {
      setSearchResults(null);
      showToast('تم مسح نتائج البحث', 'info');
  }, [showToast]);

  const handleGetAiSummary = useCallback(async () => {
    if (!ai || !isAiFeaturesEnabled) return;
    setIsGeminiSummaryLoading(true);
    setGeminiSummary(null);
    try {
      const pageText = getPageTextContent(currentPage);
      if (!pageText) throw new Error("Could not retrieve page text.");

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `النص القرآني من الصفحة رقم ${currentPage} هو: "${pageText}". قم بتحليل هذا النص.`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION_ACADEMIC,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              central_message_and_meaning: { type: Type.STRING, description: "الرسالة المحورية والمعنى العام للصفحة في فقرة واحدة بليغة." },
              main_topics_map: { type: Type.ARRAY, items: { type: Type.STRING }, description: "خارطة للمواضيع الرئيسية التي تناولتها الصفحة في شكل قائمة نقطية موجزة." },
              practical_guidance: { type: Type.ARRAY, items: { type: Type.STRING }, description: "أبرز الهدايات العملية والإيمانية التي يمكن للمسلم تطبيقها في حياته، في شكل قائمة نقطية." }
            }
          }
        }
      });

      const jsonResponse = JSON.parse(response.text);
      setGeminiSummary(jsonResponse);
    } catch (error) {
      console.error("Error fetching AI summary:", error);
      setGeminiSummary({ error: "فشل في الحصول على الملخص. يرجى التحقق من اتصالك بالإنترنت ومفتاح API." });
    } finally {
      setIsGeminiSummaryLoading(false);
    }
  }, [ai, isAiFeaturesEnabled, currentPage, getPageTextContent]);

  const handleGetAiPageStudy = useCallback(async () => {
    if (!ai || !isAiFeaturesEnabled) return;
    setIsGeminiPageStudyLoading(true);
    setGeminiPageStudy(null);
    try {
        const pageText = getPageTextContent(currentPage);
        if (!pageText) throw new Error("Could not retrieve page text.");
        const suraName = currentSura?.name || '';

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `النص القرآني من الصفحة رقم ${currentPage} (سورة ${suraName}) هو: "${pageText}". قم بعمل دراسة تفصيلية شاملة لهذه الصفحة.`,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_ACADEMIC,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        context_and_revelation: {
                            type: Type.OBJECT, properties: {
                                thematic_connection: { type: Type.STRING, description: "الربط الموضوعي للصفحة بما قبلها وما بعدها." },
                                revelation_reasons: { type: Type.STRING, description: "أسباب النزول المتعلقة بآيات الصفحة إن وجدت، مع ذكر الآيات." }
                            }
                        },
                        thematic_and_narrative_analysis: {
                            type: Type.OBJECT, properties: {
                                detailed_topics: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, explanation: { type: Type.STRING } } }, description: "تفصيل المواضيع التي تناولتها الصفحة مع شرح موجز." },
                                stories_and_parables_analysis: { type: Type.STRING, description: "تحليل القصص والأمثال الواردة في الصفحة والدروس المستفادة منها." }
                            }
                        },
                        rulings_and_legislative_purposes: {
                            type: Type.OBJECT, properties: {
                                fiqh_rulings: { type: Type.ARRAY, items: { type: Type.STRING }, description: "الأحكام الفقهية والعقدية المستنبطة." },
                                legislative_benefits: { type: Type.ARRAY, items: { type: Type.STRING }, description: "الفوائد التشريعية والسياسية." }
                            }
                        },
                        major_tafsirs_summary: { type: Type.STRING, description: "خلاصة ما ورد في أمهات كتب التفسير (مثل الطبري، ابن كثير، القرطبي) حول آيات الصفحة." },
                        rhetorical_subtleties: { type: Type.ARRAY, items: { type: Type.STRING }, description: "أبرز اللطائف البلاغية والبيانية." },
                        contemplation_axes: {
                            type: Type.OBJECT, properties: {
                                questions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "محاور وأسئلة للتدبر والتفكر." }
                            }
                        }
                    }
                }
            }
        });
        const jsonResponse = JSON.parse(response.text);
        setGeminiPageStudy(jsonResponse);
    } catch (error) {
        console.error("Error fetching AI page study:", error);
        setGeminiPageStudy({ error: "فشل في الحصول على دراسة الصفحة. يرجى التحقق من اتصالك بالإنترنت ومفتاح API." });
    } finally {
        setIsGeminiPageStudyLoading(false);
    }
  }, [ai, isAiFeaturesEnabled, currentPage, getPageTextContent, currentSura]);

  const handleGetRiwayahComparison = useCallback(async () => {
    if (!ai || !isAiFeaturesEnabled) return;
    setIsRiwayahComparisonLoading(true);
    setRiwayahComparison(null);
    try {
        const pageText = getPageTextContent(currentPage);
        if (!pageText) throw new Error("Could not retrieve page text.");

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `النص القرآني من الصفحة ${currentPage} هو: "${pageText}". قارن بين روايتي حفص عن عاصم وورش عن نافع في هذه الصفحة.`,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_ACADEMIC + " ركز على الفروقات الأصولية والفرشية وأثرها على المعنى إن وجد. يجب أن تكون إجابتك دقيقة ومفصلة.",
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        systematic_differences: {
                            type: Type.ARRAY, items: { type: Type.OBJECT, properties: { rule_name: { type: Type.STRING }, explanation: { type: Type.STRING }, occurrences: { type: Type.ARRAY, items: { type: Type.STRING } } } }, description: "الفروقات الأصولية (القواعد العامة) مع شرحها والمواضع التي وردت فيها."
                        },
                        word_specific_differences: {
                            type: Type.ARRAY, items: {
                                type: Type.OBJECT, properties: {
                                    verse_number: { type: Type.STRING },
                                    word_in_script: { type: Type.STRING },
                                    hafs_reading: { type: Type.STRING },
                                    warsh_reading: { type: Type.STRING }
                                }
                            }, description: "جدول بالفروقات الفرشية (الكلمات المفردة)."
                        },
                        impact_on_meaning: {
                            type: Type.ARRAY, items: { type: Type.OBJECT, properties: { word_in_script: { type: Type.STRING }, explanation: { type: Type.STRING } } }, description: "شرح الأثر المترتب على المعنى التفسيري بسبب الاختلاف في القراءة، إن وجد."
                        },
                        verse_count_differences: { type: Type.STRING, description: "أي اختلاف في عد الآي أو الرسم المصحفي بين الروايتين في هذه الصفحة." }
                    }
                }
            }
        });
        const jsonResponse = JSON.parse(response.text);
        setRiwayahComparison(jsonResponse);
    } catch (error) {
        console.error("Error fetching riwayah comparison:", error);
        setRiwayahComparison({ error: "فشل في الحصول على المقارنة. يرجى التحقق من اتصالك بالإنترنت ومفتاح API." });
    } finally {
        setIsRiwayahComparisonLoading(false);
    }
  }, [ai, isAiFeaturesEnabled, currentPage, getPageTextContent]);

  const handleGetAiAyahStudy = useCallback(async (ayah: AyahData) => {
    if (!ai || !isAiFeaturesEnabled) return;
    setIsAiAyahStudyLoading(true);
    setAiAyahStudy(null);
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `النص القرآني هو: "${ayah.text_emlaey}" (سورة ${ayah.sura_name_ar}، الآية ${ayah.ayah_number}). قم بعمل دراسة تفصيلية لهذه الآية تحديداً.`,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_ACADEMIC,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        interpretation_and_explanation: {
                            type: Type.OBJECT, properties: {
                                overall_meaning_and_vocab: { type: Type.STRING, description: "المعنى الإجمالي للآية مع تحليل أبرز المفردات." },
                                revelation_reason: { type: Type.STRING, description: "سبب النزول الخاص بالآية إن وجد." },
                                interpreters_summary: { type: Type.STRING, description: "خلاصة موجزة لأقوال المفسرين حول الآية." }
                            }
                        },
                        rhetorical_and_grammatical_secrets: { type: Type.STRING, description: "الأسرار البلاغية والنحوية في الآية." },
                        derived_guidance_and_benefits: {
                            type: Type.OBJECT, properties: {
                                faith_benefits: { type: Type.ARRAY, items: { type: Type.STRING }, description: "فوائد إيمانية وعقدية." },
                                legislative_benefits: { type: Type.ARRAY, items: { type: Type.STRING }, description: "فوائد تشريعية وفقهية." },
                                behavioral_benefits: { type: Type.ARRAY, items: { type: Type.STRING }, description: "فوائد سلوكية وتربوية." }
                            }
                        },
                        contemplation_axes: {
                            type: Type.OBJECT, properties: {
                                questions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "أسئلة تدبرية حول الآية." },
                                message_to_the_heart: { type: Type.STRING, description: "رسالة الآية التي توجهها إلى قلب القارئ." },
                                supplication_and_action: {
                                    type: Type.OBJECT, properties: {
                                        supplication: { type: Type.STRING, description: "دعاء مستلهم من الآية." },
                                        action: { type: Type.STRING, description: "عمل مقترح يمكن القيام به بناءً على هداية الآية." }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
        const jsonResponse = JSON.parse(response.text);
        setAiAyahStudy(jsonResponse);
    } catch (error) {
        console.error("Error fetching AI ayah study:", error);
        setAiAyahStudy({ error: "فشل في الحصول على دراسة الآية." });
    } finally {
        setIsAiAyahStudyLoading(false);
    }
  }, [ai, isAiFeaturesEnabled]);

    const isFavorited = useCallback((type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number): Favorite | undefined => {
        return favorites.find(f =>
            f.type === type &&
            f.page === page &&
            f.feature === feature &&
            (type === 'page_feature' || f.ayahId === ayahId)
        );
    }, [favorites]);

    const handleToggleFavorite = useCallback((type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number, suraName?: string, ayahNumber?: number) => {
        const existingFavorite = isFavorited(type, page, feature, ayahId);
        let updatedFavorites;
        if (existingFavorite) {
            updatedFavorites = favorites.filter(f => f.id !== existingFavorite.id);
            showToast('تمت الإزالة من المفضلة');
        } else {
            let featureTitle = (featureTitles[feature] || 'ميزة').replace(/-/g, ' ');
            
            const isAiFeature = feature.startsWith('ai_') || feature === 'riwayah_comparison';

            if (isAiFeature) {
                featureTitle = featureTitle.replace('بالذكاء الاصطناعي', 'الذكي');
                if (ayahId && suraName && ayahNumber) {
                    featureTitle = `${featureTitle} : ${suraName} : ${ayahNumber}`;
                } else {
                    featureTitle = `${featureTitle} : الصفحة : ${page}`;
                }
            } else {
                if (ayahId && suraName && ayahNumber) {
                    featureTitle = `${featureTitle} - ${suraName} : ${ayahNumber}`;
                } else {
                    featureTitle = `${featureTitle} - صفحة ${page}`;
                }
            }

            const newFavorite: Favorite = {
                id: Date.now(),
                name: featureTitle,
                type,
                page,
                feature,
                ayahId,
                createdAt: new Date().toISOString(),
            };
            updatedFavorites = [...favorites, newFavorite];
            showToast('تمت الإضافة إلى المفضلة', 'success');
        }
        setFavorites(updatedFavorites);
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
        triggerHapticFeedback();
    }, [favorites, isFavorited, showToast]);

    const handleDeleteFavorite = useCallback((id: number) => {
        const updatedFavorites = favorites.filter(f => f.id !== id);
        setFavorites(updatedFavorites);
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
        showToast('تم حذف المفضلة');
    }, [favorites, showToast]);

    const handleNavigateToFavorite = useCallback((favorite: Favorite) => {
        setIsIndexOpen(false);
        setTimeout(() => {
            if (currentPage !== favorite.page) {
                setCurrentPage(favorite.page);
            }

            const isMobile = window.innerWidth < 900;

            if (isMobile) {
                if (favorite.type === 'ayah_feature' && favorite.ayahId) {
                    const ayah = allAyahsRef.current.find(a => a.id === favorite.ayahId);
                    if (ayah) {
                        handleAyahSelect(ayah, favorite.feature as DetailTab);
                    }
                } else {
                    handleFeatureSelect(favorite.feature);
                }
            } else { // Desktop logic
                if (favorite.type === 'ayah_feature' && favorite.ayahId) {
                    const ayah = allAyahsRef.current.find(a => a.id === favorite.ayahId);
                    if (ayah) {
                        const feature = favorite.feature as LocalDataFeature | 'tadabburat' | 'quran_text';
                        if (['tafsir_simple', 'tafsir_detailed', 'word_meanings', 'tajweed', 'translation_en', 'tadabburat', 'quran_text'].includes(feature)) {
                            setDesktopView(feature);
                            setScrollToAyahId(favorite.ayahId);
                        } else {
                            handleAyahSelect(ayah, favorite.feature as DetailTab);
                        }
                    }
                } else { // Page feature
                    if (favorite.feature === 'listen') {
                        if (!isPlaying) handlePlayPause();
                    } else {
                        setDesktopView(favorite.feature);
                    }
                }
            }
        }, 150);
    }, [currentPage, isPlaying, handlePlayPause, handleFeatureSelect, handleAyahSelect, setDesktopView]);
    
    const generateFeatureText = useCallback((feature: Feature, page: number): string => {
        const pageAyahs = allAyahsRef.current.filter(a => a.page === page) || [];
        const pageFawaed = fawaedDataRef.current?.find(p => p.page_number === page)?.content || [];

        const formatAyah = (a: AyahData) => `﴿${a.text}﴾ [${a.sura_name_ar}:${a.ayah_number}]`;
        const separator = '\n\n---\n\n';

        switch (feature) {
            case 'quran_text': return pageAyahs.map(a => formatAyah(a)).join('\n');
            case 'tafsir_simple': return pageAyahs.map(a => `${formatAyah(a)}\n\n${stripHtml(a.tabsit)}`).join(separator);
            case 'tafsir_detailed': return pageAyahs.map(a => `${formatAyah(a)}\n\n${stripHtml(a.tafseer_muhaqqaq)}`).join(separator);
            case 'word_meanings': return pageAyahs.filter(a => a.maani_kalimat?.length > 0).map(a => `${formatAyah(a)}\n\n${a.maani_kalimat.map(k => `- ${k.word}: ${k.meaning}`).join('\n')}`).join(separator);
            case 'tajweed': return pageAyahs.map(a => `${formatAyah(a)}\n\n${stripHtml(a.tajweed)}`).join(separator);
            case 'translation_en': return pageAyahs.map(a => `${a.text_emlaey} (${a.ayah_number})\n${a.text_en}`).join('\n\n');
            case 'page_benefits': return pageFawaed.map(f => `- ${stripHtml(f)}`).join('\n');
            case 'tadabburat': return pageAyahs.filter(a => a.tadabburat?.length > 0).map(a => `${formatAyah(a)}\n\n${a.tadabburat!.map(t => `- ${stripHtml(t.ar_note)} (${t.author})`).join('\n')}`).join(separator);
            case 'ai_summary': if (geminiSummary && !geminiSummary.error) return `الرسالة المحورية:\n${geminiSummary.central_message_and_meaning}\n\nالمواضيع الرئيسية:\n- ${geminiSummary.main_topics_map.join('\n- ')}\n\nالهدايات العملية:\n- ${geminiSummary.practical_guidance.join('\n- ')}`;
            case 'review':
                if (reviewResults.length > 0) {
                    const pageNumber = allAyahsRef.current.find(a => a.id === reviewResults[0].ayahId)?.page;
                    let exportContent = `مراجعة الحفظ - صفحة ${pageNumber || 'غير معروف'}\n`;
                    exportContent += `----------------------\n\n`;

                    exportContent += reviewResults.map((result, index) => {
                        const words = result.fullAyahText.split(' ');
                        const puzzleText = words.map((word, i) => result.hiddenWords.has(i) ? '---' : word).join(' ');
                        
                        const questionHeader = `--- سؤال ${index + 1}: ${result.suraName} - الآية ${result.ayahNumber} ---\n`;
                        const questionLine = `السؤال: ${puzzleText}\n`;
                        const wordsLine = `الكلمات: ${result.wordBank.map(w => w.word).join(', ')}\n`;
                        const answerStatusLine = `إجابتك: (${result.isCorrect ? 'صحيح' : 'خطأ'})\n`;
                        const correctAnswerLine = `الصحيح: ﴿${result.fullAyahText}﴾`;

                        return `${questionHeader}${questionLine}${wordsLine}${answerStatusLine}${correctAnswerLine}`;
                    }).join('\n\n====================\n\n');
                    
                    return exportContent;
                }
                return "لم تكتمل المراجعة بعد.";
            default: return "لا يوجد محتوى لهذه الميزة.";
        }
    }, [geminiSummary, reviewResults]);

    const handleCopyPageToClipboard = useCallback(async (feature: Feature, page: number) => {
        const title = `${(featureTitles[feature] || '').replace(/-/g, ' ')} - صفحة ${page}`;
        const content = generateFeatureText(feature, page);
        if (!content || content.startsWith("لا يوجد") || content.startsWith("لم تكتمل")) { showToast('لا يوجد محتوى للنسخ', 'info'); return; }
        const textToCopy = `${title}\n${'-'.repeat(title.length)}\n\n${content}`;
        try { await navigator.clipboard.writeText(textToCopy); showToast('تم نسخ المحتوى بنجاح', 'success'); } 
        catch (err) { showToast('فشل النسخ', 'error'); console.error('Failed to copy text: ', err); }
    }, [generateFeatureText, showToast]);
    
    const handleExportPageAsText = useCallback((feature: Feature, page: number) => {
        const title = `${(featureTitles[feature] || '').replace(/-/g, ' ')} - صفحة ${page}`;
        const content = generateFeatureText(feature, page);
        if (!content || content.startsWith("لا يوجد") || content.startsWith("لم تكتمل")) { showToast('لا يوجد محتوى للتصدير', 'info'); return; }
        const textToExport = `${title}\n${'-'.repeat(title.length)}\n\n${content}`;
        const blob = new Blob([textToExport], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `${featureTitles[feature]}-صفحة-${page}.txt`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    }, [generateFeatureText, showToast]);
    
    const getAyahDetailsAsText = useCallback((ayah: AyahData) => {
        const header = `خدمات الآية - ${ayah.sura_name_ar} : ${ayah.ayah_number}`;
        const ayahText = `﴿${ayah.text}﴾`;
        const separator = `\n----------------------`;
        
        let servicesText = '';
        servicesText += `\n\n--- التفسير الميسر ---\n${stripHtml(ayah.tabsit)}`;
        servicesText += `\n\n--- تفسير السعدي ---\n${stripHtml(ayah.tafseer_muhaqqaq)}`;
        if (ayah.maani_kalimat?.length > 0) {
            servicesText += `\n\n--- معاني الكلمات ---\n${ayah.maani_kalimat.map(k => `${k.word}: ${k.meaning}`).join('\n')}`;
        }
        if (ayah.tadabburat?.length > 0) {
            servicesText += `\n\n--- خواطر وتدبرات ---\n${ayah.tadabburat.map(t => `${stripHtml(t.ar_note)} (${t.author})`).join('\n')}`;
        }
    
        return `${header}\n${ayahText}\n${separator}${servicesText}`;
    }, []);

    const handleCopyAyahToClipboard = useCallback(async (ayah: AyahData | null) => {
        if (!ayah) return;
        try { await navigator.clipboard.writeText(getAyahDetailsAsText(ayah)); showToast('تم نسخ تفاصيل الآية بنجاح', 'success'); }
        catch (err) { showToast('فشل النسخ', 'error'); }
    }, [getAyahDetailsAsText, showToast]);

    const handleExportAyahAsText = useCallback((ayah: AyahData | null) => {
        if (!ayah) return;
        const textContent = getAyahDetailsAsText(ayah);
        const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `آية-${ayah.sura_name_ar}-${ayah.ayah_number}.txt`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    }, [getAyahDetailsAsText]);

    const handleShare = useCallback(async (shareData: { title: string, text: string }) => {
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(shareData.text);
                showToast('تم نسخ الرابط إلى الحافظة', 'success');
            }
        } catch (error) {
            console.error('Share failed:', error);
            try {
                await navigator.clipboard.writeText(shareData.text);
                showToast('تم نسخ الرابط إلى الحافظة', 'success');
            } catch (copyError) {
                showToast('فشل المشاركة والنسخ', 'error');
            }
        }
    }, [showToast]);

    const handleSharePage = useCallback((page: number) => {
        const text = `انظر إلى هذه الصفحة من القرآن الكريم (صفحة ${page}) في تطبيق النسخة:\n${window.location.href}`;
        handleShare({
            title: `صفحة ${page} من القرآن الكريم`,
            text: text,
        });
    }, [handleShare]);

    const handleShareAyah = useCallback((ayahData: AyahData | null) => {
        if (!ayahData) return;
        const text = `﴿${ayahData.text_emlaey}﴾ [${ayahData.sura_name_ar}:${ayahData.ayah_number}]\n\nتمت المشاركة من تطبيق النسخة.`;
        handleShare({
            title: `آية من سورة ${ayahData.sura_name_ar}`,
            text: text,
        });
    }, [handleShare]);
    
    const isDownloadCancelled = useRef(false);

    const handleStartOrResumeDownload = useCallback(async () => {
        if (!('serviceWorker' in navigator)) {
            showToast('متصفحك لا يدعم العمل دون اتصال.', 'error');
            return;
        }

        try {
          if (navigator.storage?.estimate) {
            const { quota = 0, usage = 0 } = await navigator.storage.estimate();
            const approxSpaceNeeded = allFilesToCache.length * 120 * 1024; // Approx 120KB per asset
            if (usage + approxSpaceNeeded > quota * 0.95) {
              showToast('قد لا تكفي مساحة التخزين للتنزيل الكامل.', 'error');
            }
          }
        } catch(e) {
          console.warn("Storage estimation failed", e);
        }
    
        try {
            const registration = await navigator.serviceWorker.ready;
            if (!registration || !registration.active) {
                showToast('عامل الخدمة غير نشط. حدّث الصفحة أو أعد فتح التطبيق.', 'error');
                return;
            }

            setDownloadStatus('preparing');
            setIsDownloadModalOpen(true);
            isDownloadCancelled.current = false;

            const cache = await caches.open(OFFLINE_CACHE_NAME);
            const cachedRequests = await cache.keys();
            const cachedUrls = new Set(cachedRequests.map(req => req.url));

            const urlsToDownload = allFilesToCache.filter(url => !cachedUrls.has(url));

            if (urlsToDownload.length === 0) {
                setDownloadStatus('complete');
                setIsDownloadModalOpen(false);
                showToast('جميع البيانات محملة بالفعل!', 'success');
                return;
            }

            setDownloadProgress({ current: cachedUrls.size, total: allFilesToCache.length });
            setDownloadStatus('downloading');

            const messageChannel = new MessageChannel();
            
            messageChannel.port1.onmessage = (event) => {
                const { type, payload } = event.data;
                 if (type === 'DOWNLOAD_STAGE_START') {
                    setDownloadStageName(payload.name);
                } else if (type === 'PROGRESS_UPDATE') {
                    setDownloadProgress(prev => ({ ...prev, current: cachedUrls.size + payload.successCount }));
                } else if (type === 'DOWNLOAD_COMPLETE') {
                    if (payload.errors.length > 0) {
                        console.error('Download completed with errors:', payload.errors);
                        showToast(`اكتمل التحميل مع ${payload.errors.length} أخطاء.`, 'error');
                        setDownloadStatus('paused');
                    } else {
                        showToast('اكتمل التحميل بنجاح!', 'success');
                        setDownloadStatus('complete');
                    }
                    setIsDownloadModalOpen(false);
                    setDownloadStageName('');
                } else if (type === 'DOWNLOAD_CANCELLED') {
                     showToast('تم إلغاء التحميل.', 'info');
                     setDownloadStatus('paused');
                     setIsDownloadModalOpen(false);
                     setDownloadStageName('');
                }
            };
            
            registration.active.postMessage({
                type: 'START_FULL_DOWNLOAD',
                payload: {
                    urlsToCache: urlsToDownload,
                    cacheName: OFFLINE_CACHE_NAME,
                }
            }, [messageChannel.port2]);

        } catch (error) {
            console.error('Failed to start download:', error);
            showToast('فشل بدء عملية التحميل.', 'error');
            setDownloadStatus('idle');
            setIsDownloadModalOpen(false);
        }
    }, [allFilesToCache, showToast]);

    const handleCancelDownload = useCallback(() => {
        if (navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({ type: 'CANCEL_DOWNLOAD' });
        }
        isDownloadCancelled.current = true; // تعيين العلم المحلي فوراً لإيقاف أي عمليات قادمة
    }, []);

    const handleStartFullDownloadFromWelcome = useCallback(() => {
      setSettingsInitialTab('data');
      setIsSettingsModalOpen(true);
      handleStartOrResumeDownload();
    }, [handleStartOrResumeDownload]);
    
    const handleSaveAndValidateApiKeys = useCallback(async (keysString: string) => {
        const keys = keysString.split('\n').map(k => k.trim()).filter(Boolean);
        
        setApiKeyValidationResults(keys.map(key => ({ key, status: 'validating', message: 'جاري التحقق...' })));

        const validationPromises = keys.map(async (key) => {
            try {
                const tempAi = new GoogleGenAI({ apiKey: key });
                await tempAi.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: "مرحبا",
                    config: { thinkingConfig: { thinkingBudget: 0 } }
                });
                return { key, status: 'valid' as const, message: 'صالح' };
            } catch (error: any) {
                console.error(`API Key validation error for key ending in ${key.slice(-4)}:`, error);
                let message = 'غير صالح';
                if (error.message?.includes('API key not valid')) {
                    message = 'مفتاح API غير صالح.';
                } else if (error.message?.includes('quota')) {
                    message = 'تم تجاوز الحصة.';
                }
                return { key, status: 'invalid' as const, message };
            }
        });

        const results = await Promise.all(validationPromises);
        setApiKeyValidationResults(results);

        const validKeys = results.filter(r => r.status === 'valid').map(r => r.key);

        if (validKeys.length > 0) {
            setGeminiApiKeys(validKeys);
            localStorage.setItem(GEMINI_API_KEYS_KEY, JSON.stringify(validKeys));
            setIsAiFeaturesEnabled(true);
            localStorage.setItem(AI_FEATURES_ENABLED_KEY, 'true');
            showToast('تم حفظ وتفعيل مفاتيح API بنجاح!', 'success');
            setTimeout(() => setIsApiKeyModalOpen(false), 1500);
        } else {
            showToast('لم يتم العثور على مفتاح صالح. لم يتم تفعيل الميزات الذكية.', 'error');
            setGeminiApiKeys([]);
            localStorage.setItem(GEMINI_API_KEYS_KEY, '[]');
            setIsAiFeaturesEnabled(false);
            localStorage.setItem(AI_FEATURES_ENABLED_KEY, 'false');
        }
    }, [showToast]);
    
    const handleCompleteWelcomeWizard = useCallback((settings: any, startDownload: boolean) => {
      setTheme(settings.theme);
      selectRiwayah(settings.riwayah);
      if (settings.riwayah === 'hafs') {
        handleDefaultHafsReciterChange(settings.reciterId);
      } else {
        handleDefaultWarshReciterChange(settings.reciterId);
      }
      handleSwipeDirectionChange(settings.swipeDirection);
      handleKeepAwakeChange(settings.keepAwake);

      if (settings.apiKey) {
        const keys = settings.apiKey.split('\n').map((k: string) => k.trim()).filter(Boolean);
        if (keys.length > 0) {
          localStorage.setItem(GEMINI_API_KEYS_KEY, JSON.stringify(keys));
          setGeminiApiKeys(keys);
          localStorage.setItem(AI_FEATURES_ENABLED_KEY, 'true');
          setIsAiFeaturesEnabled(true);
        }
      }
      
      setIsWelcomeModalOpen(false);
      localStorage.setItem('quran_welcome_seen_v3', 'true');
      
      if (startDownload) {
        handleStartFullDownloadFromWelcome();
      }
    }, [selectRiwayah, handleDefaultHafsReciterChange, handleDefaultWarshReciterChange, handleSwipeDirectionChange, handleKeepAwakeChange, handleStartFullDownloadFromWelcome]);

    const handleDeleteCache = () => setIsConfirmDeleteCacheOpen(true);
    const handleConfirmDeleteCache = async () => {
        setIsConfirmDeleteCacheOpen(false);
        try {
            await caches.delete(OFFLINE_CACHE_NAME);
            await initializeDownloadState(); // Re-check state
            showToast('تم حذف البيانات المحملة بنجاح.', 'success');
        } catch (error) {
            console.error("Failed to delete cache", error);
            showToast('فشل حذف البيانات المحملة.', 'error');
        }
    };
    const handleCloseConfirmDeleteCache = () => setIsConfirmDeleteCacheOpen(false);

    const handleOpenAboutFromSettings = () => { setIsSettingsModalOpen(false); setIsAboutModalOpen(true); };
    const handleOpenPrivacyPolicyFromSettings = () => { setIsSettingsModalOpen(false); setIsPrivacyPolicyModalOpen(true); };
    const handleOpenAiLicense = () => { setIsSettingsModalOpen(false); setIsAiLicenseModalOpen(true); };
    const handleOpenFeedbackModal = () => { setIsSettingsModalOpen(false); setIsFeedbackModalOpen(true); };

    const handleReviewComplete = (results: ReviewResultData[]) => {
      setReviewResults(results);
    };
  
    const handleReviewRestart = () => {
      setReviewResults([]);
    };

    const getModalState = (): SessionSnapshot['modal'] => {
        if (isAyahDetailModalOpen) return 'ayah';
        if (isReviewModalOpen) return 'review';
        if (isLocalDataModalOpen) return 'local_data';
        if (isFawaedModalOpen) return 'fawaed';
        if (isTadabburatModalOpen) return 'tadabburat';
        if (isQuranTextModalOpen) return 'quran_text';
        if (isGeminiSummaryModalOpen) return 'gemini_summary';
        if (isGeminiPageStudyModalOpen) return 'gemini_page_study';
        if (isRiwayahComparisonModalOpen) return 'riwayah_comparison';
        if (isFeaturesModalOpen) return 'features';
        if (isNotesModalOpen) return 'notes';
        return 'none';
    };

    const getGeminiModalType = (): SessionSnapshot['geminiModalType'] | undefined => {
        if (isGeminiSummaryModalOpen) return 'summary';
        if (isGeminiPageStudyModalOpen) return 'study';
        if (isRiwayahComparisonModalOpen) return 'riwayah_comparison';
        return undefined;
    };

    useEffect(() => {
        const snapshot: Partial<SessionSnapshot> = {
            page: currentPage,
            desktopView,
            modal: getModalState(),
            ayahId: isAyahDetailModalOpen ? selectedAyah?.id : undefined,
            activeTab: isAyahDetailModalOpen ? activeAyahTab : undefined,
            scroll: { page: pageScrollTop, ayahHeader: ayahHeaderScrollTop, ayahContent: ayahContentScrollTop },
            audio: { rate: playbackRate },
            review: { state: reviewResults.length > 0 ? 'results' : 'idle', results: reviewResults },
            selectedLocalFeature: isLocalDataModalOpen ? selectedLocalFeature : undefined,
            geminiModalType: getGeminiModalType(),
        };
        saveSnapshot(snapshot);
    }, [
        currentPage, desktopView, isAyahDetailModalOpen, isReviewModalOpen, isLocalDataModalOpen,
        isFawaedModalOpen, isTadabburatModalOpen, isQuranTextModalOpen, isGeminiSummaryModalOpen,
        isGeminiPageStudyModalOpen, isRiwayahComparisonModalOpen, isFeaturesModalOpen, isNotesModalOpen,
        selectedAyah, activeAyahTab, pageScrollTop, ayahHeaderScrollTop, ayahContentScrollTop,
        playbackRate, reviewResults, selectedLocalFeature,
    ]);
    
    const hasRestoredSession = useRef(false);
    useEffect(() => {
        if (hasRestoredSession.current || coreDataStatus !== 'loaded' || isWelcomeModalOpen) return;
        if (initialSnapshot) {
            hasRestoredSession.current = true;
            const { ayahId, activeTab, modal, review, selectedLocalFeature } = initialSnapshot;
            if (review?.state === 'results' && review.results) setReviewResults(review.results);
            if (selectedLocalFeature) setSelectedLocalFeature(selectedLocalFeature as LocalDataFeature);
            if (ayahId) {
                const ayahToRestore = allAyahsRef.current.find(a => a.id === ayahId);
                if (ayahToRestore) {
                    setSelectedAyah(ayahToRestore);
                    if (activeTab) { setInitialAyahDetailTab(activeTab as DetailTab); setActiveAyahTab(activeTab as DetailTab); }
                }
            }
            setTimeout(() => {
                switch(modal) {
                    case 'ayah': if (ayahId) setIsAyahDetailModalOpen(true); break;
                    case 'review': setIsReviewModalOpen(true); break;
                    case 'local_data': if (selectedLocalFeature) setIsLocalDataModalOpen(true); break;
                    case 'fawaed': setIsFawaedModalOpen(true); break;
                    case 'tadabburat': setIsTadabburatModalOpen(true); break;
                    case 'quran_text': setIsQuranTextModalOpen(true); break;
                    case 'gemini_summary': if (isAiFeaturesEnabled) { setIsGeminiSummaryModalOpen(true); handleGetAiSummary(); } break;
                    case 'gemini_page_study': if (isAiFeaturesEnabled) { setIsGeminiPageStudyModalOpen(true); handleGetAiPageStudy(); } break;
                    case 'riwayah_comparison': if (isAiFeaturesEnabled) { setIsRiwayahComparisonModalOpen(true); handleGetRiwayahComparison(); } break;
                    case 'features': setIsFeaturesModalOpen(true); break;
                    case 'notes': setIsNotesModalOpen(true); break;
                }
            }, 100);
        }
    }, [coreDataStatus, isWelcomeModalOpen, initialSnapshot, isAiFeaturesEnabled, handleGetAiSummary, handleGetAiPageStudy, handleGetRiwayahComparison]);


    return {
        suraList, theme, setTheme, currentPage, setCurrentPage, isLoading, setIsLoading, hasError, setHasError,
        isIndexOpen, setIsIndexOpen, indexInitialTab, isGoToModalOpen, setIsGoToModalOpen,
        isGoToJuzModalOpen, setIsGoToJuzModalOpen, bookmarks, notes, favorites, toast, showToast, bigToast,
        currentSura, currentJuz, isFeaturesModalOpen, setIsFeaturesModalOpen, isAudioPlayerOpen, setIsAudioPlayerOpen,
        isContinuousPlay, setIsContinuousPlay, isPlaying, setIsPlaying, audioRef, selectedReciter,
        repeatState, setRepeatState, isRepeatModalOpen, setIsRepeatModalOpen, playbackRate, setPlaybackRate,
        sleepTimer, isMoreOptionsOpen, setIsMoreOptionsOpen, isReciterModalOpen, setIsReciterModalOpen,
        isLocalDataModalOpen, setIsLocalDataModalOpen, isQuranTextModalOpen, setIsQuranTextModalOpen,
        selectedLocalFeature, setSelectedLocalFeature, objectiveSura, setObjectiveSura, isFawaedModalOpen,
        setIsFawaedModalOpen, isTadabburatModalOpen, setIsTadabburatModalOpen, isSettingsModalOpen, setIsSettingsModalOpen, settingsInitialTab, setSettingsInitialTab,
        isAboutModalOpen, setIsAboutModalOpen, isPrivacyPolicyModalOpen, setIsPrivacyPolicyModalOpen, isAiLicenseModalOpen, setIsAiLicenseModalOpen, isFeedbackModalOpen, setIsFeedbackModalOpen, isNotesModalOpen, setIsNotesModalOpen, noteToEdit, setNoteToEdit,
        isConfirmResetOpen, setIsConfirmResetOpen, isWelcomeModalOpen, isReviewModalOpen, setIsReviewModalOpen,
        reviewResults, setReviewResults, isSearchModalOpen, setIsSearchModalOpen, searchQuery, setSearchQuery,
        isSearchLoading, searchResults, searchMode, setSearchMode, isAyahDetailModalOpen, setIsAyahDetailModalOpen,
        selectedAyah, setSelectedAyah, initialAyahDetailTab, scrollToAyahId, setScrollToAyahId,
        isAiFeaturesEnabled, setIsAiFeaturesEnabled, geminiApiKeys, isApiKeyModalOpen, setIsApiKeyModalOpen,
        apiKeyValidationResults, isGeminiSummaryModalOpen, setIsGeminiSummaryModalOpen, geminiSummary,
        isGeminiSummaryLoading, aiAyahStudy, isAiAyahStudyLoading, isGeminiPageStudyModalOpen,
        setIsGeminiPageStudyModalOpen, geminiPageStudy, isGeminiPageStudyLoading, isRiwayahComparisonModalOpen,
        setIsRiwayahComparisonModalOpen, riwayahComparison, setRiwayahComparison, isRiwayahComparisonLoading,
        riwayah, isRiwayahChanging, swipeDirection, isKeepAwake, isPreloadingEnabled, isGutterShadowHidden,
        showMobileNavLabels, isFooterFrameEnabled, isFullScreenEnabled, isFullScreenActive, isFocusModeActive,
        isFocusModeEnabled, isFooterVisible, installPrompt, defaultWarshReciterId, defaultHafsReciterId,
        downloadStatus, isDownloadModalOpen, downloadProgress, isConfirmDeleteCacheOpen,
        resolvedImageUrl, colorGuideImageUrl, coreDataStatus, audioUrl, reciters, reciters_warsh, reciters_hafs, isFirstAyah, isLastAyah,
        pageAyahs: useMemo(() => allAyahsRef.current.filter(a => a.page === currentPage), [currentPage, coreDataStatus]),
        pageFawaed: useMemo(() => fawaedDataRef.current?.find(p => p.page_number === currentPage)?.content || [], [currentPage, coreDataStatus]),
        downloadStageName, downloadFileProgress, allFilesToCache,
        goToPreviousPage, goToNextPage, handleNavigate, handleGoToPageFromModal, handleGoToJuzFromModal,
        isPageBookmarked, handleToggleBookmark, handleDeleteBookmark, handleRenameBookmark, handleAddNote, handleAddTadabburAsNote,
        handleUpdateNote, handleDeleteNote, handleShowObjective, handleAyahSelect, handleNavigateToPageServiceFromAyah,
        handleFeatureSelect, handleReturnToFeatures, handleReturnToFeaturesFromModal, handleNextAyah, handlePrevAyah,
        handleSelectReciter, handlePlayPause, handleAudioError, handleSetRepeat, handleAudioEnded,
        handlePlaybackRateChange, handleSetSleepTimer, onToggleReciterModal, handleGoToSuraIndexFromPlayer,
        selectRiwayah, toggleRiwayah, toggleTheme, handleSwipeDirectionChange, handleKeepAwakeChange,
        handlePreloadingChange, handleGutterShadowChange, handleShowMobileNavLabelsChange, handleFooterVisibleChange,
        handleFooterFrameChange, handleFullScreenEnabledChange, handleFocusModeEnabledChange, handleAiFeaturesChange,
        handleManageApiKeys, toggleFullScreen, toggleFocusMode, handleDefaultWarshReciterChange,
        handleDefaultHafsReciterChange, handleBackup, handleRestore, handleResetApp, handleConfirmReset,
        handleInstall, handleStartOrResumeDownload, handleCancelDownload,
        handleCompleteWelcomeWizard,
        handleSaveAndValidateApiKeys, handleSearch, handleImageRetry: () => setRetryKey(k => k + 1),
        openIndexModal, handleOpenAboutFromSettings, handleOpenPrivacyPolicyFromSettings, handleOpenAiLicense, handleOpenFeedbackModal,
        isFavorited, handleToggleFavorite, handleNavigateToFavorite, handleDeleteFavorite,
        handleCopyAyahToClipboard, handleCopyPageToClipboard, handleExportPageAsText, handleExportAyahAsText,
        handleGetAiSummary, handleGetAiPageStudy, handleGetRiwayahComparison, handleGetAiAyahStudy,
        handleDeleteCache,
        handleConfirmDeleteCache, handleCloseConfirmDeleteCache,
        initialScroll,
        pageScrollTop,
        setPageScrollTop,
        ayahHeaderScrollTop,
        setAyahHeaderScrollTop,
        ayahContentScrollTop,
        setAyahContentScrollTop,
        activeAyahTab,
        setActiveAyahTab,
        handleReviewComplete,
        handleReviewRestart,
        handleSharePage,
        handleShareAyah,
        desktopView,
        setDesktopView,
        handleCopySearchResults,
        handleExportSearchResults,
        handleClearSearchResults,
    };
};