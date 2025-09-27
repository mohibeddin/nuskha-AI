import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import javascriptObfuscator from 'vite-plugin-javascript-obfuscator';

// تحديد مسار المجلد الحالي
const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * @file vite.config.ts
 * @description ملف إعدادات Vite، وهو أداة البناء الحديثة المستخدمة في المشروع.
 * هذا الملف مسؤول عن تكوين كيفية بناء وتجميع وتخديم التطبيق.
 */
export default defineConfig(({ mode }) => {
  // تحميل متغيرات البيئة (مثل مفتاح API) من ملفات .env
  const env = loadEnv(mode, '.', '');

  // مصفوفة لتخزين إضافات Vite المستخدمة
  const plugins = [
    // إضافة لدعم React (JSX, Fast Refresh)
    react(),
    
    // إضافة لتحويل التطبيق إلى تطبيق ويب تقدمي (PWA)
    VitePWA({
      registerType: 'autoUpdate', // تحديث عامل الخدمة تلقائياً عند وجود تغييرات
      injectRegister: 'auto', // حقن كود تسجيل عامل الخدمة تلقائياً
      strategies: 'injectManifest', // استخدام ملف عامل خدمة مخصص (src/sw.js)
      srcDir: 'src',
      filename: 'sw.js',
      devOptions: { enabled: mode === 'development' }, // تفعيل عامل الخدمة في وضع التطوير

      // (إبقاء الإعدادات الأصلية كما هي) إعدادات Workbox تُستخدم عادة مع generateSW،
      // لكنها لن تُطبّق مع injectManifest. نُبقيها حفاظًا على الأصل.
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,otf,webp}'], // تحديد أنواع الملفات التي سيتم تخزينها مؤقتاً
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // زيادة الحد الأقصى لحجم الملف الواحد إلى 5MB
      },

      // إضافة الإعداد الصحيح لـ injectManifest مع الحفاظ على الأصل دون حذف
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,otf,webp,woff,woff2,ttf,eot}'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024, // هام للأصول الكبيرة
      },

      // إعدادات ملف manifest.json (ملف تعريف PWA)
      manifest: {
        name: 'النسخة - المصحف الجامع',
        short_name: 'النسخة',
        description: 'تطبيق النسخة هو مصحف إلكتروني شامل يجمع بين روايتي حفص عن عاصم وورش عن نافع، مع خدمات تفاعلية غنية.',
        theme_color: '#ffffff',
        background_color: '#000000',
        display: 'standalone', // عرض التطبيق بدون واجهة المتصفح عند تثبيته
        scope: '.',
        start_url: '.', // رابط البدء عند فتح التطبيق من الأيقونة
        icons: [
          {
            src: 'icons/192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ];

  // إضافة obfuscator (أداة تعتيم الكود) فقط في وضع الإنتاج (production)
  // هذا يجعل قراءة الكود المصدري أصعب بكثير
  if (mode === 'production') {
    plugins.push(
      javascriptObfuscator({
        options: {
          compact: true,
          controlFlowFlattening: false,
          deadCodeInjection: true,
          debugProtection: false,
          disableConsoleOutput: true,
          identifierNamesGenerator: 'hexadecimal',
          log: false,
          renameGlobals: false,
          rotateStringArray: true,
          selfDefending: true,
          shuffleStringArray: true,
          splitStrings: true,
          stringArray: true,
          stringArrayEncoding: ['base64'],
          stringArrayThreshold: 0.75,
          unicodeEscapeSequence: false,
        },
      })
    );
  }

  return {
    // (إضافة بسيطة فقط) تعريف base نسبي ليعمل على الجذر أو مجلد فرعي
    base: './',

    // تعريف متغيرات البيئة لتكون متاحة داخل كود التطبيق
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    // تعريف مسار مختصر (alias) للمجلد الجذر
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    plugins: plugins,
  };
});