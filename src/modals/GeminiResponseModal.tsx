import React, { useState, useEffect } from 'react';
import { PageLoader } from '../components/PageLoader';
import type { Favorite, Favoriteable, FavoriteType } from '../types';

// --- مكونات مساعدة ---

const NavButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
    <button
        className="w-9 h-9 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        {...props}
    >
        {children}
    </button>
);

const FontButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
    <button
        className="w-9 h-9 flex items-center justify-center font-bold rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
        {...props}
    >
        <i className={`fas ${children === '+' ? 'fa-plus' : 'fa-minus'} text-xs`}></i>
    </button>
);

/**
 * @component AiResponseSection
 * @description مكون لعرض قسم من استجابة الذكاء الاصطناعي مع عنوان وأيقونة.
 */
export const AiResponseSection: React.FC<{ icon: string; title: string; colorClass: string; children: React.ReactNode; }> = ({ icon, title, colorClass, children }) => (
    <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700/50 shadow-sm">
        <h4 className={`flex items-center gap-3 font-cairo text-lg font-bold mb-3 pb-2 border-b-2 ${colorClass} border-opacity-30`}>
            <i className={`fas ${icon} ${colorClass}`}></i>
            <span>{title}</span>
        </h4>
        <div className="font-rubik text-zinc-700 dark:text-zinc-300 space-y-2 leading-relaxed">
            {children}
        </div>
    </div>
);

/**
 * @component LoadingState
 * @description مكون لعرض حالة التحميل أثناء جلب البيانات من Gemini API.
 */
const LoadingState: React.FC = () => (
    <div className="flex flex-col items-center justify-center min-h-[200px]">
        <PageLoader />
        <p className="mt-4 font-cairo text-zinc-600 dark:text-zinc-400">جاري تحليل البيانات...</p>
        <p className="text-sm font-rubik text-zinc-500 dark:text-zinc-500">(قد يستغرق بضع ثوانٍ)</p>
    </div>
);

/**
 * @component GeminiResponseModal
 * @description نافذة منبثقة لعرض الاستجابات من Gemini API.
 * هي نافذة ديناميكية يمكنها عرض أنواع مختلفة من المحتوى (ملخص، تدارس، مقارنة الروايات).
 */
export const GeminiResponseModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: any; // محتوى الاستجابة (JSON)
  isLoading: boolean;
  type: 'summary' | 'study' | 'riwayah_comparison'; // نوع المحتوى لتحديد كيفية عرضه
  onNextPage: () => void;
  onPrevPage: () => void;
  onReturnToFeatures: () => void;
  currentPage: number;
  totalPages: number;
  isFavorited: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number) => Favorite | undefined;
  onToggleFavorite: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number) => void;
  onSharePage: () => void;
}> = ({ isOpen, onClose, title, content, isLoading, type, onNextPage, onPrevPage, onReturnToFeatures, currentPage, totalPages, isFavorited, onToggleFavorite, onSharePage }) => {
  // حالة لإدارة حجم خط المحتوى
  const [contentFontSize, setContentFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('gemini_content_font_size');
    return saved ? parseInt(saved, 10) : 16;
  });

  // تأثير لحفظ حجم الخط في التخزين المحلي عند تغييره
  useEffect(() => {
    localStorage.setItem('gemini_content_font_size', String(contentFontSize));
  }, [contentFontSize]);
  
  if (!isOpen) return null;
  
  // تحديد الخدمة الحالية لإدارة المفضلة
  const featureMap: Record<typeof type, Favoriteable> = {
    summary: 'ai_summary',
    study: 'ai_page_study',
    riwayah_comparison: 'riwayah_comparison',
  };
  const feature = featureMap[type];
  const isCurrentlyFavorited = isFavorited('page_feature', currentPage, feature);

  const handleToggleFavoriteClick = () => {
      onToggleFavorite('page_feature', currentPage, feature);
  };

  // دوال التحكم بحجم الخط
  const FONT_STEP = 1;
  const MIN_FONT = 12;
  const MAX_FONT = 24;
  const changeContentFont = (amount: number) => {
      setContentFontSize(prev => Math.max(MIN_FONT, Math.min(MAX_FONT, prev + amount)));
  };
  
  // دالة مساعدة لعرض قوائم النقاط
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
  
  // --- دوال عرض المحتوى حسب النوع ---

  const renderSummaryContent = () => {
    if (typeof content !== 'object' || content === null) {
      if (typeof content === 'string') return <p className="text-center">{content}</p>;
      return <LoadingState />;
    }
    const { central_message_and_meaning, main_topics_map, practical_guidance } = content;
    return (
      <div className="space-y-4" style={{ fontSize: `${contentFontSize}px`, lineHeight: 1.8 }}>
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

  const renderStudyContent = () => {
    if (typeof content !== 'object' || content === null) {
        if (typeof content === 'string') return <p className="text-center">{content}</p>;
        return <LoadingState />;
    }
    const { 
        context_and_revelation, 
        thematic_and_narrative_analysis, 
        rulings_and_legislative_purposes,
        major_tafsirs_summary,
        rhetorical_subtleties,
        contemplation_axes
    } = content;

    return (
      <div className="space-y-4" style={{ fontSize: `${contentFontSize}px`, lineHeight: 1.8 }}>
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

  const renderRiwayahComparisonContent = () => {
    if (!content || typeof content !== 'object' || content.error) {
      return <p className="text-center">{content?.error || 'لا توجد بيانات.'}</p>;
    }

    const { systematic_differences, word_specific_differences, impact_on_meaning, verse_count_differences } = content;

    return (
      <div className="space-y-4" style={{ fontSize: `${contentFontSize}px`, lineHeight: 1.8 }}>
        <AiResponseSection icon="fa-ruler-combined" title="فروقات الأصول" colorClass="text-amber-500">
          {systematic_differences && systematic_differences.length > 0 ? (
            <div className="space-y-3">
              {systematic_differences.map((diff: any, index: number) => (
                <div key={index}>
                  <h5 className="font-cairo font-semibold text-zinc-800 dark:text-zinc-200">{diff.rule_name}:</h5>
                  <p>{diff.explanation}</p>
                  {diff.occurrences && diff.occurrences.length > 0 && (
                    <ul className="list-disc pr-5 mt-1 text-sm">
                      {diff.occurrences.map((occ: string, i: number) => <li key={i}>{occ}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-zinc-500 dark:text-zinc-400">لا توجد فروقات أصولية في هذه الصفحة.</p>}
        </AiResponseSection>

        <AiResponseSection icon="fa-file-word" title="فروقات الفرش (الكلمات المفردة)" colorClass="text-cyan-500">
          {word_specific_differences && word_specific_differences.length > 0 ? (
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
          {impact_on_meaning && impact_on_meaning.length > 0 ? (
            <div className="space-y-3">
              {impact_on_meaning.map((impact: any, index: number) => (
                <div key={index}>
                  <p><strong className="font-uthmani">{impact.word_in_script}:</strong> {impact.explanation}</p>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-zinc-500 dark:text-zinc-400">لا يوجد أثر ملحوظ على المعنى.</p>}
        </AiResponseSection>
        
        <AiResponseSection icon="fa-sort-numeric-down" title="الاختلاف في عدّ الآي والرسم" colorClass="text-indigo-500">
          <p>{verse_count_differences || "لا توجد فروقات مذكورة."}</p>
        </AiResponseSection>
      </div>
    );
  };

  // دالة لاختيار طريقة العرض المناسبة
  const renderContent = () => {
    if (type === 'riwayah_comparison') return renderRiwayahComparisonContent();
    if (type === 'study') return renderStudyContent();
    return renderSummaryContent();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-zinc-300 dark:border-zinc-700 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-3 border-b border-zinc-300 dark:border-zinc-700 flex-shrink-0">
           <h3 className="font-cairo text-base sm:text-lg lg:text-xl text-zinc-900 dark:text-zinc-100 truncate">
                <span className="sm:hidden">{title.replace(' بالذكاء الاصطناعي', '')} بـ AI - صفحة {currentPage}</span>
                <span className="hidden sm:inline">{title} - صفحة {currentPage}</span>
            </h3>
          <div className="flex items-center gap-1 sm:gap-2">
            <button 
              onClick={onSharePage}
              className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              aria-label="مشاركة" title="مشاركة"
            >
              <i className="fas fa-share-alt text-lg"></i>
            </button>
            <button 
              onClick={handleToggleFavoriteClick}
              className={`w-9 h-9 flex items-center justify-center rounded-full hover:bg-yellow-400/20 transition-colors ${isCurrentlyFavorited ? 'text-yellow-400' : 'text-zinc-400 hover:text-yellow-400'}`}
              aria-label="إضافة للمفضلة" title="إضافة للمفضلة"
            ><i className={`${isCurrentlyFavorited ? 'fas' : 'far'} fa-star text-lg`}></i></button>
            <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-red-500 dark:hover:text-red-400 transition-colors" aria-label="إغلاق">
              <i className="fas fa-times fa-lg"></i>
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar">
          {isLoading ? (
            <LoadingState />
          ) : (
            <div className="quran-content" dir="rtl">{renderContent()}</div>
          )}
        </div>

        <footer className="p-2 border-t border-zinc-300 dark:border-zinc-700 flex-shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm flex items-center justify-center gap-3 sm:gap-4">
            <FontButton onClick={() => changeContentFont(-FONT_STEP)} title="تصغير الخط">-</FontButton>
            <NavButton onClick={onPrevPage} disabled={currentPage <= 1} title="الصفحة السابقة"><i className="fas fa-chevron-right text-base"></i></NavButton>
            <NavButton onClick={onReturnToFeatures} title="العودة للخدمات"><i className="fas fa-th-large text-lg"></i></NavButton>
            <NavButton onClick={onNextPage} disabled={currentPage >= totalPages} title="الصفحة التالية"><i className="fas fa-chevron-left text-base"></i></NavButton>
            <FontButton onClick={() => changeContentFont(FONT_STEP)} title="تكبير الخط">+</FontButton>
        </footer>
      </div>
    </div>
  );
};