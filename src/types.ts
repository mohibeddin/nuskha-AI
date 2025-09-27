/**
 * @file src/types.ts
 * @description يحتوي هذا الملف على جميع تعريفات الأنواع (Types) والواجهات (Interfaces)
 * المستخدمة في أنحاء التطبيق لضمان سلامة الأنواع وتوثيق بنية البيانات.
 */

// --- بنية بيانات القرآن الأساسية ---

/**
 * @interface Sura
 * @description يمثل بنية بيانات السورة القرآنية.
 */
export interface Sura {
    id: number;                 // رقم السورة
    name: string;               // اسم السورة
    page: number;               // رقم الصفحة التي تبدأ فيها السورة
    ayahs: number;              // عدد آيات السورة
    objective?: string;         // مقاصد السورة (اختياري)
    revelation_place?: 'مكية' | 'مدنية'; // مكان النزول (اختياري)
    has_sajda?: boolean;        // هل تحتوي السورة على سجدة (اختياري)
    sajda_page?: number;        // رقم صفحة السجدة (اختياري)
}

/**
 * @interface Juz
 * @description يمثل بنية بيانات الجزء القرآني.
 */
export interface Juz {
    id: number;                 // رقم الجزء
    page: number;               // رقم الصفحة التي يبدأ فيها الجزء
}

// --- بيانات المستخدم ---

/**
 * @interface Bookmark
 * @description يمثل بنية بيانات العلامة المرجعية التي يحفظها المستخدم.
 */
export interface Bookmark {
    id: number;                 // معرّف فريد للعلامة (عادة timestamp)
    page: number;               // رقم الصفحة المحفوظة
    name: string;               // اسم العلامة الذي يضعه المستخدم
}

/**
 * @interface Note
 * @description يمثل بنية بيانات الخاطرة أو الملاحظة التي يدونها المستخدم.
 */
export interface Note {
    id: number;                 // معرّف فريد للخاطرة
    page: number;               // رقم الصفحة المرتبطة بالخاطرة
    suraName: string;           // اسم السورة المرتبطة بالصفحة
    content: string;            // محتوى الخاطرة
    createdAt: string;          // تاريخ إنشاء الخاطرة (ISO string)
}

/**
 * @interface Favorite
 * @description يمثل بنية بيانات عنصر مفضل للمستخدم (خدمة لصفحة أو آية).
 */
export interface Favorite {
  id: number;                   // معرّف فريد للمفضلة
  name: string;                 // اسم وصفي للمفضلة
  type: FavoriteType;           // نوع المفضلة (صفحة أو آية)
  page: number;                 // رقم الصفحة المرتبطة
  feature: Favoriteable;        // الخدمة المحفوظة كمفضلة
  ayahId?: number;              // معرّف الآية (إذا كانت المفضلة خاصة بآية)
  createdAt: string;            // تاريخ الإضافة
}

// --- أنواع الإعدادات والتفضيلات ---

/**
 * @type RepeatState
 * @description يمثل حالة تكرار تلاوة الصفحة.
 * - 'off': التكرار متوقف.
 * - 'indefinite': تكرار لا نهائي.
 * - 'count': تكرار لعدد محدد من المرات.
 */
export type RepeatState = { mode: 'off' | 'indefinite' | 'count'; count: number; remaining: number };

/**
 * @type SwipeDirection
 * @description يمثل اتجاه تقليب الصفحات.
 */
export type SwipeDirection = 'horizontal' | 'vertical';

/**
 * @type Theme
 * @description يمثل السمة البصرية للتطبيق.
 */
export type Theme = 'light' | 'dark';

/**
 * @type Riwayah
 * @description يمثل الرواية القرآنية المستخدمة.
 */
export type Riwayah = 'warsh' | 'hafs';

// --- أنواع الواجهات والتنقل ---

/**
 * @type IndexTab
 * @description يمثل التبويب النشط في نافذة الفهرس.
 */
export type IndexTab = 'suras' | 'juzs' | 'favorites' | 'bookmarks';

/**
 * @type SearchMode
 * @description يمثل نمط البحث المستخدم (تقليدي أو ذكاء اصطناعي).
 */
export type SearchMode = 'traditional' | 'ai';

/**
 * @type Feature
 * @description يمثل جميع الخدمات والميزات المتاحة في التطبيق.
 */
export type Feature = 
    // ميزات البيانات المحلية الموثوقة من ملف JSON
    'tafsir_simple' | 'tafsir_detailed' | 'word_meanings' | 'tajweed' | 'translation_en' |
    // ميزات مركبة
    'page_benefits' | 'tadabburat' | 'quran_text' |
    // ميزات الذكاء الاصطناعي
    'ai_summary' | 'ai_ayah_study' | 'ai_page_study' | 'riwayah_comparison' |
    // ميزات عامة
    'listen' | 'toggle_riwayah' | 'review';

/**
 * @type LocalDataFeature
 * @description يمثل مجموعة فرعية من الميزات التي تعتمد على ملف البيانات المحلي.
 */
export type LocalDataFeature = 'tafsir_simple' | 'tafsir_detailed' | 'word_meanings' | 'tajweed' | 'translation_en';

/**
 * @type DetailTab
 * @description يمثل التبويب النشط في نافذة تفاصيل الآية.
 */
export type DetailTab = 'tafsir_simple' | 'word_meanings' | 'tafsir_detailed' | 'tajweed' | 'translation_en' | 'tadabburat' | 'ai_ayah_study';

/**
 * @type ToastType
 * @description يمثل نوع التنبيه (Toast) الذي سيظهر للمستخدم.
 */
export type ToastType = 'info' | 'success' | 'error';

/**
 * @type DownloadStatus
 * @description يمثل حالة عملية تحميل البيانات للاستخدام دون اتصال.
 */
export type DownloadStatus = 'idle' | 'preparing' | 'downloading' | 'paused' | 'complete';

// --- أنواع المفضلة ---

/**
 * @type FavoriteType
 * @description يحدد ما إذا كانت المفضلة مرتبطة بصفحة كاملة أو بآية محددة.
 */
export type FavoriteType = 'page_feature' | 'ayah_feature';

/**
 * @type Favoriteable
 * @description يمثل مجموعة الميزات التي يمكن إضافتها إلى المفضلة.
 */
export type Favoriteable = Feature | 'page_benefits' | 'tadabburat';


// --- أنواع أخرى ---

/**
 * @interface SearchResult
 * @description يمثل بنية بيانات نتيجة البحث في القرآن.
 */
export interface SearchResult {
    id: number;                 // معرّف الآية الفريد
    sura: string;               // اسم السورة
    verse: string;              // رقم الآية
    page: number;               // رقم الصفحة
    text: string;               // نص الآية
}