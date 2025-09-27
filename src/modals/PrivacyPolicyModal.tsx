import React from 'react';

const Section: React.FC<{ icon: string; title: string; children: React.ReactNode; colorClass?: string }> = ({ icon, title, children, colorClass = 'text-blue-500' }) => (
    <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700/50">
        <h4 className={`flex items-center gap-3 font-cairo text-base font-bold mb-3 pb-2 border-b-2 ${colorClass} border-opacity-20`}>
            <i className={`fas ${icon} ${colorClass}`}></i>
            <span>{title}</span>
        </h4>
        <div className="font-rubik text-sm text-zinc-700 dark:text-zinc-300 space-y-2 leading-relaxed">
            {children}
        </div>
    </div>
);

export const PrivacyPolicyModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-opacity duration-300 bg-black/70 backdrop-blur-md ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700 transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-300 dark:border-zinc-700">
          <h3 className="font-cairo text-lg text-zinc-900 dark:text-zinc-100">سياسة الخصوصية</h3>
          <button onClick={onClose} className="text-zinc-500 dark:text-zinc-400 hover:text-red-500"><i className="fas fa-times"></i></button>
        </header>

        <div className="overflow-y-auto p-6 space-y-5 text-right custom-scrollbar">
          <div className="text-center mb-4">
            <p className="font-cairo text-zinc-600 dark:text-zinc-400">آخر تحديث: 20 أغسطس 2025</p>
            <p className="font-rubik text-sm mt-2">خصوصيتك تهمنا. نلتزم في تطبيق "النسخة" بحماية بياناتك وتوضيح كيفية التعامل معها.</p>
          </div>

          <Section icon="fa-database" title="البيانات التي نجمعها" colorClass="text-blue-500">
            <p>تطبيق "النسخة" مصمم ليعمل بشكل أساسي على جهازك مباشرة. جميع البيانات التي تنشئها يتم تخزينها <strong>محلياً على جهازك فقط</strong> ولا يتم رفعها إلى أي خوادم خارجية. تشمل هذه البيانات:</p>
            <ul className="list-disc pr-5 mt-2 space-y-1">
              <li><strong>العلامات المرجعية:</strong> الصفحات التي تحفظها للعودة إليها لاحقاً.</li>
              <li><strong>الخواطر والملاحظات:</strong> تأملاتك التي تدونها على الصفحات.</li>
              <li><strong>المفضلة:</strong> الخدمات التي تفضلها لصفحات أو آيات معينة.</li>
              <li><strong>الإعدادات:</strong> تفضيلاتك مثل السمة، الرواية، القارئ المختار، وحجم الخط.</li>
              <li><strong>مفاتيح API (اختياري):</strong> إذا قمت بتفعيل الميزات الذكية، يتم تخزين مفاتيح  API بشكل آمن في التخزين المحلي للمتصفح.</li>
            </ul>
          </Section>

          <Section icon="fa-cogs" title="كيف نستخدم بياناتك" colorClass="text-green-500">
            <p>البيانات المخزنة محلياً تستخدم لتحسين وتخصيص تجربتك داخل التطبيق فقط:</p>
            <ul className="list-disc pr-5 mt-2 space-y-1">
              <li>لتمكينك من العودة إلى علاماتك وخواطرك في أي وقت.</li>
              <li>لتطبيق إعداداتك المفضلة تلقائياً عند فتح التطبيق.</li>
              <li>لتمكين وظائف النسخ الاحتياطي والاستعادة التي تتحكم بها بالكامل.</li>
            </ul>
          </Section>

          <Section icon="fa-share-alt" title="مشاركة البيانات والخدمات الخارجية" colorClass="text-purple-500">
            <p>نحن لا نشارك بياناتك الشخصية مع أي طرف ثالث. ومع ذلك، تستخدم بعض الميزات خدمات خارجية:</p>
            <ul className="list-disc pr-5 mt-2 space-y-1">
                <li><strong>Google API:</strong> عند استخدام "الميزات الذكية" (مثل ملخص الصفحة أو البحث بالمعنى)، يتم إرسال نص الآيات مع استفسارك إلى خوادم Google لمعالجتها. نحن لا نرسل أي معلومات شخصية. ننصحك بالاطلاع على <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">سياسة خصوصية Google</a>.</li>
                <li><strong>مصادر المحتوى:</strong> يتم جلب صور المصحف، الملفات الصوتية، وبيانات التفسير من مصادر  موثوقة وتحت رخصة استخدام عامة (مثل مجمع الملك فهد لطباعة المصحف الشريف).</li>
            </ul>
          </Section>

          <Section icon="fa-user-shield" title="الأمان والتحكم في بياناتك" colorClass="text-amber-500">
            <p>أمان بياناتك يعتمد على أمان جهازك. لديك السيطرة الكاملة على بياناتك:</p>
            <ul className="list-disc pr-5 mt-2 space-y-1">
              <li><strong>النسخ الاحتياطي:</strong> يمكنك تصدير جميع بياناتك (علامات، خواطر، إعدادات) في أي وقت كملف JSON.</li>
              <li><strong>الاستعادة:</strong> يمكنك استيراد بياناتك من ملف نسخة احتياطية.</li>
              <li><strong>الحذف الكامل:</strong> يمكنك استخدام خيار "إعادة تعيين التطبيق" في الإعدادات لحذف جميع بياناتك من جهازك نهائياً.</li>
            </ul>
          </Section>
          
          <div className="text-center pt-4">
            <p className="font-cairo text-sm text-zinc-600 dark:text-zinc-400">للاستفسارات، يرجى التواصل عبر البريد الإلكتروني: <a href="mailto:UrbannessAR@gmail.com" className="font-mono text-blue-500 hover:underline">UrbannessAR@gmail.com</a></p>
          </div>
        </div>
      </div>
    </div>
  );
};
