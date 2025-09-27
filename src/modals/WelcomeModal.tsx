import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { Riwayah, Theme, SwipeDirection } from '../types';
import type { Reciter } from '../data/quran-data';

// --- Types ---
interface SetupSettings {
  riwayah: Riwayah;
  theme: Theme;
  keepAwake: boolean;
  reciterId: number;
  apiKey: string;
  swipeDirection: SwipeDirection;
}

// --- Constants ---
const progressSteps = [
  { step: 1, icon: 'fa-flag', title: 'ترحيب' },
  { step: 2, icon: 'fa-palette', title: 'التخصيص' },
  { step: 3, icon: 'fa-microphone-alt', title: 'الصوت' },
  { step: 4, icon: 'fa-hand-point-up', title: 'التحكم' },
  { step: 5, icon: 'fa-check-double', title: 'الملخص' },
  { step: 6, icon: 'fa-rocket', title: 'البداية' },
];
const TOTAL_STEPS = 6;


// --- Helper Components ---

const ProgressBar: React.FC<{ currentStep: number }> = ({ currentStep }) => (
    <div className="w-full px-4 sm:px-6 pt-5">
        <div className="flex items-start">
            {progressSteps.map((item, index) => (
                <React.Fragment key={item.step}>
                    <div className="flex flex-col items-center text-center z-10 w-12 sm:w-16">
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                            currentStep > item.step ? 'bg-green-500 text-white' : 
                            currentStep === item.step ? 'bg-blue-600 text-white scale-110 shadow-lg' : 
                            'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600'
                        }`}>
                            <i className={`fas ${currentStep > item.step ? 'fa-check' : item.icon}`}></i>
                        </div>
                        <p className={`mt-2 font-cairo text-xs font-bold transition-colors duration-300 h-8 ${
                            currentStep >= item.step ? 'text-zinc-800 dark:text-zinc-200' : 'text-zinc-400 dark:text-zinc-600'
                        }`}>{item.title}</p>
                    </div>
                    {index < progressSteps.length - 1 && (
                        <div className="flex-1 h-1 bg-zinc-200 dark:bg-zinc-700 relative mt-5">
                             <div className="absolute top-0 right-0 h-full bg-blue-600 transition-all duration-500" style={{ width: currentStep > item.step ? '100%' : '0%' }}></div>
                        </div>
                    )}
                </React.Fragment>
            ))}
        </div>
    </div>
);


const ChoiceCard: React.FC<{ label: string; icon: string; isActive: boolean; onClick: () => void }> = ({ label, icon, isActive, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex-1 flex flex-row items-center justify-center gap-3 sm:gap-4 py-3 px-4 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-100 dark:focus:ring-offset-zinc-950 focus:ring-blue-500 ${
      isActive
        ? 'border-blue-500 bg-blue-500/10 shadow-sm'
        : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700/50'
    }`}
  >
    <i className={`fas ${icon} fa-fw text-lg sm:text-xl ${isActive ? 'text-blue-500' : 'text-zinc-500'}`}></i>
    <span className={`font-cairo font-bold text-sm sm:text-base ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-800 dark:text-zinc-200'}`}>{label}</span>
  </button>
);

const GestureItem: React.FC<{ icon: string, title: string, description: string }> = ({ icon, title, description }) => (
    <div className="flex items-center gap-4 p-3 bg-white dark:bg-zinc-800/50 rounded-lg border border-zinc-200 dark:border-zinc-700/50 w-full text-right">
        <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-blue-100 dark:bg-blue-900/30 rounded-lg flex-shrink-0">
          <i className={`fas ${icon} text-base sm:text-lg text-center text-blue-500`}></i>
        </div>
        <div className="flex-grow">
            <p className="font-cairo text-sm font-semibold text-zinc-800 dark:text-zinc-200">{title}</p>
            <p className="font-rubik text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
        </div>
    </div>
);


const InfoCard: React.FC<{ icon: string; title: string; children: React.ReactNode; color: 'purple' | 'blue' }> = ({ icon, title, children, color }) => {
  const colors = {
    purple: 'from-purple-500 to-indigo-500',
    blue: 'from-blue-500 to-cyan-500'
  };
  return (
    <div className="text-right p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm relative overflow-hidden">
      <div className={`absolute top-0 right-0 h-full w-1.5 bg-gradient-to-b ${colors[color]}`}></div>
      <div className="flex items-start gap-3 pr-3">
        <i className={`fas ${icon} text-base sm:text-lg mt-1 ${color === 'purple' ? 'text-purple-500' : 'text-blue-500'}`}></i>
        <div className="flex-1">
          <h4 className="font-cairo text-sm font-bold text-zinc-800 dark:text-zinc-100">{title}</h4>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">{children}</p>
        </div>
      </div>
    </div>
  );
};

const FinalChoiceButton: React.FC<{ title: string; description: string; icon: string; isPrimary?: boolean; onClick: () => void; }> = ({ title, description, icon, isPrimary, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`w-full p-4 rounded-xl border-2 text-right transition-all duration-200 flex items-center gap-5 transform hover:-translate-y-1 ${
            isPrimary
                ? 'border-blue-500 bg-blue-600 text-white shadow-lg hover:bg-blue-700'
                : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700'
        }`}
    >
        <i className={`fas ${icon} fa-xl sm:fa-2x w-8 text-center ${isPrimary ? 'text-blue-200' : 'text-zinc-500'}`}></i>
        <div>
            <h4 className={`font-cairo font-bold text-sm sm:text-base ${isPrimary ? '' : 'text-zinc-800 dark:text-zinc-100'}`}>{title}</h4>
            <p className={`text-xs ${isPrimary ? 'text-blue-100' : 'text-zinc-500 dark:text-zinc-400'}`}>{description}</p>
        </div>
    </button>
);


const Step: React.FC<{ currentStep: number; stepNumber: number; children: React.ReactNode }> = ({ currentStep, stepNumber, children }) => {
    const isVisible = currentStep === stepNumber;
    const [shouldRender, setShouldRender] = useState(isVisible);

    useEffect(() => {
        if (isVisible) {
            setShouldRender(true);
        } else {
            const timer = setTimeout(() => setShouldRender(false), 400); // Duration should match animation
            return () => clearTimeout(timer);
        }
    }, [isVisible]);

    if (!shouldRender) return null;

    return (
        <div className={`absolute inset-0 w-full h-full flex flex-col items-center justify-center p-4 sm:p-6 ${isVisible ? 'animate-slide-in' : 'animate-slide-out pointer-events-none'}`}>
            {children}
        </div>
    );
};

const CustomReciterDropdown: React.FC<{
    reciters: Reciter[];
    selectedId: number;
    onChange: (id: number) => void;
}> = ({ reciters, selectedId, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const selectedReciter = reciters.find(r => r.id === selectedId) || reciters[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button type="button" onClick={() => setIsOpen(!isOpen)} className="w-full p-3 bg-white dark:bg-zinc-800 rounded-xl border-2 border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-cairo text-sm sm:text-base flex justify-between items-center">
                <span>{selectedReciter.name}</span>
                <i className={`fas fa-chevron-down transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}></i>
            </button>
            {isOpen && (
                <div className="absolute z-10 top-full mt-2 w-full max-h-48 overflow-y-auto custom-scrollbar bg-white dark:bg-zinc-800 rounded-xl border-2 border-zinc-200 dark:border-zinc-700 shadow-lg">
                    {reciters.map(reciter => (
                        <button
                            key={reciter.id}
                            type="button"
                            onClick={() => {
                                onChange(reciter.id);
                                setIsOpen(false);
                            }}
                            className={`w-full text-right p-3 font-cairo text-sm hover:bg-zinc-100 dark:hover:bg-zinc-700 ${selectedId === reciter.id ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : ''}`}
                        >
                            {reciter.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const FeatureCard: React.FC<{ icon: string, text: string }> = ({ icon, text }) => (
    <div className="flex items-center gap-3 p-3 bg-zinc-200/50 dark:bg-zinc-800/50 rounded-lg border border-zinc-300/50 dark:border-zinc-700/50">
        <i className={`fas ${icon} text-blue-500 w-4 text-center`}></i>
        <span className="font-cairo text-xs font-semibold text-zinc-700 dark:text-zinc-300">{text}</span>
    </div>
);

const SummaryItem: React.FC<{ icon: string; label: string; value: string }> = ({ icon, label, value }) => (
    <div className="flex items-center justify-between p-3 bg-white dark:bg-zinc-800/50 rounded-lg border border-zinc-200 dark:border-zinc-700/50 w-full">
        <div className="flex items-center gap-3">
            <i className={`fas ${icon} text-zinc-500 w-5 text-center`}></i>
            <span className="font-cairo text-sm text-zinc-600 dark:text-zinc-400">{label}</span>
        </div>
        <span className="font-cairo text-sm font-bold text-zinc-900 dark:text-zinc-100">{value}</span>
    </div>
);

// --- Main Component ---
export const WelcomeModal: React.FC<{
  isOpen: boolean;
  onComplete: (settings: SetupSettings, startDownload: boolean) => void;
  reciters_hafs: Reciter[];
  reciters_warsh: Reciter[];
}> = ({ isOpen, onComplete, reciters_hafs, reciters_warsh }) => {
  const [step, setStep] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const [settings, setSettings] = useState<SetupSettings>({
    riwayah: 'hafs',
    theme: 'light',
    keepAwake: true,
    reciterId: reciters_hafs[0].id,
    apiKey: '',
    swipeDirection: 'horizontal',
  });

  const updateSetting = <K extends keyof SetupSettings>(key: K, value: SetupSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };
  
  const reciterList = useMemo(() => (settings.riwayah === 'hafs' ? reciters_hafs : reciters_warsh), [settings.riwayah, reciters_hafs, reciters_warsh]);

  useEffect(() => {
    if (!reciterList.some(r => r.id === settings.reciterId)) {
      updateSetting('reciterId', reciterList[0].id);
    }
  }, [settings.riwayah, reciterList, settings.reciterId]);

  const nextStep = () => {
    if (step >= TOTAL_STEPS) return;
    setIsTransitioning(true);
    setTimeout(() => {
        setStep(s => s + 1);
        setIsTransitioning(false);
    }, 300);
  };

  const prevStep = () => {
    if (step <= 1) return;
    setIsTransitioning(true);
    setTimeout(() => {
        setStep(s => s - 1);
        setIsTransitioning(false);
    }, 300);
  };
  
  const handleFinalChoice = (startDownload: boolean) => {
    onComplete(settings, startDownload);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="bg-zinc-100 dark:bg-zinc-950 rounded-2xl shadow-2xl w-full max-w-md sm:max-w-xl md:max-w-3xl border border-zinc-200 dark:border-zinc-800 flex flex-col max-h-[95vh] sm:max-h-[90vh] overflow-hidden">
        <ProgressBar currentStep={step} />
        <div className="flex-grow text-center relative overflow-hidden min-h-[420px] sm:min-h-[460px]">
          {isTransitioning && (
             <div className="absolute inset-0 bg-zinc-100/50 dark:bg-zinc-950/50 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="w-8 h-8 border-2 border-dashed rounded-full animate-spin border-blue-500"></div>
             </div>
          )}

          <Step currentStep={step} stepNumber={1}>
              <div className="relative text-center flex flex-col items-center px-2 sm:px-4">
                  <i className="fas fa-quran text-5xl sm:text-6xl text-blue-500 mb-3 animate-pop"></i>
                  <h2 className="font-cairo text-lg sm:text-xl text-zinc-600 dark:text-zinc-400">مرحباً بك في</h2>
                  <h1 className="font-cairo text-4xl sm:text-5xl font-extrabold text-zinc-900 dark:text-zinc-100">النسخة</h1>
                  <p className="font-cairo text-base sm:text-lg text-zinc-700 dark:text-zinc-300 mt-1">مصحف جامع لروايتي حفص وورش</p>
                  <p className="font-rubik text-xs text-zinc-500 dark:text-zinc-400 mt-3 max-w-sm">تطبيق قرآني شامل يهدف إلى توفير تجربة قراءة وتدبر مميزة، مع خدمات تفاعلية غنية لكل صفحة وآية.</p>
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-xl"><FeatureCard icon="fa-lightbulb" text="معاني الكلمات" /><FeatureCard icon="fa-graduation-cap" text="أحكام التجويد" /><FeatureCard icon="fa-book-open" text="تفسير ميسر" /><FeatureCard icon="fa-book-reader" text="تفسير السعدي" /><FeatureCard icon="fa-globe-africa" text="ترجمة إنجليزية" /><FeatureCard icon="fa-comment-dots" text="خواطر وتدبرات" /><FeatureCard icon="fa-puzzle-piece" text="مراجعة الحفظ" /><FeatureCard icon="fa-brain" text="خدمات ذكية" /></div>
              </div>
          </Step>
          <Step currentStep={step} stepNumber={2}>
              <h2 className="font-cairo text-2xl sm:text-3xl font-bold text-zinc-800 dark:text-zinc-100 mb-6">خصص تجربتك</h2>
              <div className="w-full grid md:grid-cols-2 md:gap-x-6 md:gap-y-4 space-y-4 md:space-y-0"><div className="space-y-2"><label className="font-cairo text-sm sm:text-base font-semibold text-zinc-600 dark:text-zinc-400 mb-2 block text-right">اختر الرواية</label><div className="flex gap-3"><ChoiceCard label="حفص" icon="fa-book-open" isActive={settings.riwayah === 'hafs'} onClick={() => updateSetting('riwayah', 'hafs')} /><ChoiceCard label="ورش" icon="fa-feather-alt" isActive={settings.riwayah === 'warsh'} onClick={() => updateSetting('riwayah', 'warsh')} /></div></div><div className="space-y-2"><label className="font-cairo text-sm sm:text-base font-semibold text-zinc-600 dark:text-zinc-400 mb-2 block text-right">اختر السمة</label><div className="flex gap-3"><ChoiceCard label="فاتح" icon="fa-sun" isActive={settings.theme === 'light'} onClick={() => updateSetting('theme', 'light')} /><ChoiceCard label="داكن" icon="fa-moon" isActive={settings.theme === 'dark'} onClick={() => updateSetting('theme', 'dark')} /></div></div><div className="space-y-2 md:col-span-2"><label className="font-cairo text-sm sm:text-base font-semibold text-zinc-600 dark:text-zinc-400 mb-2 block text-right">اتجاه قلب الصفحات</label><div className="flex gap-3"><ChoiceCard label="جانبي" icon="fa-arrows-alt-h" isActive={settings.swipeDirection === 'horizontal'} onClick={() => updateSetting('swipeDirection', 'horizontal')} /><ChoiceCard label="رأسي" icon="fa-arrows-alt-v" isActive={settings.swipeDirection === 'vertical'} onClick={() => updateSetting('swipeDirection', 'vertical')} /></div></div></div>
          </Step>
          <Step currentStep={step} stepNumber={3}>
              <h2 className="font-cairo text-2xl sm:text-3xl font-bold text-zinc-800 dark:text-zinc-100 mb-6">الصوت والميزات الذكية</h2>
              <div className="w-full grid md:grid-cols-2 md:gap-x-6 md:gap-y-4 space-y-4 md:space-y-0"><div className="space-y-2"><label className="font-cairo text-sm sm:text-base font-semibold text-zinc-600 dark:text-zinc-400 mb-2 block text-right">القارئ المفضل لرواية {settings.riwayah === 'hafs' ? 'حفص' : 'ورش'}</label><CustomReciterDropdown reciters={reciterList} selectedId={settings.reciterId} onChange={(id) => updateSetting('reciterId', id)} /></div><div className="space-y-2"><label htmlFor="api-key-input" className="font-cairo text-sm sm:text-base font-semibold text-zinc-600 dark:text-zinc-400 block text-right">الميزات الذكية (اختياري)</label><textarea id="api-key-input" value={settings.apiKey} onChange={e => updateSetting('apiKey', e.target.value)} rows={2} placeholder="أدخل مفتاح API هنا لتفعيلها" className="w-full bg-white dark:bg-zinc-800 p-3 rounded-xl border-2 border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs sm:text-sm"></textarea><InfoCard icon="fa-brain" title="ملاحظة حول الميزات الذكية" color="purple">تعتمد الميزات الذكية على الذكاء الاصطناعي، وتتطلب اتصالاً بالإنترنت. قد لا تكون النتائج دقيقة دائماً ويُنصح بمراجعتها.</InfoCard></div></div>
          </Step>
          <Step currentStep={step} stepNumber={4}>
              <h2 className="font-cairo text-2xl sm:text-3xl font-bold text-zinc-800 dark:text-zinc-100 mb-6">إيماءات التحكم</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg text-sm"><GestureItem icon="fa-arrows-alt-h" title="السحب الأفقي" description="لتقليب الصفحات يميناً ويساراً" /><GestureItem icon="fa-object-ungroup" title="لمس الزاويتين معاً" description="للدخول والخروج من وضع التركيز" /><GestureItem icon="fa-hand-rock" title="الضغط المطول" description="لتفعيل وضع ملء الشاشة" /><GestureItem icon="fa-search-plus" title="القرص للتكبير" description="لتكبير وتصغير عرض الصفحة" /></div>
          </Step>
          <Step currentStep={step} stepNumber={5}>
              <h2 className="font-cairo text-2xl sm:text-3xl font-bold text-zinc-800 dark:text-zinc-100 mb-6">ملخص اختياراتك</h2>
              <div className="w-full max-w-sm space-y-2">
                  <SummaryItem icon="fa-book-open" label="الرواية" value={settings.riwayah === 'hafs' ? 'حفص' : 'ورش'} />
                  <SummaryItem icon="fa-palette" label="السمة" value={settings.theme === 'light' ? 'فاتح' : 'داكن'} />
                  <SummaryItem icon="fa-microphone-alt" label="القارئ" value={reciterList.find(r => r.id === settings.reciterId)?.name || 'غير محدد'} />
                  <SummaryItem icon="fa-arrows-alt" label="التقليب" value={settings.swipeDirection === 'horizontal' ? 'جانبي' : 'رأسي'} />
                  <SummaryItem icon="fa-brain" label="الميزات الذكية" value={settings.apiKey ? 'مفعلة' : 'غير مفعلة'} />
              </div>
          </Step>
          <Step currentStep={step} stepNumber={6}>
              <h2 className="font-cairo text-2xl sm:text-3xl font-bold text-zinc-800 dark:text-zinc-100 mb-6">جاهز للبدء!</h2>
              <div className="w-full max-w-sm space-y-4">
                  <InfoCard icon="fa-cloud-download-alt" title="الاستخدام دون اتصال (اختياري)" color="blue">
                     لتجربة سلسة وسريعة، يمكنك تحميل بيانات المصحف كاملة على جهازك. يمكنك القيام بذلك لاحقاً من الإعدادات.
                  </InfoCard>
                  <FinalChoiceButton
                      title="البدء الآن (بدون تحميل)"
                      description="سيتم تحميل الصفحات عند الحاجة إليها."
                      icon="fa-paper-plane"
                      isPrimary
                      onClick={() => handleFinalChoice(false)}
                  />
                  <FinalChoiceButton
                      title="البدء وتحميل البيانات"
                      description="تجربة كاملة دون الحاجة للإنترنت لاحقاً."
                      icon="fa-rocket"
                      onClick={() => handleFinalChoice(true)}
                  />
              </div>
          </Step>
        </div>
        
        <div className="flex justify-between items-center p-4 border-t border-zinc-200 dark:border-zinc-800">
          <button onClick={prevStep} disabled={step === 1} className="px-5 py-2 rounded-lg font-cairo text-sm font-semibold bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed">
              <i className="fas fa-arrow-right ml-2"></i>
              <span>السابق</span>
          </button>
          {step < TOTAL_STEPS ? (
              <button onClick={nextStep} className="px-5 py-2 rounded-lg font-cairo text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-lg">
                  <span>التالي</span>
                  <i className="fas fa-arrow-left mr-2"></i>
              </button>
          ) : <div className="w-[105px]"></div>}
        </div>
      </div>
    </div>
  );
};