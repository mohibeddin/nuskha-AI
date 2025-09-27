/**
 * @file src/constants.ts
 * @description يحتوي هذا الملف على الثوابت والمتغيرات العامة المستخدمة في جميع أنحاء التطبيق.
 * هذا يسهل إدارة القيم التي لا تتغير ويمنع تكرارها في الكود.
 */

import type { Sura, Juz } from './types';

/**
 * @const suraList
 * @description قائمة بجميع سور القرآن الكريم مع بياناتها الأساسية.
 */
export const suraList: Sura[] = [
    { id: 1, name: "الفاتحة", page: 1, ayahs: 7 },
    { id: 2, name: "البقرة", page: 2, ayahs: 286 },
    { id: 3, name: "آل عمران", page: 50, ayahs: 200 },
    { id: 4, name: "النساء", page: 77, ayahs: 176 },
    { id: 5, name: "المائدة", page: 106, ayahs: 120 },
    { id: 6, name: "الأنعام", page: 128, ayahs: 165 },
    { id: 7, name: "الأعراف", page: 151, ayahs: 206 },
    { id: 8, name: "الأنفال", page: 177, ayahs: 75 },
    { id: 9, name: "التوبة", page: 187, ayahs: 129 },
    { id: 10, name: "يونس", page: 208, ayahs: 109 },
    { id: 11, name: "هود", page: 221, ayahs: 123 },
    { id: 12, name: "يوسف", page: 235, ayahs: 111 },
    { id: 13, name: "الرعد", page: 249, ayahs: 43 },
    { id: 14, name: "ابراهيم", page: 255, ayahs: 52 },
    { id: 15, name: "الحجر", page: 262, ayahs: 99 },
    { id: 16, name: "النحل", page: 267, ayahs: 128 },
    { id: 17, name: "الإسراء", page: 282, ayahs: 111 },
    { id: 18, name: "الكهف", page: 293, ayahs: 110 },
    { id: 19, name: "مريم", page: 305, ayahs: 98 },
    { id: 20, name: "طه", page: 312, ayahs: 135 },
    { id: 21, name: "الأنبياء", page: 322, ayahs: 112 },
    { id: 22, name: "الحج", page: 332, ayahs: 78 },
    { id: 23, name: "المؤمنون", page: 342, ayahs: 118 },
    { id: 24, name: "النور", page: 350, ayahs: 64 },
    { id: 25, name: "الفرقان", page: 359, ayahs: 77 },
    { id: 26, name: "الشعراء", page: 367, ayahs: 227 },
    { id: 27, name: "النمل", page: 377, ayahs: 93 },
    { id: 28, name: "القصص", page: 385, ayahs: 88 },
    { id: 29, name: "العنكبوت", page: 396, ayahs: 69 },
    { id: 30, name: "الروم", page: 404, ayahs: 60 },
    { id: 31, name: "لقمان", page: 411, ayahs: 34 },
    { id: 32, name: "السجدة", page: 415, ayahs: 30 },
    { id: 33, name: "الأحزاب", page: 418, ayahs: 73 },
    { id: 34, name: "سبأ", page: 428, ayahs: 54 },
    { id: 35, name: "فاطر", page: 434, ayahs: 45 },
    { id: 36, name: "يس", page: 440, ayahs: 83 },
    { id: 37, name: "الصافات", page: 446, ayahs: 182 },
    { id: 38, name: "ص", page: 453, ayahs: 88 },
    { id: 39, name: "الزمر", page: 458, ayahs: 75 },
    { id: 40, name: "غافر", page: 467, ayahs: 85 },
    { id: 41, name: "فصلت", page: 477, ayahs: 54 },
    { id: 42, name: "الشورى", page: 483, ayahs: 53 },
    { id: 43, name: "الزخرف", page: 489, ayahs: 89 },
    { id: 44, name: "الدخان", page: 496, ayahs: 59 },
    { id: 45, name: "الجاثية", page: 499, ayahs: 37 },
    { id: 46, name: "الأحقاف", page: 502, ayahs: 35 },
    { id: 47, name: "محمد", page: 507, ayahs: 38 },
    { id: 48, name: "الفتح", page: 511, ayahs: 29 },
    { id: 49, name: "الحجرات", page: 515, ayahs: 18 },
    { id: 50, name: "ق", page: 518, ayahs: 45 },
    { id: 51, name: "الذاريات", page: 520, ayahs: 60 },
    { id: 52, name: "الطور", page: 523, ayahs: 49 },
    { id: 53, name: "النجم", page: 526, ayahs: 62 },
    { id: 54, name: "القمر", page: 528, ayahs: 55 },
    { id: 55, name: "الرحمن", page: 531, ayahs: 78 },
    { id: 56, name: "الواقعة", page: 534, ayahs: 96 },
    { id: 57, name: "الحديد", page: 537, ayahs: 29 },
    { id: 58, name: "المجادلة", page: 542, ayahs: 22 },
    { id: 59, name: "الحشر", page: 545, ayahs: 24 },
    { id: 60, name: "الممتحنة", page: 549, ayahs: 13 },
    { id: 61, name: "الصف", page: 551, ayahs: 14 },
    { id: 62, name: "الجمعة", page: 553, ayahs: 11 },
    { id: 63, name: "المنافقون", page: 554, ayahs: 11 },
    { id: 64, name: "التغابن", page: 556, ayahs: 18 },
    { id: 65, name: "الطلاق", page: 558, ayahs: 12 },
    { id: 66, name: "التحريم", page: 560, ayahs: 12 },
    { id: 67, name: "الملك", page: 562, ayahs: 30 },
    { id: 68, name: "القلم", page: 564, ayahs: 52 },
    { id: 69, name: "الحاقة", page: 566, ayahs: 52 },
    { id: 70, name: "المعارج", page: 568, ayahs: 44 },
    { id: 71, name: "نوح", page: 570, ayahs: 28 },
    { id: 72, name: "الجن", page: 572, ayahs: 28 },
    { id: 73, name: "المزمل", page: 574, ayahs: 20 },
    { id: 74, name: "المدثر", page: 575, ayahs: 56 },
    { id: 75, name: "القيامة", page: 577, ayahs: 40 },
    { id: 76, name: "الانسان", page: 578, ayahs: 31 },
    { id: 77, name: "المرسلات", page: 580, ayahs: 50 },
    { id: 78, name: "النبأ", page: 582, ayahs: 40 },
    { id: 79, name: "النازعات", page: 583, ayahs: 46 },
    { id: 80, name: "عبس", page: 585, ayahs: 42 },
    { id: 81, name: "التكوير", page: 586, ayahs: 29 },
    { id: 82, name: "الإنفطار", page: 587, ayahs: 19 },
    { id: 83, name: "المطففين", page: 587, ayahs: 36 },
    { id: 84, name: "الإنشقاق", page: 589, ayahs: 25 },
    { id: 85, name: "البروج", page: 590, ayahs: 22 },
    { id: 86, name: "الطارق", page: 591, ayahs: 17 },
    { id: 87, name: "الأعلى", page: 591, ayahs: 19 },
    { id: 88, name: "الغاشية", page: 592, ayahs: 26 },
    { id: 89, name: "الفجر", page: 593, ayahs: 30 },
    { id: 90, name: "البلد", page: 594, ayahs: 20 },
    { id: 91, name: "الشمس", page: 595, ayahs: 15 },
    { id: 92, name: "الليل", page: 595, ayahs: 21 },
    { id: 93, name: "الضحى", page: 596, ayahs: 11 },
    { id: 94, name: "الشرح", page: 596, ayahs: 8 },
    { id: 95, name: "التين", page: 597, ayahs: 8 },
    { id: 96, name: "العلق", page: 597, ayahs: 19 },
    { id: 97, name: "القدر", page: 598, ayahs: 5 },
    { id: 98, "name": "البينة", "page": 598, "ayahs": 8 },
    { id: 99, "name": "الزلزلة", "page": 599, "ayahs": 8 },
    { id: 100, "name": "العاديات", "page": 599, "ayahs": 11 },
    { id: 101, "name": "القارعة", "page": 600, "ayahs": 11 },
    { id: 102, "name": "التكاثر", "page": 600, "ayahs": 8 },
    { id: 103, "name": "العصر", "page": 601, "ayahs": 3 },
    { id: 104, "name": "الهمزة", "page": 601, "ayahs": 9 },
    { id: 105, "name": "الفيل", "page": 601, "ayahs": 5 },
    { id: 106, "name": "قريش", "page": 602, "ayahs": 4 },
    { id: 107, "name": "الماعون", "page": 602, "ayahs": 7 },
    { id: 108, "name": "الكوثر", "page": 602, "ayahs": 3 },
    { id: 109, "name": "الكافرون", "page": 603, "ayahs": 6 },
    { id: 110, "name": "النصر", "page": 603, "ayahs": 3 },
    { id: 111, "name": "المسد", "page": 603, "ayahs": 5 },
    { id: 112, "name": "الإخلاص", "page": 604, "ayahs": 4 },
    { id: 113, "name": "الفلق", "page": 604, "ayahs": 5 },
    { id: 114, "name": "الناس", "page": 604, "ayahs": 6 }
];

/**
 * @const juzList
 * @description قائمة بأجزاء القرآن الكريم مع أرقام صفحات البداية لكل جزء.
 */
export const juzList: Juz[] = [
    { id: 1, page: 1 }, { id: 2, page: 22 }, { id: 3, page: 42 }, { id: 4, page: 62 }, { id: 5, page: 82 },
    { id: 6, page: 102 }, { id: 7, page: 121 }, { id: 8, page: 142 }, { id: 9, page: 162 }, { id: 10, page: 182 },
    { id: 11, page: 202 }, { id: 12, page: 222 }, { id: 13, page: 242 }, { id: 14, page: 262 }, { id: 15, page: 282 },
    { id: 16, page: 302 }, { id: 17, page: 322 }, { id: 18, page: 342 }, { id: 19, page: 362 }, { id: 20, page: 382 },
    { id: 21, page: 402 }, { id: 22, page: 422 }, { id: 23, page: 442 }, { id: 24, page: 462 }, { id: 25, page: 482 },
    { id: 26, page: 502 }, { id: 27, page: 522 }, { id: 28, page: 542 }, { id: 29, page: 562 }, { id: 30, page: 582 }
];

// --- ثوابت عامة ---

/**
 * @const TOTAL_PAGES
 * @description العدد الإجمالي لصفحات المصحف.
 */
export const TOTAL_PAGES = 604;

/**
 * @const IMG_BASE_URL_WARSH
 * @description الرابط الأساسي لصور صفحات مصحف ورش.
 */
export const IMG_BASE_URL_WARSH = 'https://nuskha-ai.netlify.app/data_nuskha-ai/hefzmoyaser-warsh/';

/**
 * @const IMG_BASE_URL_HAFS
 * @description الرابط الأساسي لصور صفحات مصحف حفص.
 */
export const IMG_BASE_URL_HAFS = 'https://nuskha-ai.netlify.app/data_nuskha-ai/hefzmoyaser-hafs/';

/**
 * @const FONT_UTHMANI_URL
 * @description الرابط المحلي للخط القرآني الأساسي للتخزين المسبق.
 */
export const FONT_UTHMANI_URL = '/fonts/UthmanicHafs.otf';


// --- مفاتيح التخزين المحلي (LocalStorage Keys) ---
// استخدام هذه الثوابت يمنع الأخطاء الإملائية ويجعل تغيير المفاتيح أسهل في المستقبل.
export const RIWAYAH_KEY = 'quran_riwayah_v1';
export const SELECTED_RECITER_ID_KEY = 'quran_selected_reciter_id_v2';
export const DEFAULT_RECITER_WARSH_KEY = 'quran_default_reciter_warsh_v1';
export const DEFAULT_RECITER_HAFS_KEY = 'quran_default_reciter_hafs_v1';
export const BOOKMARKS_KEY = 'quran_bookmarks_v3';
export const NOTES_KEY = 'quran_notes_v1';
export const FAVORITES_KEY = 'quran_favorites_v1';
export const PLAYBACK_RATE_KEY = 'quran_playback_rate';
export const SWIPE_DIRECTION_KEY = 'quran_swipe_direction_v1';
export const KEEP_AWAKE_KEY = 'quran_keep_awake_v1';
export const PRELOADING_KEY = 'quran_preloading_enabled_v1';
export const GUTTER_SHADOW_KEY = 'quran_gutter_shadow_hidden_v1';
export const MOBILE_NAV_LABELS_KEY = 'quran_mobile_nav_labels_v1';
export const MOBILE_FOOTER_VISIBLE_KEY = 'quran_mobile_footer_visible_v1';
export const OFFLINE_CACHE_NAME = 'annuskha-offline-assets-v2';
export const DOWNLOAD_STATUS_KEY = 'quran_download_status_v1';
export const FOOTER_FRAME_KEY = 'quran_footer_frame_v1';
export const FULLSCREEN_ENABLED_KEY = 'quran_fullscreen_enabled_v1';
export const FOCUS_MODE_ENABLED_KEY = 'quran_focus_mode_enabled_v1';
export const AI_FEATURES_ENABLED_KEY = 'quran_ai_features_enabled_v1';
export const GEMINI_API_KEYS_KEY = 'quran_gemini_api_keys_v1';