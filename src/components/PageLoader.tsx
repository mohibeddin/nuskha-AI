import React from 'react';

/**
 * @component PageLoader
 * @description مكون بسيط لعرض مؤشر تحميل (spinner) دائري.
 * يستخدم للإشارة إلى أن هناك عملية جارية في الخلفية، مثل تحميل البيانات أو الصور.
 */
export const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center h-full w-full">
    {/* العنصر الدائري الذي يدور باستخدام CSS animation */}
    <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-blue-500"></div>
  </div>
);
