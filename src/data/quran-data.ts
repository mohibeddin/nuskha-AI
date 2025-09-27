/**
 * @file src/data/quran-data.ts
 * @description هذا الملف يحتوي على بيانات القراء، تعريفات بنية البيانات التفصيلية للقرآن،
 * وروابط جلب البيانات الأساسية للتطبيق.
 */

// --- وظائف مساعدة ---

/**
 * @function formatPageNumber
 * @description دالة مساعدة لتنسيق أرقام الصفحات بإضافة أصفار بادئة (مثال: 1 -> "001").
 * @param {number} num - رقم الصفحة.
 * @returns {string} - رقم الصفحة المنسق كسلسلة نصية.
 */
const formatPageNumber = (num: number): string => String(num).padStart(3, '0');


// --- بنية بيانات القراء ---

/**
 * @interface Reciter
 * @description يمثل بنية بيانات القارئ.
 */
export interface Reciter {
  id: number;                 // معرّف فريد للقارئ
  name: string;               // اسم القارئ
  baseUrl: string;            // الرابط الأساسي لملفات القارئ الصوتية
  fileName: (page: number) => string; // دالة لتوليد اسم الملف الصوتي لصفحة معينة
}

/**
 * @const reciters_warsh
 * @description قائمة القراء برواية ورش عن نافع.
 */
export const reciters_warsh: Reciter[] = [
    {
        id: 1,
        name: 'عمر القزابري',
        baseUrl: 'https://ia804508.us.archive.org/25/items/3omar-alqazabry-by-reeding-of-warsh-604-page-quran-mp3-128kb_220/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 2,
        name: 'محمود خليل الحصري',
        baseUrl: 'https://ia800302.us.archive.org/23/items/rabieaaa2017_yahoo_5335455898/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 13,
        name: 'عبد الباسط عبد الصمد',
        baseUrl: 'https://archive.org/download/rabieaaa2017_yahoo_117888888888888/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 3,
        name: 'ياسين الجزائري',
        baseUrl: 'https://ia801603.us.archive.org/9/items/quran-by--yaseen-algzaery-warsh--64-kb----604-part-full-quran-604-page--safaha/',
        fileName: (page) => `Page${formatPageNumber(page)}.mp3`,
    },
    {
        id: 14,
        name: 'العيون الكوشي',
        baseUrl: 'https://archive.org/download/rabieaaa2017_yahoo_54954555555/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 4,
        name: 'ابراهيم الدوسري',
        baseUrl: 'https://ia904503.us.archive.org/3/items/32kb----dr--ebraheem---aldosry---rewayt-warsh---604-part-full-quran-604-page--/',
        fileName: (page) => `P_${formatPageNumber(page)}.mp3`,
    },
    {
        id: 6,
        name: 'محمد سايد',
        baseUrl: 'https://ia601206.us.archive.org/17/items/rabieaaa2247427247247247257/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 7,
        name: 'توفيق النورى',
        baseUrl: 'https://ia800500.us.archive.org/12/items/35685683568356835835683583568yahoo_585/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 8,
        name: 'محمد صفا',
        baseUrl: 'https://ia802903.us.archive.org/35/items/rabieaaa20136136136136136136/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 9,
        name: 'يوسف نوح أحمد',
        baseUrl: 'https://ia801309.us.archive.org/34/items/3568356835683568_001_201602/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 10,
        name: 'حمزة الجزائري',
        baseUrl: 'https://ia600307.us.archive.org/33/items/rabiea134613613613461346aa2045_yahoo_001/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 11,
        name: 'عبد الكريم الدغوش',
        baseUrl: 'https://ia800302.us.archive.org/26/items/rabieaaa20247245724724574257427/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 12,
        name: 'محمد آيت الحسن',
        baseUrl: 'https://ia800204.us.archive.org/18/items/rabieaaa204624724o_0012472457247247247/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 15,
        name: 'محمد الكريني الملوكي',
        baseUrl: 'https://ia800807.us.archive.org/12/items/4374272472472472472043_gmail_001/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 16,
        name: 'حسن صالح',
        baseUrl: 'https://archive.org/download/rabieaaa2017_yahoo_1306666666/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 17,
        name: 'عبد العزيز القوري',
        baseUrl: 'https://archive.org/download/rabiea888888ahoo_001/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 18,
        name: 'كامل البيلي',
        baseUrl: 'https://ia601405.us.archive.org/18/items/alfirdws3568888888888888888888888888888888888563856833_gmail_576/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    }
];

/**
 * @const reciters_hafs
 * @description قائمة القراء برواية حفص عن عاصم.
 */
export const reciters_hafs: Reciter[] = [
    {
        id: 137,
        name: 'مشاري راشد العفاسي (1445)',
        baseUrl: 'https://archive.org/download/c115cccccccccccccc/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 101,
        name: 'محمد صديق المنشاوي (مجود)',
        baseUrl: 'https://ia801602.us.archive.org/3/items/64---kb----mp3---alminshawy---mogawad----quran---safa7at-----604--saf7ah--full-/',
        fileName: (page) => `Page${formatPageNumber(page)}.mp3`,
    },
    {
        id: 102,
        name: 'محمد صديق المنشاوي (مرتل)',
        baseUrl: 'https://ia800201.us.archive.org/34/items/SFA7AT----ALMENSHAWY-MORATTAL/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 103,
        name: 'محمد صديق المنشاوي (معلم)',
        baseUrl: 'https://ia600803.us.archive.org/20/items/alminshawi_____604___part___teacher_repeat---kids__page__mp3__quran__full_735/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 104,
        name: 'عبد الباسط عبد الصمد (مجود)',
        baseUrl: 'https://archive.org/download/Quran--abd-albasit-mogawwad-604-part---full/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 105,
        name: 'عبد الباسط عبد الصمد (مرتل)',
        baseUrl: 'https://ia800706.us.archive.org/13/items/Quran--abd-albasit-morattal---604-part---full/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 106,
        name: 'محمود خليل الحصري (مجود)',
        baseUrl: 'https://ia600202.us.archive.org/18/items/rabieaaa2017_yahoo_581555556/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 107,
        name: 'محمود خليل الحصري (مد المنفصل)',
        baseUrl: 'https://archive.org/download/128---kb----mp3---alhosary---moratal---md--almonfasel------quran---safa7at----/',
        fileName: (page) => `Page${formatPageNumber(page)}.mp3`,
    },
    {
        id: 108,
        name: 'محمود خليل الحصري (قصر المنفصل)',
        baseUrl: 'https://ia600307.us.archive.org/24/items/rabieaaa2474257457457485243572457247/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 109,
        name: 'محمود خليل الحصري (صوت القاهرة)',
        baseUrl: 'https://ia600307.us.archive.org/5/items/way2sona_20160507_1405/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 110,
        name: 'محمود خليل الحصري (معلم)',
        baseUrl: 'https://ia803206.us.archive.org/10/items/koran-604-part-alhosary-teacher-repeat-kids-32kb-quran-mp3-safa7aat/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 111,
        name: 'مشاري راشد العفاسي (مد المنفصل)',
        baseUrl: 'https://ia601305.us.archive.org/2/items/quran-mshary-alafasi----604-part/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 112,
        name: 'مشاري راشد العفاسي (قصر المنفصل)',
        baseUrl: 'https://archive.org/download/mshary-al3afasy-by-qasr-almonfasel-604-page-quran-mp3-128kb_21/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 113,
        name: 'سعد الغامدي',
        baseUrl: 'https://ia800605.us.archive.org/17/items/Quran-sa3d-alghamdy---604-part---full/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 114,
        name: 'ماهر المعيقلي',
        baseUrl: 'https://archive.org/download/c0240925cccccccc/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 115,
        name: 'شيرزاد عبد الرحمن طاهر',
        baseUrl: 'https://ia801602.us.archive.org/23/items/128kb--shirzad--taher----quran--mp3---604--part---full/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 116,
        name: 'سعود الشريم',
        baseUrl: 'https://ia801308.us.archive.org/10/items/quran--alshoream----604-part_769/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 117,
        name: 'ياسر الدوسري',
        baseUrl: 'https://ia600806.us.archive.org/26/items/64kb--yaser--aldosry---quran--mp3---604--part---full/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 118,
        name: 'عبد الله الجهني',
        baseUrl: 'https://ia800309.us.archive.org/13/items/rabieaaa363124613462036_gmail_001/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 119,
        name: 'علي العجمي',
        baseUrl: 'https://ia801609.us.archive.org/5/items/safa7aat-quran-by--ahmad-al3agami--morattal-full--mp3/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 120,
        name: 'بندر بليلة',
        baseUrl: 'https://ia601207.us.archive.org/15/items/rabieaaa2243723457432574257/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 121,
        name: 'أبو بكر الشاطري',
        baseUrl: 'https://ia804502.us.archive.org/0/items/Quran-alshatery---604-part--full/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 122,
        name: 'توفيق الصائغ',
        baseUrl: 'https://ia801904.us.archive.org/31/items/tawfeeq-alsayegh--604-part-full-quran-604-page--safahat-mp3-32kb/',
        fileName: (page) => `${page}.mp3`,
    },
    {
        id: 123,
        name: 'يحي حوى',
        baseUrl: 'https://ia800809.us.archive.org/5/items/32kb--ye7ya---7awwa---quran--mp3---604--part---full/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 124,
        name: 'فارس عباد',
        baseUrl: 'https://archive.org/download/369_20220322zzzz/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 125,
        name: 'عبد الرحمن السديس',
        baseUrl: 'https://archive.org/download/vvv41002bbbbb/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 126,
        name: 'ياسر القرشي',
        baseUrl: 'https://ia601609.us.archive.org/1/items/604---page---64kb---yaser--alqorashy---quran--mp3---604--part---full/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 127,
        name: 'خالد القحطاني',
        baseUrl: 'https://archive.org/download/466_20220420ccccccc/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 128,
        name: 'شهريار برهيز كار',
        baseUrl: 'https://ia801600.us.archive.org/11/items/48-kb----mp3--Parhizgar_48kbps----PageMp3s---quran---safa7at-----604--saf7ah-/',
        fileName: (page) => `Page${formatPageNumber(page)}.mp3`,
    },
    {
        id: 129,
        name: 'محمد المحيسني',
        baseUrl: 'https://ia903403.us.archive.org/3/items/Quran-almheasni-604-part---full/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 130,
        name: 'محمد اللحيدان',
        baseUrl: 'https://ia601208.us.archive.org/28/items/rabieaaa3248324823482438324/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 131,
        name: 'هيثم الدخين',
        baseUrl: 'https://archive.org/download/d0250304dddddddd/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 132,
        name: 'حاتم فريد الواعر',
        baseUrl: 'https://ia800808.us.archive.org/18/items/a_20250aaaaa304/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 133,
        name: 'خالد الجليل',
        baseUrl: 'https://ia801302.us.archive.org/19/items/rabiea132461234612346146/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 134,
        name: 'أنس جلهوم',
        baseUrl: 'https://ia800400.us.archive.org/35/items/Alfirdwsiy1433_gbvcvbnm.opoyirererqweweetuuipomail_394/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 135,
        name: 'هاني عبد الله ابوشيتة',
        baseUrl: 'https://archive.org/download/rabieaaa2042_gm13461346134613461346ail_001/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 136,
        name: 'ياسر سلامة (معلم)',
        baseUrl: 'https://ia904509.us.archive.org/2/items/rabie3_yahoo_355142632463246/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
    {
        id: 137,
        name: 'احمد المصباحي (براعم القراء)',
        baseUrl: 'https://ia601307.us.archive.org/1/items/rabieaaa2017_yahoo_1303433333333/',
        fileName: (page) => `${formatPageNumber(page)}.mp3`,
    },
];

// --- بنى بيانات الخدمات المحلية ---

/** @description معنى كلمة واحدة. */
export interface MaaniKalima {
    word: string;
    meaning: string;
}

/** @description تدبر واحد لآية. */
export interface Tadabbur {
  id: number;
  ar_note: string;
  author: string;
  category: string;
}

/** @description جميع البيانات المتعلقة بآية واحدة. */
export interface AyahData {
  id: number;
  ayah_number: number;
  sura_number?: number;
  jozz: number;
  page: number;
  text_emlaey: string;
  text: string;
  text_en: string;
  maani_kalimat: MaaniKalima[];
  tabsit: string;
  tafseer_muhaqqaq: string;
  tajweed: string;
  sajda: boolean;
  tadabburat?: Tadabbur[];
  sura_name_ar?: string; // يضاف لاحقاً لتسهيل العرض
}

/** @description جميع بيانات سورة واحدة، بما في ذلك جميع آياتها. */
export interface SuraData {
  sura_number: number;
  sura_name_ar: string;
  revelation_place_ar: 'مكية' | 'مدنية';
  verses_count: number;
  ayat: AyahData[];
}

/** @description معلومات كاملة عن السورة، تستخدم بشكل أساسي للمقاصد. */
export interface SuraFullInfo {
    sura_number: number;
    name_ar: string;
    revelation_place: 'مكية' | 'مدنية';
    start_page: number;
    has_sajda: boolean;
    sajda_locations: { ayah: number, page: number }[];
    maqsad: string;
}

/** @description فوائد وإرشادات صفحة واحدة. */
export interface FawaedPage {
  page_number: number;
  content: string[];
}

// --- روابط جلب البيانات ---

/** @description رابط ملف JSON الذي يحتوي على بيانات القرآن الكاملة. */
export const QURAN_DATA_URL = 'https://corsproxy.io/?https%3A%2F%2Fnuskha-ai.netlify.app%2Fdata_nuskha-ai%2Fquran_database%2Fquran_final_textonly_noaudio-v7.json';
/** @description رابط ملف JSON الذي يحتوي على بيانات الفوائد والإرشادات لجميع الصفحات. */
export const FAWAED_DATA_URL = 'https://corsproxy.io/?https%3A%2F%2Fnuskha-ai.netlify.app%2Fdata_nuskha-ai%2Fquran_database%2Ffawaed-page-v1.json';


// --- بيانات مقاصد السور ---

// متغير لتخزين بيانات المقاصد بعد جلبها لتجنب الطلبات المتكررة
let cachedObjectivesData: SuraFullInfo[] | null = null;

// تضمين بيانات المقاصد مباشرة في الكود لتجنب مشاكل الاستيراد التي قد تسبب شاشة بيضاء
// ولضمان توفرها بشكل فوري عند الحاجة إليها.
const objectivesDataSource: SuraFullInfo[] = [
  {
    "sura_number": 1,
    "name_ar": "الفاتحة",
    "revelation_place": "مكية",
    "start_page": 1,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تحقيق العبودية الخالصة لله تعالى."
  },
  {
    "sura_number": 2,
    "name_ar": "البقرة",
    "revelation_place": "مدنية",
    "start_page": 2,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الأمر بتحقيق الخلافة في الأرض بإقامة الإسلام، والاستسلام لله، والتحذير من حال بني إسرائيل."
  },
  {
    "sura_number": 3,
    "name_ar": "آل عمران",
    "revelation_place": "مدنية",
    "start_page": 50,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إثبات أن دين الإسلام هو الحق ردًّا على شبهات أهل الكتاب، وتثبيتا للمؤمنين."
  },
  {
    "sura_number": 4,
    "name_ar": "النساء",
    "revelation_place": "مدنية",
    "start_page": 77,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تنظيم المجتمع المسلم وبناء علاقاته، وحفظ الحقوق، والحث على الجهاد، وإبطال دعوى قتل المسيح."
  },
  {
    "sura_number": 5,
    "name_ar": "المائدة",
    "revelation_place": "مدنية",
    "start_page": 106,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الأمر بالوفاء بالعقود، والتحذير من مشابهة أهل الكتاب في نقضها."
  },
  {
    "sura_number": 6,
    "name_ar": "الأنعام",
    "revelation_place": "مكية",
    "start_page": 128,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تقرير عقيدة التوحيد والرد على ضلالات المشركين."
  },
  {
    "sura_number": 7,
    "name_ar": "الأعراف",
    "revelation_place": "مكية",
    "start_page": 151,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 206,
        "page": 176
      }
    ],
    "maqsad": "انتصار الحق في صراعه مع الباطل، وبيان عاقبة المستكبرين في الدنيا والآخرة."
  },
  {
    "sura_number": 8,
    "name_ar": "الأنفال",
    "revelation_place": "مدنية",
    "start_page": 177,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الامتنان على المؤمنين بنصر الله لهم في بدر، وبيان سنن النصر والهزيمة."
  },
  {
    "sura_number": 9,
    "name_ar": "التوبة",
    "revelation_place": "مدنية",
    "start_page": 187,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "البراءة من المشركين والمنافقين وجهادهم، وفتح باب التوبة للتائبين."
  },
  {
    "sura_number": 10,
    "name_ar": "يونس",
    "revelation_place": "مكية",
    "start_page": 208,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تقرير النبوة بالأدلة، ودعوة المكذبين للإيمان مع تهديدهم بالعذاب."
  },
  {
    "sura_number": 11,
    "name_ar": "هود",
    "revelation_place": "مكية",
    "start_page": 221,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تثبيت النبي والمؤمنين بقصص الأنبياء السابقين، وتشديد الوعيد للمكذبين."
  },
  {
    "sura_number": 12,
    "name_ar": "يوسف",
    "revelation_place": "مكية",
    "start_page": 235,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الاعتبار بلطف تدبير الله لأوليائه وتمكينهم، وحسن عاقبتهم."
  },
  {
    "sura_number": 13,
    "name_ar": "الرعد",
    "revelation_place": "مدنية",
    "start_page": 249,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 15,
        "page": 251
      }
    ],
    "maqsad": "الرد على منكري الوحي والنبوة ببيان مظاهر عظمة الله."
  },
  {
    "sura_number": 14,
    "name_ar": "ابراهيم",
    "revelation_place": "مكية",
    "start_page": 255,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إثبات قيام الرسل بالبيان والبلاغ، وتهديد المعرضين عن اتباعهم بالعذاب."
  },
  {
    "sura_number": 15,
    "name_ar": "الحجر",
    "revelation_place": "مكية",
    "start_page": 262,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "توعد المستهزئين بالقرآن، والوعد بحفظه تأييدًا للنبي وتثبيتًا له."
  },
  {
    "sura_number": 16,
    "name_ar": "النحل",
    "revelation_place": "مكية",
    "start_page": 267,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 50,
        "page": 272
      }
    ],
    "maqsad": "التذكير بالنعم الدالة على المنعم سبحانه وتعالى."
  },
  {
    "sura_number": 17,
    "name_ar": "الإسراء",
    "revelation_place": "مكية",
    "start_page": 282,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 109,
        "page": 293
      }
    ],
    "maqsad": "تثبيت الله لرسوله صلى الله عليه وسلم وتأييده بالآيات البينات، وبشارته بالنصر والثبات."
  },
  {
    "sura_number": 18,
    "name_ar": "الكهف",
    "revelation_place": "مكية",
    "start_page": 293,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان منهج التعامل مع الفتن."
  },
  {
    "sura_number": 19,
    "name_ar": "مريم",
    "revelation_place": "مكية",
    "start_page": 305,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 58,
        "page": 309
      }
    ],
    "maqsad": "إبطال عقيدة نسبة الولد لله من المشركين والنصارى، وبيان سعة رحمة الله بعباده."
  },
  {
    "sura_number": 20,
    "name_ar": "طه",
    "revelation_place": "مكية",
    "start_page": 312,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "السعادة باتباع هدى القرآن وحمل رسالته، والشقاء بمخالفته."
  },
  {
    "sura_number": 21,
    "name_ar": "الأنبياء",
    "revelation_place": "مكية",
    "start_page": 322,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إثبات الرسالة وبيان وحدة غاية الأنبياء وعناية الله بهم."
  },
  {
    "sura_number": 22,
    "name_ar": "الحج",
    "revelation_place": "مدنية",
    "start_page": 332,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 18,
        "page": 334
      },
      {
        "ayah": 77,
        "page": 341
      }
    ],
    "maqsad": "تعظيم الله سبحانه وتعالى وشعائره والتسليم لأمره."
  },
  {
    "sura_number": 23,
    "name_ar": "المؤمنون",
    "revelation_place": "مكية",
    "start_page": 342,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان فلاح المؤمنين وخسران الكافرين."
  },
  {
    "sura_number": 24,
    "name_ar": "النور",
    "revelation_place": "مدنية",
    "start_page": 350,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الدعوة إلى العفاف وحماية الأعراض."
  },
  {
    "sura_number": 25,
    "name_ar": "الفرقان",
    "revelation_place": "مكية",
    "start_page": 359,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 60,
        "page": 365
      }
    ],
    "maqsad": "الانتصار للرسول صلى الله عليه وسلم وللقرآن ودفع شبه المشركين."
  },
  {
    "sura_number": 26,
    "name_ar": "الشعراء",
    "revelation_place": "مكية",
    "start_page": 367,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان آيات الله في تأييد المرسلين وإهلاك المكذبين."
  },
  {
    "sura_number": 27,
    "name_ar": "النمل",
    "revelation_place": "مكية",
    "start_page": 377,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 26,
        "page": 379
      }
    ],
    "maqsad": "الامتنان على النبي صلى الله عليه وسلم بنعمة القرآن وشكرها والصبر على تبليغه."
  },
  {
    "sura_number": 28,
    "name_ar": "القصص",
    "revelation_place": "مكية",
    "start_page": 385,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "سنة الله في تمكين المؤمنين المستضعفين وإهلاك الطغاة المستكبرين."
  },
  {
    "sura_number": 29,
    "name_ar": "العنكبوت",
    "revelation_place": "مكية",
    "start_page": 396,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الأمر بالصبر والثبات عند الابتلاء والفتن، وبيان حسن عاقبته."
  },
  {
    "sura_number": 30,
    "name_ar": "الروم",
    "revelation_place": "مكية",
    "start_page": 404,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تأكيد تفرّد الله سبحانه بتصريف الأمور، وبيان سنن الله في خلقه."
  },
  {
    "sura_number": 31,
    "name_ar": "لقمان",
    "revelation_place": "مكية",
    "start_page": 411,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الأمر باتباع الحكمة التي تضمّنها القرآن، والتحذير من الإعراض عنها."
  },
  {
    "sura_number": 32,
    "name_ar": "السجدة",
    "revelation_place": "مكية",
    "start_page": 415,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 15,
        "page": 416
      }
    ],
    "maqsad": "بيان حقيقة الخلق وأحوال الإنسان في الدنيا والآخرة."
  },
  {
    "sura_number": 33,
    "name_ar": "الأحزاب",
    "revelation_place": "مدنية",
    "start_page": 418,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان عناية الله بنبيه صلى الله عليه وسلم، وحماية جنابه وأهل بيته."
  },
  {
    "sura_number": 34,
    "name_ar": "سبإ",
    "revelation_place": "مكية",
    "start_page": 428,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان أحوال الناس مع النعم، وسنة الله في تغييرها."
  },
  {
    "sura_number": 35,
    "name_ar": "فاطر",
    "revelation_place": "مكية",
    "start_page": 434,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان فقر العباد المطلق إلى فاطر السماوات والأرض، وكمال غناه عنهم."
  },
  {
    "sura_number": 36,
    "name_ar": "يس",
    "revelation_place": "مكية",
    "start_page": 440,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إثبات الرسالة والبعث ودلائلهما."
  },
  {
    "sura_number": 37,
    "name_ar": "الصافات",
    "revelation_place": "مكية",
    "start_page": 446,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تنزيه الله عما نسبه إليه المشركون، وإبطال مزاعمهم في الملائكة والجن."
  },
  {
    "sura_number": 38,
    "name_ar": "ص",
    "revelation_place": "مكية",
    "start_page": 453,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 24,
        "page": 454
      }
    ],
    "maqsad": "ذكر المخاصمة بالباطل وعاقبتها."
  },
  {
    "sura_number": 39,
    "name_ar": "الزمر",
    "revelation_place": "مكية",
    "start_page": 458,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الدعوة للتوحيد والإخلاص، ونبذ الشرك."
  },
  {
    "sura_number": 40,
    "name_ar": "غافر",
    "revelation_place": "مكية",
    "start_page": 467,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان حال المجادلين في آيات الله، والرد عليهم."
  },
  {
    "sura_number": 41,
    "name_ar": "فصلت",
    "revelation_place": "مكية",
    "start_page": 477,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 38,
        "page": 480
      }
    ],
    "maqsad": "بيان حال المعرضين عن الله، وذكر عاقبتهم."
  },
  {
    "sura_number": 42,
    "name_ar": "الشورى",
    "revelation_place": "مكية",
    "start_page": 483,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان كمال تشريع الله، ووجوب متابعته، والتحذير من مخالفته."
  },
  {
    "sura_number": 43,
    "name_ar": "الزخرف",
    "revelation_place": "مكية",
    "start_page": 489,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "التحذير من الافتتان بزخرف الحياة الدنيا؛ لئلا يكون وسيلة للشرك."
  },
  {
    "sura_number": 44,
    "name_ar": "الدخان",
    "revelation_place": "مكية",
    "start_page": 496,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تهديد المشركين ببيان ما ينتظرهم من العقوبة العاجلة والآجلة."
  },
  {
    "sura_number": 45,
    "name_ar": "الجاثية",
    "revelation_place": "مكية",
    "start_page": 499,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان أحوال الخلق من الآيات الشرعية والكونية، ونقض حجج منكري البعث المتكبرين وترهيبهم."
  },
  {
    "sura_number": 46,
    "name_ar": "الأحقاف",
    "revelation_place": "مكية",
    "start_page": 502,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان حاجة البشريّة للرسالة وإنذار المعرضين عنها."
  },
  {
    "sura_number": 47,
    "name_ar": "محمد",
    "revelation_place": "مدنية",
    "start_page": 507,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تحريض المؤمنين على القتال، تقويةً لهم وتوهينًا للكافرين."
  },
  {
    "sura_number": 48,
    "name_ar": "الفتح",
    "revelation_place": "مدنية",
    "start_page": 511,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تبشير النبي والمؤمنين بالفتح والتمكين."
  },
  {
    "sura_number": 49,
    "name_ar": "الحجرات",
    "revelation_place": "مدنية",
    "start_page": 515,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "معالجة اللسان وبيان أثره على إيمان الفرد وأخلاق المجتمع."
  },
  {
    "sura_number": 50,
    "name_ar": "ق",
    "revelation_place": "مكية",
    "start_page": 518,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "وعظ القلوب بالموت والبعث."
  },
  {
    "sura_number": 51,
    "name_ar": "الذاريات",
    "revelation_place": "مكية",
    "start_page": 520,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تعريف الجن والإنس بأن مصدر رزقهم من الله وحده؛ ليخلصوا له العبادة."
  },
  {
    "sura_number": 52,
    "name_ar": "الطور",
    "revelation_place": "مكية",
    "start_page": 523,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الحجج والبراهين لرد شبهات المكذبين للنبي صلى الله عليه وسلم."
  },
  {
    "sura_number": 53,
    "name_ar": "النجم",
    "revelation_place": "مكية",
    "start_page": 526,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 62,
        "page": 528
      }
    ],
    "maqsad": "إثبات صدق الوحي وأنه من عند الله."
  },
  {
    "sura_number": 54,
    "name_ar": "القمر",
    "revelation_place": "مكية",
    "start_page": 528,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "التذكير بنعمة تيسير القرآن، وما فيه من الآيات والنذر."
  },
  {
    "sura_number": 55,
    "name_ar": "الرحمن",
    "revelation_place": "مدنية",
    "start_page": 531,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تذكير الجن والإنس بنعم الله الباطنة والظاهرة، وآثار رحمته في الدنيا والآخرة."
  },
  {
    "sura_number": 56,
    "name_ar": "الواقعة",
    "revelation_place": "مكية",
    "start_page": 534,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان أحوال العباد يوم المعاد."
  },
  {
    "sura_number": 57,
    "name_ar": "الحديد",
    "revelation_place": "مدنية",
    "start_page": 537,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الترقي بالنفوس للإيمان والإنفاق في سبيل الله."
  },
  {
    "sura_number": 58,
    "name_ar": "المجادلة",
    "revelation_place": "مدنية",
    "start_page": 542,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إظهار علم الله الشامل وإحاطته البالغة، تربيةً لمراقبته، وتحذيرًا من مخالفته."
  },
  {
    "sura_number": 59,
    "name_ar": "الحشر",
    "revelation_place": "مدنية",
    "start_page": 545,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إظهار قوة الله وعزته في توهين اليهود والمنافقين، وإظهار تفرقهم، في مقابل إظهار تآلف المؤمنين."
  },
  {
    "sura_number": 60,
    "name_ar": "الممتحنة",
    "revelation_place": "مدنية",
    "start_page": 549,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تحذير المؤمنين من تولي الكافرين."
  },
  {
    "sura_number": 61,
    "name_ar": "الصف",
    "revelation_place": "مدنية",
    "start_page": 551,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "حثّ المؤمنين لنصرة الدين."
  },
  {
    "sura_number": 62,
    "name_ar": "الجمعة",
    "revelation_place": "مدنية",
    "start_page": 553,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الامتنان على الأمة وتفضيلها برسولها، وبيان فضل يوم الجمعة."
  },
  {
    "sura_number": 63,
    "name_ar": "المنافقون",
    "revelation_place": "مدنية",
    "start_page": 554,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان حقيقة المنافقين والتحذير منهم."
  },
  {
    "sura_number": 64,
    "name_ar": "التغابن",
    "revelation_place": "مدنية",
    "start_page": 556,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "التحذير مما تحصل به الندامة والغبن يوم القيامة."
  },
  {
    "sura_number": 65,
    "name_ar": "الطلاق",
    "revelation_place": "مدنية",
    "start_page": 558,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان أحكام الطلاق وتعظيم حدوده وثمرات التقوى."
  },
  {
    "sura_number": 66,
    "name_ar": "التحريم",
    "revelation_place": "مدنية",
    "start_page": 560,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الدعوة إلى إقامة البيوت على تعظيم حدود الله وتقديم مرضاته وحده."
  },
  {
    "sura_number": 67,
    "name_ar": "الملك",
    "revelation_place": "مكية",
    "start_page": 562,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إظهار كمال ملك الله وقدرته؛ بعثًا على خشيته، وتحذيرًا من عقابه."
  },
  {
    "sura_number": 68,
    "name_ar": "القلم",
    "revelation_place": "مكية",
    "start_page": 564,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "شهادة الله للنبي بحسن الخُلق، والدفاع عنه وتثبيته."
  },
  {
    "sura_number": 69,
    "name_ar": "الحاقة",
    "revelation_place": "مكية",
    "start_page": 566,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إثبات أن وقوع القيامة والجزاء فيها حقٌّ لا ريب فيه."
  },
  {
    "sura_number": 70,
    "name_ar": "المعارج",
    "revelation_place": "مكية",
    "start_page": 568,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان حال وجزاء الخلق يوم القيامة."
  },
  {
    "sura_number": 71,
    "name_ar": "نوح",
    "revelation_place": "مكية",
    "start_page": 570,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان منهج الدعوة للدعاة، من خلال قصة نوح."
  },
  {
    "sura_number": 72,
    "name_ar": "الجن",
    "revelation_place": "مكية",
    "start_page": 572,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إبطال دين المشركين، ببيان حال الجنّ وإيمانهم بعد سماع القرآن."
  },
  {
    "sura_number": 73,
    "name_ar": "المزمل",
    "revelation_place": "مكية",
    "start_page": 574,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان الأسباب المعينة على القيام بأعباء الدعوة."
  },
  {
    "sura_number": 74,
    "name_ar": "المدثر",
    "revelation_place": "مكية",
    "start_page": 575,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الأمر بالاجتهاد في دعوة المكذبين، وإنذارهم بالآخرة والقرآن."
  },
  {
    "sura_number": 75,
    "name_ar": "القيامة",
    "revelation_place": "مكية",
    "start_page": 577,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إظهار قدرة الله على بعث الخلق وجمعهم يوم القيامة."
  },
  {
    "sura_number": 76,
    "name_ar": "الانسان",
    "revelation_place": "مدنية",
    "start_page": 578,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تذكير الإنسان بأصل خلقه، ومصيره، وبيان ما أعد الله في الجنة لأوليائه."
  },
  {
    "sura_number": 77,
    "name_ar": "المرسلات",
    "revelation_place": "مكية",
    "start_page": 580,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الوعيد للمكذبين بالويل يوم القيامة."
  },
  {
    "sura_number": 78,
    "name_ar": "النبإ",
    "revelation_place": "مكية",
    "start_page": 582,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان أدلة القدرة على البعث والتخويف من العاقبة."
  },
  {
    "sura_number": 79,
    "name_ar": "النازعات",
    "revelation_place": "مكية",
    "start_page": 583,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إثبات البعث والجزاء، وتصوير أهوال القيامة."
  },
  {
    "sura_number": 80,
    "name_ar": "عبس",
    "revelation_place": "مكية",
    "start_page": 585,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان شأن الدعوة، ومنزلة الداعية عند الله تعالى."
  },
  {
    "sura_number": 81,
    "name_ar": "التكوير",
    "revelation_place": "مكية",
    "start_page": 586,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تصوير أهوال يوم القيامة، وإثبات صدق الوحي."
  },
  {
    "sura_number": 82,
    "name_ar": "الإنفطار",
    "revelation_place": "مكية",
    "start_page": 587,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان أهوال يوم القيامة، وتذكير الإنسان بربه الكريم."
  },
  {
    "sura_number": 83,
    "name_ar": "المطففين",
    "revelation_place": "مكية",
    "start_page": 587,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الوعيد للمطففين، وبيان جزاء الفجار والأبرار."
  },
  {
    "sura_number": 84,
    "name_ar": "الإنشقاق",
    "revelation_place": "مكية",
    "start_page": 589,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تصوير أهوال يوم القيامة، وبيان حال الإنسان عند الحساب."
  },
  {
    "sura_number": 85,
    "name_ar": "البروج",
    "revelation_place": "مكية",
    "start_page": 590,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تثبيت المؤمنين، وبيان عاقبة الطغاة."
  },
  {
    "sura_number": 86,
    "name_ar": "الطارق",
    "revelation_place": "مكية",
    "start_page": 591,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "إثبات قدرة الله على البعث، وتأكيد حفظ الإنسان وأعماله."
  },
  {
    "sura_number": 87,
    "name_ar": "الأعلى",
    "revelation_place": "مكية",
    "start_page": 591,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تنزيه الله تعالى، وتذكير النبي صلى الله عليه وسلم بالقرآن."
  },
  {
    "sura_number": 88,
    "name_ar": "الغاشية",
    "revelation_place": "مكية",
    "start_page": 592,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "التذكير بأهوال يوم القيامة، ونعيم أهل الجنة وعذاب أهل النار."
  },
  {
    "sura_number": 89,
    "name_ar": "الفجر",
    "revelation_place": "مكية",
    "start_page": 593,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان سنة الله في إهلاك الطغاة، وتكريم المؤمنين."
  },
  {
    "sura_number": 90,
    "name_ar": "البلد",
    "revelation_place": "مكية",
    "start_page": 594,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان حقيقة الإنسان في كبد ومشقة، والدعوة إلى اقتحام العقبة."
  },
  {
    "sura_number": 91,
    "name_ar": "الشمس",
    "revelation_place": "مكية",
    "start_page": 595,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان فلاح من زكى نفسه، وخيبة من دساها."
  },
  {
    "sura_number": 92,
    "name_ar": "الليل",
    "revelation_place": "مكية",
    "start_page": 595,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان سعي الإنسان المختلف، وجزاؤه عند الله."
  },
  {
    "sura_number": 93,
    "name_ar": "الضحى",
    "revelation_place": "مكية",
    "start_page": 596,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تسلية النبي صلى الله عليه وسلم وتذكيره بنعم الله عليه."
  },
  {
    "sura_number": 94,
    "name_ar": "الشرح",
    "revelation_place": "مكية",
    "start_page": 596,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تذكير النبي صلى الله عليه وسلم بنعم الله عليه، وتثبيته."
  },
  {
    "sura_number": 95,
    "name_ar": "التين",
    "revelation_place": "مكية",
    "start_page": 597,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان تكريم الله للإنسان، وخسارة من لم يؤمن ويعمل صالحًا."
  },
  {
    "sura_number": 96,
    "name_ar": "العلق",
    "revelation_place": "مكية",
    "start_page": 597,
    "has_sajda": true,
    "sajda_locations": [
      {
        "ayah": 19,
        "page": 597
      }
    ],
    "maqsad": "بيان فضل العلم والقراءة، والتحذير من الطغيان بالمال."
  },
  {
    "sura_number": 97,
    "name_ar": "القدر",
    "revelation_place": "مكية",
    "start_page": 598,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان فضل ليلة القدر وعظمتها."
  },
  {
    "sura_number": 98,
    "name_ar": "البينة",
    "revelation_place": "مدنية",
    "start_page": 598,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان حال أهل الكتاب والمشركين قبل البعثة وبعدها."
  },
  {
    "sura_number": 99,
    "name_ar": "الزلزلة",
    "revelation_place": "مدنية",
    "start_page": 599,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تصوير أهوال يوم القيامة، وبيان دقة الحساب."
  },
  {
    "sura_number": 100,
    "name_ar": "العاديات",
    "revelation_place": "مكية",
    "start_page": 599,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان جحود الإنسان لنعم ربه، وحبه الشديد للمال."
  },
  {
    "sura_number": 101,
    "name_ar": "القارعة",
    "revelation_place": "مكية",
    "start_page": 600,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "التخويف بأهوال يوم القيامة، وبيان موازين الأعمال."
  },
  {
    "sura_number": 102,
    "name_ar": "التكاثر",
    "revelation_place": "مكية",
    "start_page": 600,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "ذم التكاثر والتباهي بالدنيا، والتذكير بالآخرة."
  },
  {
    "sura_number": 103,
    "name_ar": "العصر",
    "revelation_place": "مكية",
    "start_page": 601,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان أسباب النجاة من الخسران."
  },
  {
    "sura_number": 104,
    "name_ar": "الهمزة",
    "revelation_place": "مكية",
    "start_page": 601,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الوعيد الشديد للهمزة اللمزة، الذي يجمع المال ويعدده."
  },
  {
    "sura_number": 105,
    "name_ar": "الفيل",
    "revelation_place": "مكية",
    "start_page": 601,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تذكير قريش بنعمة الله عليهم في هزيمة أصحاب الفيل."
  },
  {
    "sura_number": 106,
    "name_ar": "قريش",
    "revelation_place": "مكية",
    "start_page": 602,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تذكير قريش بنعم الله عليهم، ودعوتهم إلى عبادته وحده."
  },
  {
    "sura_number": 107,
    "name_ar": "الماعون",
    "revelation_place": "مكية",
    "start_page": 602,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان صفات المكذبين بالدين، والتحذير من الرياء."
  },
  {
    "sura_number": 108,
    "name_ar": "الكوثر",
    "revelation_place": "مكية",
    "start_page": 602,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "تسلية النبي صلى الله عليه وسلم، وبشارته بالخير الكثير."
  },
  {
    "sura_number": 109,
    "name_ar": "الكافرون",
    "revelation_place": "مكية",
    "start_page": 603,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "البراءة من دين المشركين، وإعلان التوحيد الخالص."
  },
  {
    "sura_number": 110,
    "name_ar": "النصر",
    "revelation_place": "مدنية",
    "start_page": 603,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "البشارة بالنصر والفتح، والأمر بالتسبيح والاستغفار."
  },
  {
    "sura_number": 111,
    "name_ar": "المسد",
    "revelation_place": "مكية",
    "start_page": 603,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان هلاك أبي لهب وامرأته، وعاقبة الكفر والتكذيب."
  },
  {
    "sura_number": 112,
    "name_ar": "الإخلاص",
    "revelation_place": "مكية",
    "start_page": 604,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "بيان صفات الله الواحد الأحد، وتنزيهه عن الشريك والولد."
  },
  {
    "sura_number": 113,
    "name_ar": "الفلق",
    "revelation_place": "مكية",
    "start_page": 604,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الاستعاذة بالله من شر المخلوقات."
  },
  {
    "sura_number": 114,
    "name_ar": "الناس",
    "revelation_place": "مكية",
    "start_page": 604,
    "has_sajda": false,
    "sajda_locations": [],
    "maqsad": "الاستعاذة بالله من شر الوسواس الخناس."
  }
];

/**
 * @function getObjectivesData
 * @description دالة لجلب بيانات مقاصد السور.
 * تستخدم البيانات المضمنة والمخزنة مؤقتًا لتحسين الأداء.
 * @returns {SuraFullInfo[] | null} - قائمة بيانات المقاصد.
 */
export const getObjectivesData = (): SuraFullInfo[] | null => {
    if (cachedObjectivesData) {
        return cachedObjectivesData;
    }
    // بما أن البيانات مضمنة الآن، يمكننا استخدامها مباشرة.
    cachedObjectivesData = objectivesDataSource;
    return cachedObjectivesData;
};