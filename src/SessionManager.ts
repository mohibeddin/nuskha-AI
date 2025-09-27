// src/SessionManager.ts

export type SessionSnapshot = {
  v: 2;                      // رقم مخطط (Schema) لتحديثات مستقبلية
  t: number;                 // طابع زمني
  page: number;
  desktopView: string;
  modal: 'none'|'ayah'|'review'|'local_data'|'fawaed'|'tadabburat'|'quran_text'|'gemini_summary'|'gemini_page_study'|'riwayah_comparison'|'features'|'notes';
  ayahId?: number;
  activeTab?: string;        // تبويب "خدمات الآية"
  scroll?: { page?: number; ayahHeader?: number; ayahContent?: number; };
  audio?: { rate?: number; isPlaying?: boolean };
  review?: {
    state: 'results'|'idle'; // نبقي "playing" اختياريًا لمرحلة لاحقة
    results?: any[];         // نفس البنية التي تعرضها شاشة النتائج
  };
  selectedLocalFeature?: string;
  geminiModalType?: 'summary' | 'study' | 'riwayah_comparison';
};

const KEY = 'quranapp/session_v2';

export function loadSnapshot(): SessionSnapshot | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (obj?.v !== 2) {
      localStorage.removeItem(KEY); // Clean up old version
      return null;
    }
    return obj as SessionSnapshot;
  } catch { return null; }
}

let queued: any = null;
export function saveSnapshot(snap: Partial<SessionSnapshot>) {
  try {
    // تقليل الكتابة: دمج وتأخير بسيط
    const currentSession = queued || loadSnapshot() || {};
    queued = { ...currentSession, ...snap, v: 2, t: Date.now() };

    window.clearTimeout((saveSnapshot as any)._tid);
    (saveSnapshot as any)._tid = window.setTimeout(() => {
      localStorage.setItem(KEY, JSON.stringify(queued));
      queued = null;
    }, 300);
  } catch { /* تجاهل */ }
}

export function clearSnapshot() {
  try { localStorage.removeItem(KEY); } catch {}
}
