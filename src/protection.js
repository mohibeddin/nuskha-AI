/* src/protection.js
 * Allowlist + Canonical redirect + HTTPS + Frame guard + Anti-copy (desktop) + DevTools block (prod)
 * ملاحظة: منع أدوات المطوّر والنسخ في الواجهة الأمامية هو ردعٌ لا حصانة مطلقة.
 */

(() => {
  'use strict';

  // ===================[ الإعدادات ]===================
  const CFG = Object.freeze({
    // النطاقات المسموح بها:
    allowedDomains: [
      'nuskha.vercel.app',
      'nuskha-ai.netlify.app',
      'urbannessar.ct.ws',
      'localhost',
      '127.0.0.1'
    ],
    // تحويل النطاقات غير المسموح بها إلى هذا النطاق:
    canonicalDomain: 'nuskha.vercel.app',
    allowSubdomains: true,     // اسمح بالساب-دومينات للنطاقات المذكورة
    enforceHttps: true,        // فرض HTTPS على غير المحلي
    enableFrameGuard: true,    // منع التضمين داخل iframe

    // منع أدوات المطوّر في الإنتاج وعلى النطاقات المسموح بها فقط
    blockDevtoolsInProd: true,
    devtoolsThreshold: 150,    // حساسية اكتشاف فتح أدوات المطوّر (فارق الأبعاد)

    // منع النسخ والزر الأيمن على سطح المكتب فقط (يُسمح باللصق دومًا)
    blockCopyDesktop: true,

    // رسائل مساعدة في التطوير
    verboseInDev: true,
  });

  // ===================[ كشف البيئة ]===================
  const ENV = (() => {
    const mode =
      (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.MODE) ||
      (typeof process !== 'undefined' && process.env && process.env.NODE_ENV) ||
      'production';
    const isProd = String(mode).toLowerCase() === 'production';
    const isDev = !isProd;
    return { mode, isProd, isDev };
  })();

  // ===================[ أدوات مساعدة ]===================
  const stripWww = (d) => (d || '').replace(/^www\./i, '').trim();

  const safeHostname = () => {
    try { return stripWww((window.location.hostname || '').trim()); } catch { return ''; }
  };

  const isLocalHost = (h) =>
    !!h && (h === 'localhost' || h === '127.0.0.1' || h.endsWith('.localhost'));

  const isHttps = () => {
    try { return window.location.protocol === 'https:'; } catch { return false; }
  };

  const isAllowedHost = (host) => {
    if (!host) return false;
    const h = stripWww(host);
    const list = CFG.allowedDomains.map(stripWww).filter(Boolean);
    for (const d of list) {
      if (h === d) return true;
      if (CFG.allowSubdomains && h.endsWith('.' + d)) return true;
      if (d === 'localhost' && isLocalHost(h)) return true;
    }
    return false;
  };

  const redirectTo = (url) => { try { window.location.replace(url); } catch { window.location.href = url; } };

  const redirectToCanonical = (reason) => {
    const target = stripWww(CFG.canonicalDomain || '');
    if (!target) return;

    // أثناء التطوير على المحلي، لا تحوِّل (لتسهيل العمل)
    const host = safeHostname();
    if (ENV.isDev && isLocalHost(host)) {
      if (CFG.verboseInDev) console.warn('[PROTECTION] (DEV) skip canonical:', reason);
      return;
    }

    try {
      const u = new URL(window.location.href);
      u.hostname = target;
      if (CFG.enforceHttps && !isLocalHost(target)) u.protocol = 'https:';
      redirectTo(u.toString()); // يحافظ على المسار والاستعلام والهاش
    } catch {
      redirectTo(`https://${target}`);
    }
  };

  // ===================[ حُرّاس أساسيون ]===================
  const runAllowlistGuard = () => {
    const host = safeHostname();
    if (!host) return; // حالات نادرة
    if (!isAllowedHost(host)) {
      redirectToCanonical(`Host "${host}" not allowed`);
    }
  };

  const runHttpsGuard = () => {
    if (!CFG.enforceHttps) return;
    const host = safeHostname();
    if (isLocalHost(host)) return;
    if (!isHttps()) {
      try {
        const u = new URL(window.location.href);
        u.protocol = 'https:';
        redirectTo(u.toString());
      } catch {
        redirectToCanonical('HTTPS required');
      }
    }
  };

  const runFrameGuard = () => {
    if (!CFG.enableFrameGuard) return;
    try {
      if (window.top !== window.self) {
        try { window.top.location = window.self.location; } catch {}
        redirectToCanonical('Framing blocked');
      }
    } catch {
      redirectToCanonical('Framing (cross-origin) blocked');
    }
  };

  // ===================[ منع النسخ والزر الأيمن (سطح المكتب فقط) ]===================
  const isEditable = (el) => {
    if (!el || el === document) return false;
    const tag = (el.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return true;
    if (el.isContentEditable) return true;
    return isEditable(el.parentElement);
  };

  let lastPointerType = 'mouse';
  const installCopyAndMouseGuards = () => {
    if (!CFG.blockCopyDesktop) return;

    // تتبُّع نوع المؤشر للتمييز بين الفأرة واللمس
    window.addEventListener('pointerdown', (e) => {
      lastPointerType = e.pointerType || 'mouse';
    }, { capture: true, passive: true });

    // منع النقر بالزر الأيمن على سطح المكتب فقط
    document.addEventListener('contextmenu', (e) => {
      if (lastPointerType === 'mouse' && !isEditable(e.target)) {
        e.preventDefault();
      }
    }, { capture: true });

    // منع النسخ خارج الحقول القابلة للتحرير (السماح باللصق دومًا)
    document.addEventListener('copy', (e) => {
      if (!isEditable(e.target)) {
        e.preventDefault();
      }
    }, { capture: true });

    // منع اختصارات النسخ/أدوات المطور الشائعة خارج الحقول القابلة للتحرير
    document.addEventListener('keydown', (e) => {
      const k = (e.key || '').toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;
      if (isEditable(e.target)) return;

      // لا نمنع اللصق (Ctrl/Cmd+V) بناءً على طلبك
      const blockCombos =
        (ctrl && k === 'c') ||                     // نسخ
        (k === 'f12') ||                           // F12
        (ctrl && shift && ['i', 'j', 'c'].includes(k)) || // فتح أدوات المطوّر
        (ctrl && k === 'u');                       // عرض المصدر

      if (blockCombos) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    }, { capture: true });
  };

  // ===================[ منع أدوات المطوّر (إنتاج فقط) ]===================
  let devtoolsTimer = null;
  const runDevtoolsBlocker = () => {
    const host = safeHostname();
    const shouldRun =
      CFG.blockDevtoolsInProd &&
      ENV.isProd &&
      isAllowedHost(host) &&                  // فقط على نطاقاتك
      !isLocalHost(host);                     // ليس على المحلي

    if (!shouldRun) return;

    const threshold = CFG.devtoolsThreshold;

    const detect = () => {
      try {
        const wGap = Math.abs((window.outerWidth || 0) - (window.innerWidth || 0));
        const hGap = Math.abs((window.outerHeight || 0) - (window.innerHeight || 0));
        const suspected = wGap > threshold || hGap > threshold;
        if (suspected) {
          redirectToCanonical('DevTools suspected');
        }
      } catch {
        // تجاهل أي استثناءات
      }
    };

    // فحص مبدئي ثم دوري
    detect();
    devtoolsTimer = window.setInterval(detect, 1200);
  };

  const stopDevtoolsBlocker = () => {
    if (devtoolsTimer) {
      clearInterval(devtoolsTimer);
      devtoolsTimer = null;
    }
  };

  // ===================[ التنفيذ والترتيب ]===================
  try {
    // علامة تشغيل للفحص اليدوي
    window.__PROTECTION_ACTIVE__ = 'yes';
    try { document.documentElement.setAttribute('data-protection', 'active'); } catch {}

    runAllowlistGuard();  // التحويل إلى النطاق الرسمي إن لم يكن ضمن المسموح
    runHttpsGuard();      // فرض HTTPS على غير المحلي
    runFrameGuard();      // منع التضمين
    installCopyAndMouseGuards(); // منع النسخ والزر الأيمن (سطح المكتب فقط)
    runDevtoolsBlocker(); // منع أدوات المطوّر (إنتاج فقط)

    if (ENV.isDev && CFG.verboseInDev) {
      console.warn('[PROTECTION] Dev mode active. Canonical redirect disabled on localhost.');
    } else if (ENV.isProd) {
      try { console.log('%cProtection active', 'font-weight:bold;'); } catch {}
    }
  } catch (err) {
    try { console.error('[PROTECTION] Unexpected error:', err); } catch {}
    // في حال أي خطأ غير متوقع، نعود إلى النطاق الرسمي بدل شاشة بيضاء
    redirectToCanonical('Unexpected error');
  }

  window.addEventListener('beforeunload', stopDevtoolsBlocker);
})();
