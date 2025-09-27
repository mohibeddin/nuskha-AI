// <-- ملف الحماية (يتم حقنه أثناء عملية البناء)
// <-- import '/src/protection.js';

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './src/App'; // استيراد المكون الرئيسي للتطبيق

// الحصول على العنصر الجذر من ملف HTML
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("لم يتم العثور على العنصر الجذر للتركيب.");
}

// إنشاء جذر React وربطه بالعنصر في DOM
const root = ReactDOM.createRoot(rootElement);

// عرض المكون الرئيسي للتطبيق داخل الجذر
// React.StrictMode يساعد في اكتشاف المشاكل المحتملة في التطبيق.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
