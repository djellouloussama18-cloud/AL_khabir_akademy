    function getCookie(name) {
      const match = document.cookie.match('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)');
      return match ? match.pop() : '';
    }

    function sendTrackingEvent(eventName, extraData) {
      const eventId = eventName.toLowerCase() + '_' + Date.now();
      const fbc = getCookie('_fbc');
      const fbp = getCookie('_fbp');

      if (typeof fbq !== 'undefined') {
        fbq('track', eventName, extraData || {}, { eventID: eventId });
      }

      fetch(ORDER_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(Object.assign({
          eventName: eventName,
          eventId: eventId,
          fbc: fbc,
          fbp: fbp,
          userAgent: navigator.userAgent
        }, extraData || {}))
      }).catch(function (err) {
        console.error('فشل إرسال حدث التتبع (' + eventName + '):', err);
      });
    }

    // ---- Scroll-reveal animations ----
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
    } else {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
    }

    // ---- FAQ Accordion ----
    document.querySelectorAll('.faq-q').forEach(q => {
      const item = q.parentElement;
      const answer = item ? item.querySelector('.faq-a') : null;
      if (answer) {
        answer.addEventListener('transitionend', (e) => {
          if (e.propertyName === 'max-height' && item.classList.contains('open')) {
            answer.style.maxHeight = 'none';
          }
        });
      }
      const toggleFaq = () => {
        if (!item) return;
        const isOpen = item.classList.contains('open');
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.querySelectorAll('.faq-item.open').forEach(el => {
          el.classList.remove('open');
          const btn = el.querySelector('.faq-q');
          const ans = el.querySelector('.faq-a');
          if (btn) btn.setAttribute('aria-expanded', 'false');
          if (ans) {
            if (!reduce && ans.style.maxHeight === 'none') {
              ans.style.maxHeight = ans.scrollHeight + 'px';
              void ans.offsetHeight;
            }
            ans.style.maxHeight = '0px';
          }
        });
        if (!isOpen) {
          item.classList.add('open');
          q.setAttribute('aria-expanded', 'true');
          if (answer) {
            if (reduce) {
              answer.style.maxHeight = 'none';
            } else {
              const h = answer.scrollHeight;
              answer.style.maxHeight = (h > 0 ? h : 1500) + 'px';
            }
          }
        }
      };
      q.addEventListener('click', toggleFaq);
      q.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFaq();
        }
      });
    });

    // ---- Audience Tabs ----
    document.querySelectorAll('.au-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const idx = tab.dataset.tab;
        document.querySelectorAll('.au-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.au-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.querySelector(`.au-panel[data-panel="${idx}"]`).classList.add('active');
      });
    });

    // ---- Smooth scroll helper + Global Floating CTA ----
    function prefersReducedMotion() {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function goToOrderForm(offerKey) {
      if (offerKey && typeof selectOffer === 'function') selectOffer(offerKey);
      const form = document.getElementById('order-form');
      if (!form) return;
      form.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () {
        const nameInput = document.getElementById('fullName');
        if (nameInput && !nameInput.value.trim()) {
          try { nameInput.focus({ preventScroll: true }); } catch (err) { nameInput.focus(); }
        }
      }, prefersReducedMotion() ? 0 : 450);
    }

    const globalCta = document.getElementById('globalCta');
    const orderForm = document.getElementById('order-form');
    const heroCta = document.getElementById('heroCta');
    const ctaState = { form: false, hero: !!heroCta };

    function refreshGlobalCta() {
      if (!globalCta) return;
      globalCta.classList.toggle('visible', !ctaState.form && !ctaState.hero);
      globalCta.setAttribute('aria-hidden', (!ctaState.form && !ctaState.hero) ? 'false' : 'true');
    }

    if ('IntersectionObserver' in window) {
      if (orderForm) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) { ctaState.form = entry.isIntersecting; });
          refreshGlobalCta();
        }, { threshold: 0 }).observe(orderForm);
      }
      if (heroCta) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) { ctaState.hero = entry.isIntersecting; });
          refreshGlobalCta();
        }, { threshold: 0 }).observe(heroCta);
      }
    } else {
      ctaState.hero = false;
      refreshGlobalCta();
    }

    if (globalCta) {
      globalCta.addEventListener('click', function (e) {
        e.preventDefault();
        goToOrderForm();
      });
    }

    document.querySelectorAll('#heroCta, .ekb-navbar-cta, .block-cta .cta-btn').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        goToOrderForm();
      });
    });

    // ---- Testimonials carousel arrows ----
    const testimonialsTrack = document.getElementById('testimonialsTrack');
    const tArrowLeft = document.getElementById('tArrowLeft');
    const tArrowRight = document.getElementById('tArrowRight');
    if (testimonialsTrack && tArrowLeft && tArrowRight) {
      tArrowLeft.addEventListener('click', function () {
        testimonialsTrack.scrollBy({ left: 360, behavior: 'smooth' });
      });
      tArrowRight.addEventListener('click', function () {
        testimonialsTrack.scrollBy({ left: -360, behavior: 'smooth' });
      });
    }

    // ================================================================
    // TODO: ربط حقيقي لـ API شركة التوصيل بعد ربط شوبيفاي
    // ================================================================

    // ---- Google Apps Script endpoint (أدخل الرابط بعد النشر) ----
    const ORDER_ENDPOINT = "https://script.google.com/macros/s/AKfycbwlSgaQ6atScPT6QJjeu20q70Z2LYGcuMYd9RVjd4a3asGbpXVe_UN1Q8RKTExOAvadaw/exec";

    // ---- Inside-the-book preview video ----
    // ضع رابط الفيديو النهائي هنا (mp4). اتركه فارغًا '' لإظهار حالة "الفيديو قريبًا".
    const BOOK_PREVIEW_VIDEO_URL = 'https://api-f.streamable.com/api/v1/videos/7k0v4g/mp4';
    // ضع رابط صورة البوستر هنا (jpg/png). اتركه فارغًا '' لاستخدام خلفية داكنة.
    const BOOK_PREVIEW_POSTER_URL = 'https://cdn-cf-east.streamable.com/image/7k0v4g.jpg';

    // ---- Book pages preview (stack + lightbox) ----
    // النسخة المحلية: ضع الصور في images/book-pages/ (page-01.webp, page-02.webp ...) ثم اذكرها هنا.
    // نسخة Shopify (theme section): ضع الصور في assets/ واذكرها في sections/el-khabir-landing.liquid داخل window.BOOK_PAGES.
    // كل عنصر: { src: "رابط الصورة", alt: "نص بديل اختياري" } — عند غياب alt يُستخدم النص الافتراضي.
    const BOOK_PAGES = (typeof window !== 'undefined' && Array.isArray(window.BOOK_PAGES)) ? window.BOOK_PAGES : [];

    (function initBookPagesPreview() {
      var section = document.getElementById('book-pages');
      var stack = document.getElementById('bookPagesStack');
      var openBtn = document.getElementById('bookPagesOpen');
      if (!section || !stack) return;

      var DEFAULT_ALT = 'صفحة من كتاب دليل أول صفقة عقارية';
      var BOOK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
      var pages = Array.isArray(BOOK_PAGES) ? BOOK_PAGES.filter(function (p) {
        return p && typeof p.src === 'string' && p.src.trim() !== '' && p.src.trim().indexOf('PASTE_') !== 0;
      }) : [];

      function pageAlt(page) {
        return (page && page.alt) ? page.alt : DEFAULT_ALT;
      }

      function buildEmptyStack() {
        stack.innerHTML = '';
        for (var i = 0; i < 3; i++) {
          var sheet = document.createElement('span');
          sheet.className = 'book-pages-sheet is-placeholder';
          sheet.setAttribute('aria-hidden', 'true');
          if (i === 0) sheet.innerHTML = BOOK_ICON;
          stack.appendChild(sheet);
        }
      }

      function buildStack() {
        stack.innerHTML = '';
        var total = Math.min(pages.length, 4);
        for (var i = 0; i < total; i++) {
          var sheet = document.createElement('span');
          sheet.className = 'book-pages-sheet';
          var img = document.createElement('img');
          img.src = pages[i].src;
          img.alt = pageAlt(pages[i]);
          img.loading = 'lazy';
          img.decoding = 'async';
          img.width = 600;
          img.height = 800;
          img.draggable = false;
          sheet.appendChild(img);
          stack.appendChild(sheet);
        }
      }

      function setDisabled(el, disabled) {
        if (!el) return;
        if (disabled) {
          el.setAttribute('disabled', 'disabled');
          el.setAttribute('aria-disabled', 'true');
        } else {
          el.removeAttribute('disabled');
          el.removeAttribute('aria-disabled');
        }
      }

      if (!pages.length) {
        section.classList.add('is-empty');
        setDisabled(stack, true);
        setDisabled(openBtn, true);
        buildEmptyStack();
        return;
      }

      section.classList.remove('is-empty');
      setDisabled(stack, false);
      setDisabled(openBtn, false);
      buildStack();

      // ---- Lightbox (created lazily on first open) ----
      var lb = null;
      var lbFrame = null;
      var lbImg = null;
      var lbCur = null;
      var lbTotal = null;
      var lbPrev = null;
      var lbNext = null;
      var lbClose = null;
      var current = 0;
      var isOpen = false;
      var opener = null;
      var tracked = false;
      var loadToken = 0;
      var closeTimer = null;
      var scrollLock = null;
      var touchStartX = 0;
      var touchStartY = 0;
      var touchActive = false;

      function createLightbox() {
        if (lb) return;
        lb = document.createElement('div');
        lb.className = 'book-pages-lb';
        lb.setAttribute('role', 'dialog');
        lb.setAttribute('aria-modal', 'true');
        lb.setAttribute('aria-label', 'معاينة صفحات الكتاب');
        lb.setAttribute('tabindex', '-1');
        lb.hidden = true;
        lb.innerHTML =
          '<div class="book-pages-lb-topbar">' +
            '<span class="book-pages-lb-counter" aria-live="polite" aria-atomic="true">' +
              '<span class="book-pages-lb-cur">1</span> <span>من</span> <span class="book-pages-lb-total">1</span>' +
            '</span>' +
          '</div>' +
          '<button class="book-pages-lb-close" type="button" aria-label="إغلاق المعاينة">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>' +
          '</button>' +
          '<button class="book-pages-lb-nav book-pages-lb-prev" type="button" aria-label="الصفحة السابقة">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>' +
          '</button>' +
          '<button class="book-pages-lb-nav book-pages-lb-next" type="button" aria-label="الصفحة التالية">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' +
          '</button>' +
          '<div class="book-pages-lb-box">' +
            '<div class="book-pages-lb-frame is-loading">' +
              '<span class="book-pages-lb-spinner" aria-hidden="true"></span>' +
              '<span class="book-pages-lb-error">تعذر تحميل الصفحة</span>' +
              '<img class="book-pages-lb-img" alt="">' +
            '</div>' +
          '</div>';
        document.body.appendChild(lb);

        lbFrame = lb.querySelector('.book-pages-lb-frame');
        lbImg = lb.querySelector('.book-pages-lb-img');
        lbCur = lb.querySelector('.book-pages-lb-cur');
        lbTotal = lb.querySelector('.book-pages-lb-total');
        lbPrev = lb.querySelector('.book-pages-lb-prev');
        lbNext = lb.querySelector('.book-pages-lb-next');
        lbClose = lb.querySelector('.book-pages-lb-close');

        lbClose.addEventListener('click', close);
        lbPrev.addEventListener('click', function () { show(current - 1); });
        lbNext.addEventListener('click', function () { show(current + 1); });

        lb.addEventListener('click', function (e) {
          if (e.target === lb) close();
        });

        lb.addEventListener('touchstart', function (e) {
          if (!e.touches || e.touches.length !== 1) { touchActive = false; return; }
          touchActive = true;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }, { passive: true });

        lb.addEventListener('touchend', function (e) {
          if (!touchActive || !e.changedTouches || e.changedTouches.length !== 1) return;
          touchActive = false;
          var dx = e.changedTouches[0].clientX - touchStartX;
          var dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
          if (dx < 0) show(current + 1);
          else show(current - 1);
        }, { passive: true });
      }

      function preload(index) {
        if (index < 0 || index >= pages.length) return;
        var img = new Image();
        img.decoding = 'async';
        img.src = pages[index].src;
      }

      function show(index) {
        if (!pages.length) return;
        current = Math.max(0, Math.min(pages.length - 1, index));
        var page = pages[current];
        var token = ++loadToken;

        lbCur.textContent = String(current + 1);
        lbTotal.textContent = String(pages.length);

        lbPrev.disabled = current === 0;
        lbNext.disabled = current === pages.length - 1;
        lbPrev.setAttribute('aria-disabled', current === 0 ? 'true' : 'false');
        lbNext.setAttribute('aria-disabled', current === pages.length - 1 ? 'true' : 'false');

        lbFrame.classList.remove('has-error');
        lbFrame.classList.add('is-loading');
        lbImg.classList.remove('is-ready');
        lbImg.alt = pageAlt(page);

        lbImg.onload = function () {
          if (token !== loadToken) return;
          lbFrame.classList.remove('is-loading');
          lbImg.classList.add('is-ready');
        };
        lbImg.onerror = function () {
          if (token !== loadToken) return;
          lbFrame.classList.remove('is-loading');
          lbFrame.classList.add('has-error');
        };
        lbImg.src = page.src;

        preload(current + 1);
        preload(current - 1);
      }

      function getFocusable() {
        if (!lb) return [];
        return Array.prototype.slice.call(
          lb.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
        ).filter(function (el) {
          return el.offsetParent !== null || el === document.activeElement;
        });
      }

      function onKeydown(e) {
        if (!isOpen) return;
        if (e.key === 'Escape' || e.key === 'Esc') {
          e.preventDefault();
          close();
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (current < pages.length - 1) show(current + 1);
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (current > 0) show(current - 1);
          return;
        }
        if (e.key === 'Tab') {
          var f = getFocusable();
          if (!f.length) return;
          var first = f[0];
          var last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }

      function lockScroll() {
        if (scrollLock) return;
        var body = document.body;
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        var gap = window.innerWidth - document.documentElement.clientWidth;
        scrollLock = {
          y: y,
          position: body.style.position,
          top: body.style.top,
          left: body.style.left,
          right: body.style.right,
          width: body.style.width,
          overflow: body.style.overflow,
          paddingRight: body.style.paddingRight
        };
        body.style.position = 'fixed';
        body.style.top = (-y) + 'px';
        body.style.left = '0';
        body.style.right = '0';
        body.style.width = '100%';
        body.style.overflow = 'hidden';
        if (gap > 0) {
          var base = parseFloat(scrollLock.paddingRight) || 0;
          body.style.paddingRight = (base + gap) + 'px';
        }
      }

      function unlockScroll() {
        if (!scrollLock) return;
        var body = document.body;
        var y = scrollLock.y;
        body.style.position = scrollLock.position;
        body.style.top = scrollLock.top;
        body.style.left = scrollLock.left;
        body.style.right = scrollLock.right;
        body.style.width = scrollLock.width;
        body.style.overflow = scrollLock.overflow;
        body.style.paddingRight = scrollLock.paddingRight;
        scrollLock = null;
        window.scrollTo(0, y);
      }

      function open(index, trigger) {
        createLightbox();
        opener = trigger || document.activeElement;
        if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }

        if (!tracked) {
          tracked = true;
          if (typeof window.fbq === 'function') {
            try { window.fbq('trackCustom', 'OpenBookPreview'); } catch (err) { }
          }
        }

        lockScroll();
        lb.hidden = false;
        void lb.offsetWidth;
        lb.classList.add('is-open');
        isOpen = true;
        show(typeof index === 'number' ? index : 0);
        document.addEventListener('keydown', onKeydown);
        try { lbClose.focus({ preventScroll: true }); } catch (err) { lbClose.focus(); }
      }

      function close() {
        if (!isOpen) return;
        isOpen = false;
        document.removeEventListener('keydown', onKeydown);
        lb.classList.remove('is-open');
        unlockScroll();

        if (opener && typeof opener.focus === 'function') {
          try { opener.focus({ preventScroll: true }); } catch (err) { opener.focus(); }
        }

        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce) {
          lb.hidden = true;
        } else {
          closeTimer = setTimeout(function () {
            if (!isOpen) lb.hidden = true;
            closeTimer = null;
          }, 260);
        }
      }

      stack.addEventListener('click', function () { open(0, stack); });
      if (openBtn) openBtn.addEventListener('click', function () { open(0, openBtn); });
    })();

    // ---- PRICE CONFIG (عدّل الأسعار من هنا فقط) ----
    const BASE_PRICE = 3900;   // باقة الكتاب
    const PRO_PRICE = 4900;    // باقة الاحتراف
    const LAUNCH_PRICE = 5900; // باقة الانطلاق العقاري

    // ---- DATA ----
    const PACKAGE_PRICES = { book: BASE_PRICE, pro: PRO_PRICE, launch: LAUNCH_PRICE };
    const PACKAGE_LABELS = {
      book: 'باقة الكتاب',
      pro: 'باقة الاحتراف',
      launch: 'باقة الانطلاق العقاري'
    };
    let selectedPackage = 'book';

    // TODO: استبدل جدول الأسعار هذا بربط API حقيقي لشركة التوصيل
    const DELIVERY_PRICES = {
      desk: { normal: 400, remote: 500 },
      home: { normal: 600, remote: 800 }
    };
    // الولايات البعيدة (الجنوب)
    const REMOTE_WILAYAS = [
      'أدرار',
      'تمنراست',
      'إليزي',
      'تندوف',
      'تيميمون',
      'برج باجي مختار',
      'أولاد جلال',
      'بني عباس',
      'عين صالح',
      'عين قزام',
      'تقرت',
      'جانت',
      'المغير',
      'المنيعة',
      'عين وسارة',
      'مسعد',
      'الأبيض سيدي الشيخ',
      'القنطرة',
      'بئر العاتر',
      'بشار',
      'ورقلة',
      'البيض',
      'النعامة',
      'غرداية',
      'الجلفة',
      'الأغواط',
      'بسكرة',
      'الوادي',
      'تيارت'
    ];

    // ---- قائمة الولايات (69) ----
    const WILAYAS = [
      'أدرار',
      'الشلف',
      'الأغواط',
      'أم البواقي',
      'باتنة',
      'بجاية',
      'بسكرة',
      'بشار',
      'البليدة',
      'البويرة',
      'تمنراست',
      'تبسة',
      'تلمسان',
      'تيارت',
      'تيزي وزو',
      'الجزائر',
      'الجلفة',
      'جيجل',
      'سطيف',
      'سعيدة',
      'سكيكدة',
      'سيدي بلعباس',
      'عنابة',
      'قالمة',
      'قسنطينة',
      'المدية',
      'مستغانم',
      'المسيلة',
      'معسكر',
      'ورقلة',
      'وهران',
      'البيض',
      'إليزي',
      'برج بوعريريج',
      'بومرداس',
      'الطارف',
      'تندوف',
      'تيسمسيلت',
      'الوادي',
      'خنشلة',
      'سوق أهراس',
      'تيبازة',
      'ميلة',
      'عين الدفلى',
      'النعامة',
      'عين تموشنت',
      'غرداية',
      'غليزان',
      'تيميمون',
      'برج باجي مختار',
      'أولاد جلال',
      'بني عباس',
      'عين صالح',
      'عين قزام',
      'تقرت',
      'جانت',
      'المغير',
      'المنيعة',
      'أفلو',
      'الأبيض سيدي الشيخ',
      'العريشة',
      'القنطرة',
      'بريكة',
      'بوسعادة',
      'بير العاتر',
      'قصر البخاري',
      'قصر الشلالة',
      'عين وسارة',
      'مسعد'
    ];

    // ---- قائمة البلديات حسب الولاية ----
    const COMMUNES = {
      'أدرار': [
        'تيمقتن',
        'بودة',
        'أولاد أحمد تيمي',
        'أدرار',
        'فنوغيل',
        'إن زغمير',
        'رقان',
        'سالي',
        'السبع',
        'تسابيت',
        'تامست',
        'تامنطيط',
        'تيت',
        'زاوية كنتة',
        'اقبلي',
        'أولف'
      ],
      'الشلف': [
        'تلعصة',
        'الزبوجة',
        'الحجاج',
        'أولاد بن عبد القادر',
        'عين مران',
        'بريرة',
        'أولاد عباس',
        'وادي الفضة',
        'بني راشد',
        'الهرانفة',
        'تاجنة',
        'المرسى',
        'الشلف',
        'أم الدروع',
        'سنجاس',
        'سيدي عبد الرحمن',
        'سيدي عكاشة',
        'تنس',
        'بني بوعتاب',
        'الكريمية',
        'حرشون',
        'بوزغاية',
        'تاوقريت',
        'بني حواء',
        'أبو الحسن',
        'وادي قوسين',
        'الشطية',
        'مصدق',
        'أولاد فارس',
        'بوقادير',
        'وادي سلي',
        'الصبحة',
        'بنايرية',
        'الأبيض مجاجة',
        'الظهرة'
      ],
      'الأغواط': [
        'تاجموت',
        'تاجرونة',
        'الأغواط',
        'قصر الحيران',
        'العسافية',
        'سيدي مخلوف',
        'حاسي الدلاعة',
        'حاسي الرمل',
        'عين ماضي',
        'الحويطة',
        'الخنق',
        'بن ناصر بن شهرة'
      ],
      'أم البواقي': [
        'فكيرينة',
        'الفجوج بوغرارة سعودي',
        'عين فكرون',
        'الرحية',
        'مسكيانة',
        'البلالة',
        'بحير الشرقي',
        'قصر الصباحي',
        'سوق نعمان',
        'أولاد زواي',
        'أم البواقي',
        'عين ببوش',
        'عين الزيتون',
        'بئر الشهداء',
        'عين البيضاء',
        'بريش',
        'الزرق',
        'عين مليلة',
        'أولاد قاسم',
        'أولاد حملة',
        'العامرية',
        'سيقوس',
        'وادي نيني',
        'عين الديس',
        'الضلعة',
        'الجازية',
        'عين كرشة',
        'الحرملية',
        'هنشير تومغني'
      ],
      'باتنة': [
        'معافة',
        'القصبات',
        'تيمقاد',
        'تاكسلانت',
        'أولاد سي سليمان',
        'لمسان',
        'تالخمت',
        'رأس العيون',
        'الرحبات',
        'أولاد سلام',
        'القيقبة',
        'ثنية العابد',
        'باتنة',
        'فسديس',
        'وادي الشعبة',
        'حيدوسة',
        'قصر بلزمة',
        'مروانة',
        'وادي الماء',
        'لازرو',
        'سريانة',
        'زانة البيضاء',
        'منعة',
        'تغرغار',
        'عين ياقوت',
        'بومية',
        'جرمة',
        'المعذر',
        'عيون العصافير',
        'تازولت',
        'بومقر',
        'نقاوس',
        'سفيان',
        'أريس',
        'تيغانمين',
        'عين جاسر',
        'الحاسي',
        'فم الطوب',
        'إشمول',
        'إينوغيسن',
        'بوزينة',
        'لارباع',
        'بولهيلات',
        'الشمرة',
        'غسيرة',
        'كيمل',
        'تكوت',
        'عين التوتة',
        'بني فضالة الحقانية',
        'أولاد فاضل',
        'أولاد عوف',
        'شير',
        'وادي الطاقة'
      ],
      'بجاية': [
        'سيدي عياد',
        'برباشة',
        'الفلاي',
        'كنديرة',
        'سيدي عيش',
        'تيفرة',
        'تينبدار',
        'القصر',
        'فناية الماثن',
        'توجة',
        'ذراع القايد',
        'خراطة',
        'بجاية',
        'وادي غير',
        'بني معوش',
        'بني جليل',
        'فرعون',
        'سمعون',
        'تيمزريت',
        'مالبو',
        'سوق لإثنين',
        'تامريجت',
        'بوخليفة',
        'تالة حمزة',
        'تيشي',
        'أيت رزين',
        'إغيل علي',
        'أيت إسماعيل',
        'درقينة',
        'تاسكريوت',
        'أوقاس',
        'تيزي نبربر',
        'أدكار',
        'بني كسيلة',
        'تاوريرت إغيل',
        'أقبو',
        'شلاطة',
        'اغرم',
        'تامقرة',
        'أمالو',
        'بوحمزة',
        'مسيسنة',
        'صدوق',
        'بني مليكش',
        'بو جليل',
        'تازمالت',
        'أكفادو',
        'شميني',
        'سوق اوفلا',
        'طيبان',
        'أوزلاقن',
        'أميزور'
      ],
      'بسكرة': [
        'الفيض',
        'ليشانة',
        'بوشقرون',
        'مخادمة',
        'خنقة سيدي ناجي',
        'زريبة الوادي',
        'المزيرعة',
        'بسكرة',
        'الحاجب',
        'مليلي',
        'فوغالة',
        'الغروس',
        'برج بن عزوز',
        'أورلال',
        'أوماش',
        'عين الناقة',
        'شتمة',
        'الحوش',
        'سيدي عقبة',
        'مشونش',
        'ليوة',
        'طولقة'
      ],
      'بشار': [
        'بشار',
        'بوكايس',
        'لحمر',
        'موغل',
        'المريجة',
        'تاغيت',
        'العبادلة',
        'عرق فراج',
        'مشرع هواري بومدين',
        'بني ونيف',
        'تبلبالة',
        'القنادسة'
      ],
      'البليدة': [
        'بني مراد',
        'اولاد سلامة',
        'موزاية',
        'حمام ملوان',
        'بوقرة',
        'صوحان',
        'الأربعاء',
        'الصومعة',
        'قرواو',
        'بوفاريك',
        'مفتاح',
        'الشفة',
        'عين الرمانة',
        'وادي جر',
        'العفرون',
        'أولاد يعيش',
        'الشريعة',
        'جبابرة',
        'وادي العلايق',
        'بن خليل',
        'بني تامو',
        'الشبلي',
        'بوعينان',
        'بوعرفة',
        'البليدة'
      ],
      'البويرة': [
        'عين العلوي',
        'الحجرة الزرقاء',
        'مزدور',
        'تاقديت',
        'ريدان',
        'المعمورة',
        'الحاكمية',
        'أهل القصر',
        'ديرة',
        'الدشمية',
        'بشلول',
        'آث  منصور',
        'سحاريج',
        'العجيبة',
        'الأسنام',
        'أمشدالة',
        'برج أوخريص',
        'سور الغزلان',
        'حنيف',
        'شرفة',
        'أولاد راشد',
        'عين الحجر',
        'أغبالو',
        'روراوة',
        'الخبوزية',
        'بئر غبالو',
        'البويرة',
        'عين الترك',
        'أيت لعزيز',
        'عين بسام',
        'المقراني',
        'سوق الخميس',
        'أعمر',
        'جباحية',
        'الهاشمية',
        'حيزر',
        'تاغزوت',
        'بودربالة',
        'بوكرم',
        'قرومة',
        'الأخضرية',
        'معلة',
        'قادرية',
        'زبربر',
        'وادي البردي'
      ],
      'تمنراست': [
        'تاظروك',
        'ابلسة',
        'تمنراست',
        'عين امقل',
        'أدلس'
      ],
      'تبسة': [
        'الحويجبات',
        'العوينات',
        'بئر مقدم',
        'بئر الذهب',
        'صفصاف الوسرى',
        'قريقر',
        'بكارية',
        'بولحاف الدير',
        'أم علي',
        'بوخضرة',
        'الماء الابيض',
        'الونزة',
        'المريج',
        'عين الزرقاء',
        'سطح قنطيس',
        'العقلة',
        'المزرعة',
        'بجن',
        'مرسط',
        'ثليجان',
        'الشريعة',
        'تبسة',
        'الحمامات',
        'الكويف'
      ],
      'تلمسان': [
        'باب العسة',
        'تيرني بني هديل',
        'منصورة',
        'بني مستر',
        'عين غرابة',
        'شتوان',
        'عمير',
        'عين فزة',
        'هنين',
        'بني خلاد',
        'ندرومة',
        'مسيردة الفواقة',
        'مرسى بن مهيدي',
        'سيدي مجاهد',
        'بني بوسعيد',
        'سبدو',
        'بوحلو',
        'مغنية',
        'حمام بوغرارة',
        'زناتة',
        'أولاد رياح',
        'الحناية',
        'سيدي العبدلي',
        'سوق الثلاثاء',
        'بن سكران',
        'فلاوسن',
        'عين الكبيرة',
        'عين فتاح',
        'تلمسان',
        'عين النحالة',
        'عين تالوت',
        'عين يوسف',
        'بني وارسوس',
        'الفحول',
        'الرمشي',
        'سبعة شيوخ',
        'السواني',
        'صبرة',
        'دار يغمراسن',
        'الغزوات',
        'السواحلية',
        'تيانت',
        'بني صميل',
        'وادي الخضر',
        'أولاد ميمون',
        'بني بهدل',
        'بني سنوس',
        'العزايل',
        'جبالة'
      ],
      'تيارت': [
        'مهدية',
        'عين دزاريت',
        'السبعين',
        'الفايجة',
        'سي عبد الغني',
        'السوقر',
        'توسنينة',
        'مغيلة',
        'السبت',
        'سيدي حسني',
        'عين الحديد',
        'فرندة',
        'تخمرت',
        'عين كرمس',
        'جبيلات الرصفاء',
        'مادنة',
        'مدريسة',
        'سيدي عبد الرحمن',
        'قرطوفة',
        'وادي ليلي',
        'سيدي علي ملال',
        'جيلالي بن عمار',
        'مشرع الصفا',
        'تاقدمت',
        'تيدة',
        'الناظورة',
        'تيارت',
        'مدروسة',
        'ملاكو',
        'سيدي بختي',
        'عين الذهب',
        'شحيمة',
        'النعيمة',
        'عين بوشقيف',
        'دحموني',
        'الرحوية'
      ],
      'تيزي وزو': [
        'ميزرانـــة',
        'إيجــار',
        'بني دوالة',
        'بني زيكــي',
        'إيلولة أومـــالو',
        'أقني قغران',
        'أيت بــوادو',
        'واضية',
        'تيزي نثلاثة',
        'أغريب',
        'أيت شافع',
        'أقرو',
        'أزفون',
        'إفليـــسن',
        'تيقـزيرت',
        'أسي يوسف',
        'بوغني',
        'بونوح',
        'مشطراس',
        'ذراع بن خدة',
        'سيدي نعمان',
        'تادمايت',
        'تيرمتين',
        'أيت بومهدي',
        'أيت تودرت',
        'بني عيسي',
        'واسيف',
        'أيت خليلي',
        'مقــلع',
        'صوامـــع',
        'بني يني',
        'إبودرارن',
        'تيزي وزو',
        'أبي يوسف',
        'عين الحمام',
        'أيت يحيى',
        'اقبيل',
        'بوجيمة',
        'ماكودة',
        'عين الزاوية',
        'أيت يحي موسى',
        'ذراع الميزان',
        'فريقات',
        'مكيرة',
        'تيزي غنيف',
        'يطــافن',
        'إيلـيــلتـن',
        'إمســوحال',
        'عزازقة',
        'فريحة',
        'إيفيغاء',
        'إعــكورن',
        'زكري',
        'أيت عقـواشة',
        'إيرجـــن',
        'الأربعــاء ناث إيراثن',
        'أيت  أومالو',
        'تيزي راشد',
        'أيت عيسى ميمون',
        'واقنون',
        'تيمـيزار',
        'معـــاتقة',
        'سوق الإثنين',
        'أيت محمود',
        'بنــــي زمنزار',
        'إفــرحــونان',
        'بوزقــن'
      ],
      'الجزائر': [
        'حسين داي',
        'الكاليتوس',
        'سيدي موسى',
        'القبة',
        'محمد بلوزداد',
        'عين طاية',
        'باب الزوار',
        'برج الكيفان',
        'الدار البيضاء',
        'المرسى',
        'المحمدية',
        'بئر توتة',
        'اولاد شبل',
        'تسالة المرجة',
        'هراوة',
        'رغاية',
        'الرويبة',
        'المعالمة',
        'الرحمانية',
        'سويدانية',
        'سطاوالي',
        'زرالدة',
        'بابا حسن',
        'الدويرة',
        'الدرارية',
        'العاشور',
        'الخرايسية',
        'عين بنيان',
        'الشراقة',
        'دالي ابراهيم',
        'الحمامات',
        'اولاد فايت',
        'الجزائر الوسطى',
        'المدنية',
        'المرادية',
        'سيدي امحمد',
        'السحاولة',
        'بولوغين بن زيري',
        'القصبة',
        'وادي قريش',
        'الرايس حميدو',
        'بئر مراد رايس',
        'بئر خادم',
        'جسر قسنطينة',
        'حيدرة',
        'المغارية',
        'ابن عكنون',
        'بني مسوس',
        'بوزريعة',
        'الابيار',
        'باش جراح',
        'بوروبة',
        'الحراش',
        'وادي السمار',
        'براقي',
        'برج البحري',
        'باب الوادي'
      ],
      'الجلفة': [
        'حاسي العش',
        'عين الإبل',
        'القديد',
        'الشارف',
        'بن يعقوب',
        'سيدي بايزيد',
        'مليليحة',
        'دار الشيوخ',
        'تعظميت',
        'زكار',
        'دويس',
        'الادريسية',
        'عين الشهداء',
        'الجلفة',
        'زعفران',
        'عين معبد',
        'حاسي بحبح',
        'مجبارة'
      ],
      'جيجل': [
        'جيجل',
        'العوانة',
        'سلمى بن زيادة',
        'أراقن سويسي',
        'بوسيف أولاد عسكر',
        'زيامة منصورية',
        'الشحنة',
        'الامير عبد القادر',
        'وجانة',
        'الطاهير',
        'الشقفة',
        'القنار نشفي',
        'سيدي عبد العزيز',
        'الميلية',
        'أولاد يحيى خدروش',
        'أولاد رابح',
        'سيدي معروف',
        'غبالة',
        'السطارة',
        'بوراوي بلهادف',
        'العنصر',
        'خيري واد عجول',
        'جيملة',
        'قاوس',
        'تاكسنة',
        'برج الطهر',
        'بودريعة بني  ياجيس',
        'الجمعة بني حبيبي'
      ],
      'سطيف': [
        'الرصفة',
        'واد البارد',
        'تيزي نبشار',
        'مزلوق',
        'قلال',
        'قصر الابطال',
        'أولاد سي أحمد',
        'أيت نوال مزادة',
        'ايت تيزي',
        'بوعنداس',
        'بوسلام',
        'حمام السخنة',
        'الطاية',
        'التلة',
        'عين ولمان',
        'بوطالب',
        'الحامة',
        'أولاد تبان',
        'عموشة',
        'صالح باي',
        'عين أزال',
        'عين الحجر',
        'بيضاء برج',
        'بئر حدادة',
        'قنزات',
        'حربيل',
        'عين الروى',
        'بني وسين',
        'أوريسيا',
        'بوقاعة',
        'ذراع قبيلة',
        'حمام قرقور',
        'سطيف',
        'عين الكبيرة',
        'الدهامشة',
        'أولاد عدوان',
        'عين السبت',
        'بني عزيز',
        'معاوية',
        'بلاعة',
        'بئر العرش',
        'الولجة',
        'تاشودة',
        'تالة إيفاسن',
        'سرج الغول',
        'قجال',
        'أولاد صابر',
        'بازر سكرة',
        'العلمة',
        'قلتة زرقاء',
        'بني فودة',
        'جميلة',
        'عين لقراج',
        'بني شبانة',
        'بني ورتيلان',
        'بني موحلي',
        'عين عباسة',
        'عين أرنات',
        'بابور',
        'ماوكلان'
      ],
      'سعيدة': [
        'سعيدة',
        'تيرسين',
        'أولاد إبراهيم',
        'عين السلطان',
        'المعمورة',
        'الحساسنة',
        'عين السخونة',
        'سيدي بوبكر',
        'أولاد خالد',
        'هونت',
        'يوب',
        'دوي ثابت',
        'سيدي احمد',
        'مولاي العربي',
        'عين الحجر',
        'سيدي عمر'
      ],
      'سكيكدة': [
        'عين بوزيان',
        'صالح بو الشعور',
        'الحدائق',
        'زردازة',
        'أولاد حبابة',
        'بني ولبان',
        'سيدي مزغيش',
        'بني بشير',
        'رمضان جمال',
        'بين الويدان',
        'مجاز الدشيش',
        'تمالوس',
        'عين قشرة',
        'الولجة بولبلوط',
        'أم الطوب',
        'الغدير',
        'الكركرة',
        'الحروش',
        'الزيتونة',
        'أولاد عطية',
        'وادي الزهور',
        'القل',
        'الشرايع',
        'بني زيد',
        'خناق مايو',
        'المرسى',
        'بن عزوز',
        'بكوش لخضر',
        'السبت',
        'عين شرشار',
        'عزابة',
        'بوشطاطة',
        'فلفلة',
        'حمادي كرومة',
        'سكيكدة',
        'عين زويت',
        'جندل سعدي محمد',
        'قنواع'
      ],
      'سيدي بلعباس': [
        'سيدي علي بن يوب',
        'مولاي سليسن',
        'الحصيبة',
        'عين تندمين',
        'تنيرة',
        'وادي سفيون',
        'حاسي دحو',
        'وادي تاوريرة',
        'بن عشيبة شلية',
        'سيدي يعقوب',
        'سيدي لحسن',
        'سيدي خالد',
        'طابية',
        'سيدي ابراهيم',
        'العمارنة',
        'بوخنفيس',
        'حاسي زهانة',
        'شيطوان البلايلة',
        'بن باديس',
        'بضرابين المقراني',
        'سفيزف',
        'مسيد',
        'بوجبهة البرج',
        'عين أدن',
        'سيدي حمادوش',
        'سيدي شعيب',
        'مكدرة',
        'عين البرد',
        'رجم دموش',
        'راس الماء',
        'وادي السبع',
        'مرحوم',
        'سيدي بلعباس',
        'عين الثريد',
        'السهالة الثورة',
        'تسالة',
        'بلعربي',
        'مصطفى بن ابراهيم',
        'تلموني',
        'زروالة',
        'الضاية',
        'مزاورو',
        'تغاليمت',
        'تلاغ',
        'عين قادة',
        'لمطار',
        'سيدي علي بوسيدي',
        'سيدي دحو الزاير',
        'بئر الحمام',
        'مرين',
        'تفسور',
        'تاودموت'
      ],
      'عنابة': [
        'عنابة',
        'سرايدي',
        'برحال',
        'واد العنب',
        'الحجار',
        'سيدي عمار',
        'البوني',
        'عين الباردة',
        'الشرفة',
        'العلمة',
        'التريعات',
        'شطايبي'
      ],
      'قالمة': [
        'نشماية',
        'بوحمدان',
        'حمام دباغ',
        'الركنية',
        'الدهوارة',
        'حمام النبايل',
        'قالمة',
        'بومهرة أحمد',
        'عين بن بيضاء',
        'بوشقوف',
        'مجاز الصفاء',
        'وادي فراغة',
        'بوعاتي محمود',
        'الفجوج',
        'هيليوبوليس',
        'مجاز عمار',
        'هواري بومدين',
        'رأس العقبة',
        'سلاوة عنونة',
        'جبالة الخميسي',
        'برج صباط',
        'وادي الزناتي',
        'عين رقادة',
        'عين العربي',
        'عين مخلوف',
        'تاملوكة',
        'عين صندل',
        'بوحشانة',
        'لخزارة',
        'بلخير',
        'بني مزلين',
        'قلعة بوصبع',
        'وادي الشحم',
        'بن جراح'
      ],
      'قسنطينة': [
        'ديدوش مراد',
        'حامة بوزيان',
        'بني حميدان',
        'زيغود يوسف',
        'عين السمارة',
        'الخروب',
        'أولاد رحمون',
        'عين عبيد',
        'أبن باديس الهرية',
        'ابن زياد',
        'بوجريو مسعود',
        'قسنطينة'
      ],
      'المدية': [
        'السواقي',
        'العزيزية',
        'مغراوة',
        'ميهوب',
        'حناشة',
        'عوامري',
        'وادي حربيل',
        'بني سليمان',
        'بوعيشون',
        'أولاد بوعشرة',
        'سي المحجوب',
        'بوسكن',
        'سيدي الربيع',
        'البرواقية',
        'أولاد دايد',
        'الربعية',
        'مجبر',
        'ثلاث دوائر',
        'الزبيرية',
        'العيساوية',
        'الحوضان',
        'مزغنة',
        'تابلاط',
        'سغوان',
        'ذراع السمار',
        'المدية',
        'تمسقيدة',
        'بن شكاو',
        'الحمدانية',
        'وزرة',
        'تيزي مهدي',
        'بعطة',
        'العمارية',
        'أولاد إبراهيم',
        'بئر بن عابد',
        'القلب الكبير',
        'سدراية',
        'بوشراحيل',
        'خمس جوامع',
        'سيدي نعمان',
        'جواب',
        'سيدي زهار',
        'سيدي زيان'
      ],
      'مستغانم': [
        'فرناقة',
        'وادي الخير',
        'الحسيان (بني ياحي',
        'حاسي ماماش',
        'مزغران',
        'ستيدية',
        'عين تادلس',
        'سيدي بلعطار',
        'سور',
        'عين بودينار',
        'خير الدين',
        'صيادة',
        'سيدي علي',
        'تزقايت',
        'بن عبد المالك رمضان',
        'مستغانم',
        'حجاج',
        'سيدي لخضر',
        'عشعاشة',
        'خضرة',
        'نكمارية',
        'أولاد بوغالم',
        'بوقيراط',
        'صفصاف',
        'سيرات',
        'السوافلية',
        'عين سيدي الشريف',
        'منصورة',
        'ماسرة',
        'الطواهرية',
        'عين نويسي',
        'أولاد مع الله'
      ],
      'المسيلة': [
        'شلال',
        'أولاد ماضي',
        'خطوطي سد الجير',
        'بلعايبة',
        'برهوم',
        'دهاهنة',
        'مقرة',
        'بني يلمان',
        'بوطي السايح',
        'سيدي عيسى',
        'عين الحجل',
        'جبل مساعد',
        'المسيلة',
        'حمام الضلعة',
        'ونوغة',
        'أولاد منصور',
        'تارمونت',
        'أولاد دراج',
        'السوامع',
        'الحوامد',
        'خبانة',
        'مسيف',
        'عين الخضراء',
        'أولاد عدي لقبالة'
      ],
      'معسكر': [
        'وادي الأبطال',
        'سيدي عبد المومن',
        'سجرارة',
        'المحمدية',
        'تيغنيف',
        'مقطع الدوز',
        'فراقيق',
        'الغمري',
        'زهانة',
        'القعدة',
        'رأس عين عميروش',
        'عقاز',
        'العلايمية',
        'سيق',
        'الشرفاء',
        'بوهني',
        'المأمونية',
        'القطنة',
        'عين فارس',
        'غروس',
        'بنيان',
        'عوف',
        'قرجوم',
        'عين أفرص',
        'عين فكان',
        'خلوية',
        'المنور',
        'البرج',
        'سيدي بوسعيد',
        'المطمور',
        'سيدي قادة',
        'ماقضة',
        'معسكر',
        'بوحنيفية',
        'غريس',
        'حسين',
        'القرط',
        'فروحة',
        'تيزي',
        'السهايلية',
        'ماوسة',
        'سيدي عبد الجبار',
        'الحشم',
        'نسمط',
        'زلامطة',
        'عين فراح',
        'وادي التاغية'
      ],
      'ورقلة': [
        'ورقلة',
        'حاسي مسعود',
        'عين البيضاء',
        'حاسي بن عبد الله',
        'سيدي خويلد',
        'البرمة',
        'الرويسات',
        'انقوسة'
      ],
      'وهران': [
        'سيدي الشحمي',
        'حاسي مفسوخ',
        'بئر الجير',
        'حاسي بن عقبة',
        'قديل',
        'حاسي بونيف',
        'الكرمة',
        'السانية',
        'بن فريحة',
        'أرزيو',
        'سيدي بن يبقى',
        'عين البية',
        'بطيوة',
        'مرسى الحجاج',
        'عين الترك',
        'وهران',
        'العنصر',
        'المرسى الكبير',
        'بوفاتيس',
        'البراية',
        'وادي تليلات',
        'عين الكرمة',
        'بوتليس',
        'مسرغين',
        'بوسفر',
        'طفراوي'
      ],
      'البيض': [
        'عين العراك',
        'كراكدة',
        'سيدي سليمان',
        'سيدي عامر',
        'بوعلام',
        'البنود',
        'بوقطب',
        'الخيثر',
        'توسمولين',
        'سيدي طيفور',
        'ستيتن',
        'البيض',
        'رقاصة',
        'المحرة',
        'الكاف الأحمر'
      ],
      'إليزي': [
        'برج عمر إدريس',
        'دبداب',
        'إن أمناس',
        'إيليزي'
      ],
      'برج بوعريريج': [
        'الحمادية',
        'أولاد سيدي ابراهيم',
        'عين تاغروت',
        'تيكستار',
        'بليمور',
        'العناصر',
        'غيلاسة',
        'تقلعيت',
        'برج الغدير',
        'العش',
        'سيدي أمبارك',
        'خليل',
        'بئر قاصد علي',
        'تفرق',
        'الماين',
        'جعافرة',
        'القلة',
        'ثنية النصر',
        'المهير',
        'القصور',
        'المنصورة',
        'حرازة',
        'الرابطة',
        'الياشير',
        'حسناوة',
        'مجانة',
        'عين تسرة',
        'أولاد أبراهم',
        'رأس الوادي',
        'برج زمورة',
        'أولاد دحمان',
        'تسامرت',
        'برج بوعريرج',
        'بن داود'
      ],
      'بومرداس': [
        'الخروبة',
        'دلس',
        'بن شود',
        'أعفير',
        'الثنية',
        'بني عمران',
        'خميس الخشنة',
        'عمال',
        'تيمزريت',
        'زموري',
        'الاربعطاش',
        'يسر',
        'شعبة العامر',
        'أولاد عيسى',
        'الناصرية',
        'بوزقزة قدارة',
        'سوق الحد',
        'سيدي داود',
        'بغلية',
        'لقاطة',
        'جنات',
        'تيجلابين',
        'سي مصطفى',
        'أولاد هداج',
        'أولاد موسى',
        'بومرداس',
        'قورصو',
        'برج منايل',
        'بودواو',
        'بودواو البحري',
        'تاورقة',
        'حمادي'
      ],
      'الطارف': [
        'عين العسل',
        'بوقوس',
        'الطارف',
        'الزيتونة',
        'البسباس',
        'عين الكرمة',
        'بوحجار',
        'حمام بني صالح',
        'وادي الزيتون',
        'بن مهيدي',
        'بريحان',
        'شبيطة مختار',
        'الشط',
        'العيون',
        'القالة',
        'السوارخ',
        'زريزر',
        'بوثلجة',
        'الشافية',
        'بحيرة الطيور',
        'شحاني',
        'رمل السوق',
        'عصفور',
        'الذرعـان'
      ],
      'تندوف': [
        'تندوف',
        'أم العسل'
      ],
      'تيسمسيلت': [
        'خميستي',
        'ثنية الاحد',
        'أولاد بسام',
        'سيدي بوتوشنت',
        'تيسمسيلت',
        'سيدي العنتري',
        'بني شعيب',
        'بني لحسن',
        'سيدي عابد',
        'سيدي سليمان',
        'بوقائد',
        'الأربعاء',
        'الأزهرية',
        'لرجام',
        'الملعب',
        'العيون',
        'تملاحت',
        'اليوسفية',
        'برج الأمير عبد القادر',
        'عماري',
        'المعاصم',
        'برج بونعامة'
      ],
      'الوادي': [
        'دوار الماء',
        'العقلة',
        'المقرن',
        'سيدي عون',
        'اميه وانسة',
        'كوينين',
        'البياضة',
        'النخلة',
        'الرباح',
        'قمار',
        'بن  قشة',
        'ورماس',
        'تغزوت',
        'الحمراية',
        'الرقيبة',
        'الدبيلة',
        'حساني عبد الكريم',
        'حاسي خليفة',
        'الطريفاوي',
        'الطالب العربي',
        'وادي العلندة',
        'الوادي'
      ],
      'خنشلة': [
        'خيران',
        'بابار',
        'المحمل',
        'أولاد رشاش',
        'جلال',
        'يابوس',
        'خنشلة',
        'قايس',
        'شلية',
        'الرميلة',
        'تاوزيانت',
        'بغاي',
        'الحامة',
        'انسيغة',
        'طامزة',
        'عين الطويلة',
        'متوسة',
        'بوحمامة',
        'الولجة',
        'مصارة',
        'ششار'
      ],
      'سوق أهراس': [
        'سوق أهراس',
        'عين سلطان',
        'سدراتة',
        'الحنانشة',
        'المشروحة',
        'عين الزانة',
        'أولاد إدريس',
        'ترقالت',
        'أم العظايم',
        'وادي الكبريت',
        'تيفاش',
        'الراقوبة',
        'الدريعة',
        'تاورة',
        'الزعرورية',
        'الحدادة',
        'الخضارة',
        'أولاد مومن',
        'المراهنة',
        'ويلان',
        'سيدي فرج',
        'بئر بوحوش',
        'سافل الويدان',
        'خميسة',
        'مداوروش',
        'الزوابي'
      ],
      'تيبازة': [
        'حجوط',
        'مراد',
        'مناصر',
        'أغبال',
        'الناظور',
        'سيدي عامر',
        'قوراية',
        'مسلمون',
        'شرشال',
        'حجرة النص',
        'سيدي غيلاس',
        'الداموس',
        'الأرهاط',
        'فوكة',
        'عين تاقورايت',
        'بوهارون',
        'بواسماعيل',
        'خميستي',
        'أحمر العين',
        'بورقيقة',
        'دواودة',
        'سيدي راشد',
        'الحطاطبة',
        'الشعيبة',
        'القليعة',
        'سيدي سميان',
        'تيبازة',
        'بني ميلك'
      ],
      'ميلة': [
        'مشيرة',
        'العياضي برباس',
        ' عين البيضاء أحريش',
        'تسالة لمطاعي',
        'ترعي باينان',
        'اعميرة اراس',
        'تسدان حدادة',
        'مينار زارزة',
        'سيدي مروان',
        'الشيقارة',
        'حمالة',
        'القرارم قوقة',
        'تيبرقنت',
        'الرواشد',
        'دراحي بوصلاح',
        'زغاية',
        'وادي النجاء',
        'أحمد راشدي',
        'تاجنانت',
        'عين الملوك',
        'أولاد اخلوف',
        'بن يحي عبد الرحمن',
        'التلاغمة',
        'وادي سقان',
        'وادي العثمانية',
        'عين التين',
        'شلغوم العيد',
        'يحي بني قشة',
        'فرجيوة',
        'سيدي خليفة',
        'ميلة',
        'بوحاتم'
      ],
      'عين الدفلى': [
        'خميس مليانة',
        'سيدي الأخضر',
        'عين البنيان',
        'عين التركي',
        'حمام ريغة',
        'بوراشد',
        'الحسينية',
        'جليدة',
        'عريب',
        'جمعة أولاد الشيخ',
        'العامرة',
        'العطاف',
        'تبركانين',
        'عين بويحيى',
        'العبادية',
        'تاشتة زقاغة',
        'بربوش',
        'جندل',
        'بن علال',
        'وادي الشرفاء',
        'بومدفع',
        'عين الاشياخ',
        'عين السلطان',
        'واد الجمعة',
        'الماين',
        'الروينة',
        'زدين',
        'بئر ولد خليفة',
        'برج الأمير خالد',
        'طارق بن زياد',
        'بطحية',
        'بلعاص',
        'الحسانية',
        'عين الدفلى',
        'مليانة',
        'المخاطرية'
      ],
      'النعامة': [
        'تيوت',
        'مغرار',
        'عسلة',
        'القصدير',
        'مكمن بن عمار',
        'عين الصفراء',
        'المشرية',
        'البيوض',
        'عين بن خليل',
        'النعامة',
        'جنين بورزق',
        'سفيسيفة'
      ],
      'عين تموشنت': [
        'سيدي بومدين',
        'تامزورة',
        'شعبة اللحم',
        'المالح',
        'أولاد الكيحل',
        'شنتوف',
        'تارقة',
        'وادي الصباح',
        'العامرية',
        'حاسي الغلة',
        'أولاد بوجمعة',
        'أغلال',
        'عين الكيحل',
        'عين الطلبة',
        'عقب الليل',
        'بني صاف',
        'الحساسنة',
        'الأمير عبد القادر',
        'سيدي صافي',
        'ولهاصة الغرابة',
        'سيدي ورياش',
        'عين الأربعاء',
        'المساعيد',
        'وادي برقش',
        'سيدي بن عدة',
        'عين تموشنت',
        'بوزجار',
        'حمام بوحجر'
      ],
      'غرداية': [
        'ضاية بن ضحوة',
        'المنصورة',
        'العطف',
        'بونورة',
        'زلفانة',
        'القرارة',
        'سبسب',
        'متليلي',
        'بريان',
        'غرداية'
      ],
      'غليزان': [
        'القطار',
        'أولاد يعيش',
        'بني درقن',
        'دار بن عبد الله',
        'زمورة',
        'جديوية',
        'حمري',
        'بلعسل بوزقزة',
        'المطمر',
        'سيدي  خطاب',
        'سيدي امحمد بن عودة',
        'عين طارق',
        'حد الشكالة',
        'الولجة',
        'مازونة',
        'عين الرحمة',
        'القلعة',
        'سيدي سعادة',
        'يلل',
        'سوق الحد',
        'منداس',
        'وادي السلام',
        'سيدي لزرق',
        'عمي موسى',
        'واريزان',
        'مرجة سيدي عابد',
        'أولاد سيدي الميهوب',
        'بن داود',
        'وادي رهيو',
        'الحاسي',
        'سيدي أمحمد بن علي',
        'مديونة',
        'بني زنطيس',
        'وادي الجمعة',
        'لحلاف',
        'غليزان',
        'الحمادنة',
        'الرمكة'
      ],
      'تيميمون': [
        'تنركوك',
        'تيميمون',
        'أولاد السعيد',
        'المطارفة',
        'طالمين',
        'أولاد عيسى',
        'شروين',
        'أوقروت',
        'دلدول',
        'قصر قدور'
      ],
      'برج باجي مختار': [
        'تيمياوين',
        'برج باجي مختار'
      ],
      'أولاد جلال': [
        'رأس الميعاد',
        'بسباس',
        'سيدي  خالد',
        'الدوسن',
        'الشعيبة',
        'أولاد جلال'
      ],
      'بني عباس': [
        'بني عباس',
        'تامترت',
        'إقلي',
        'الواتة',
        'أولاد خضير',
        'كرزاز',
        'تيمودي',
        'القصابي',
        'بن يخلف'
      ],
      'عين صالح': [
        'إينغر',
        'عين صالح',
        'فقارة الزوى'
      ],
      'عين قزام': [
        'تين زواتين',
        'عين قزام'
      ],
      'تقرت': [
        'تماسين',
        'سيدي سليمان',
        'المقارين',
        'النزلة',
        'بلدة اعمر',
        'تبسبست',
        'تقرت',
        'الطيبات',
        'العالية',
        'الحجيرة',
        'بن ناصر',
        'المنقر',
        'الزاوية العابدية'
      ],
      'جانت': [
        'جانت',
        'برج الحواس'
      ],
      'المغير': [
        'أم الطيور',
        'سيدي عمران',
        'المرارة',
        'جامعة',
        'تندلة',
        'المغير',
        'سطيل',
        'سيدي خليل'
      ],
      'المنيعة': [
        'المنيعة',
        'حاسي القارة',
        'حاسي الفحل'
      ],
      'أفلو': [
        'البيضاء',
        'قلتة سيدي سعد',
        'بريدة',
        'عين سيدي علي',
        'الحاج مشري',
        'تاويالة',
        'الغيشة',
        'سبقاق',
        'سيدي بوزيد',
        'وادي مرة',
        'وادي مزي',
        'أفلو'
      ],
      'الأبيض سيدي الشيخ': [
        'بريزينة',
        'الغاسول',
        'الأبيض سيدي الشيخ',
        'بوسمغون',
        'الشقيق',
        'شلالة',
        'اربوات'
      ],
      'العريشة': [
        'سيدي الجيلالي',
        'البويهي',
        'القور',
        'العريشة'
      ],
      'القنطرة': [
        'جمورة',
        'برانيس',
        'الوطاية',
        'القنطرة',
        'عين زعطوط'
      ],
      'بريكة': [
        'سقانة',
        'تيلاطو',
        'بريكة',
        'بيطام',
        'إمدوكل',
        'عزيل عبد القادر',
        'الجزار',
        'أولاد عمار'
      ],
      'بوسعادة': [
        'سيدي هجرس',
        'بوسعادة',
        'الهامل',
        'ولتام',
        'بن زوه',
        'أولاد سيدي ابراهيم',
        'سيدي عامر',
        'تامسة',
        'بن سرور',
        'محمد بوضياف',
        'أولاد سليمان',
        'زرزور',
        'عين الملح',
        'عين فارس',
        'عين الريش',
        'بئر فضة',
        'سيدي امحمد',
        'امجدل',
        'مناعة',
        'سليم',
        'المعاضيد',
        'المطارفة',
        'معاريف'
      ],
      'بير العاتر': [
        'فركان',
        'نقرين',
        'العقلة المالحة',
        'بئر العاتر'
      ],
      'قصر البخاري': [
        'أولاد هلال',
        'قصر البخاري',
        'مفاتحة',
        'السانق',
        'بوعيش',
        'بوغزول',
        'الشهبونية',
        'بوغار',
        'عين بوسيف',
        'العوينات',
        'الكاف الاخضر',
        'أولاد امعرف',
        'سيدي دامد',
        'عين اقصير',
        'شلالة العذاورة',
        'شنيقل',
        'تفراوت',
        'عزيز',
        'دراق',
        'أم الجليل',
        'أولاد عنتر'
      ],
      'قصر الشلالة': [
        'قصر الشلالة',
        'سرغين',
        'زمالة  الأمير عبد القادر',
        'بوقرة',
        'حمادية',
        'الرشايقة'
      ],
      'عين وسارة': [
        'حد الصحاري',
        'بويرة الأحداب',
        'عين فقه',
        'سيدي لعجال',
        'حاسي فدول',
        'الخميس',
        'بيرين',
        'قرنيني',
        'عين وسارة',
        'بنهار'
      ],
      'مسعد': [
        'سلمانة',
        'سد الرحال',
        'مسعد',
        'قطارة',
        'دلدول',
        'أم العظام',
        'فيض البطمة',
        'عمورة'
      ]
    };


    // ---- DOM refs ----
    const wilayaEl = document.getElementById('wilaya');
    const communeEl = document.getElementById('commune');
    const deliveryCards = document.querySelectorAll('.delivery-card');
    const pricingSummary = document.getElementById('pricingSummary');
    const summaryDelivery = document.getElementById('summaryDelivery');
    const summaryTotal = document.getElementById('summaryTotal');
    const summaryOffer = document.getElementById('summaryOffer');
    const priceUnavailable = document.getElementById('priceUnavailable');
    const btnTotal = document.getElementById('btnTotal');
    const submitBtn = document.getElementById('submitBtn');
    const formBody = document.getElementById('formBody');
    const successMsg = document.getElementById('successMsg');

    // ---- ViewContent: يُطلق مرة واحدة فقط عند دخول الفورم للرؤية ----
    let viewContentFired = false;
    const formCardForTracking = document.getElementById('formCard');
    if (formCardForTracking) {
      const viewContentObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !viewContentFired) {
            viewContentFired = true;
            sendTrackingEvent('ViewContent', {
              content_name: PACKAGE_LABELS[selectedPackage],
              content_ids: [selectedPackage],
              content_type: 'product',
              value: PACKAGE_PRICES[selectedPackage],
              currency: 'DZD'
            });
            viewContentObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      viewContentObserver.observe(formCardForTracking);
    }

    let selectedDelivery = null;

    // ---- Populate wilayas ----
    WILAYAS.forEach(w => {
      const opt = document.createElement('option');
      opt.value = w;
      opt.textContent = w;
      wilayaEl.appendChild(opt);
    });

    // ---- Wilaya change -> populate communes ----
    wilayaEl.addEventListener('change', function () {
      const wilaya = this.value;
      communeEl.innerHTML = '<option value="">اختر البلدية</option>';
      communeEl.disabled = !wilaya;
      if (wilaya && COMMUNES[wilaya]) {
        COMMUNES[wilaya].forEach(c => {
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          communeEl.appendChild(opt);
        });
      }
      communeEl.value = '';
      updatePricing();
    });

    // ---- Commune change ----
    communeEl.addEventListener('change', updatePricing);

    // ---- Custom dropdown init ----
    function initCustomSelect(selectId, customId) {
      const select = document.getElementById(selectId);
      const custom = document.getElementById(customId);
      const trigger = custom.querySelector('.select-trigger');
      const textEl = custom.querySelector('.select-trigger-text');
      const list = custom.querySelector('.select-options');

      function buildOptions() {
        list.innerHTML = '';
        Array.from(select.options).forEach((opt, i) => {
          const li = document.createElement('li');
          li.textContent = opt.textContent;
          li.dataset.value = opt.value;
          li.dataset.index = i;
          if (i === 0) li.classList.add('placeholder-option');
          if (opt.selected) {
            li.classList.add('selected');
            textEl.textContent = opt.textContent;
            textEl.classList.toggle('placeholder', i === 0);
          }
          li.addEventListener('click', function (e) {
            e.stopPropagation();
            select.value = opt.value;
            textEl.textContent = opt.textContent;
            textEl.classList.toggle('placeholder', i === 0);
            list.querySelectorAll('li').forEach(function (l) { l.classList.remove('selected'); });
            li.classList.add('selected');
            closeDropdown();
            select.dispatchEvent(new Event('change', { bubbles: true }));
            const wrapper = select.closest('.input-wrap');
            if (wrapper) {
              wrapper.classList.remove('has-error');
              var err = wrapper.parentElement.querySelector('.field-error');
              if (err) err.style.display = 'none';
            }
          });
          list.appendChild(li);
        });
        if (select.disabled) { custom.classList.add('disabled'); }
        else { custom.classList.remove('disabled'); }
      }

      function openDropdown() {
        if (custom.classList.contains('disabled')) return;
        buildOptions();
        custom.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }

      function closeDropdown() {
        custom.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      }

      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        if (custom.classList.contains('open')) closeDropdown();
        else openDropdown();
      });

      document.addEventListener('click', function (e) {
        if (!custom.contains(e.target)) closeDropdown();
      });

      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger.click(); }
        if (e.key === 'Escape') closeDropdown();
      });

      buildOptions();
      return { buildOptions: buildOptions, closeDropdown: closeDropdown, openDropdown: openDropdown };
    }

    var customWilaya = initCustomSelect('wilaya', 'customWilaya');
    var customCommune = initCustomSelect('commune', 'customCommune');

    wilayaEl.addEventListener('change', function () {
      customCommune.buildOptions();
      customCommune.closeDropdown();
    });

    // ---- Delivery toggle ----
    deliveryCards.forEach(card => {
      card.addEventListener('click', function () {
        deliveryCards.forEach(c => c.classList.remove('active'));
        this.classList.add('active');
        selectedDelivery = this.dataset.value;
        const de = document.getElementById('deliveryError');
        if (de) de.style.display = 'none';
        updatePricing();
      });
    });

    // ---- Offer selection (single source of truth) ----
    const packageGroupEl = document.getElementById('packageGroup');
    const pkgCards = Array.prototype.slice.call(document.querySelectorAll('#packageGroup .pkg-card'));

    function syncOfferCards() {
      pkgCards.forEach(function (card) {
        const on = card.dataset.pkg === selectedPackage;
        card.classList.toggle('active', on);
        card.setAttribute('aria-checked', on ? 'true' : 'false');
        card.setAttribute('tabindex', on ? '0' : '-1');
      });
    }

    function selectOffer(key) {
      const card = document.querySelector('#packageGroup .pkg-card[data-pkg="' + key + '"]');
      if (!card) return;
      selectedPackage = key;
      const pe = document.getElementById('packageError');
      if (pe) pe.style.display = 'none';
      syncOfferCards();
      if (packageGroupEl) packageGroupEl.dispatchEvent(new Event('change', { bubbles: true }));
      updatePricing();
    }

    function moveOfferFocus(current, dir) {
      const idx = pkgCards.indexOf(current);
      if (idx === -1) return;
      const next = pkgCards[(idx + dir + pkgCards.length) % pkgCards.length];
      selectOffer(next.dataset.pkg);
      next.focus();
    }

    if (packageGroupEl) {
      packageGroupEl.addEventListener('click', function (e) {
        const card = e.target.closest('.pkg-card');
        if (card && packageGroupEl.contains(card)) selectOffer(card.dataset.pkg);
      });
      packageGroupEl.addEventListener('keydown', function (e) {
        const card = e.target.closest('.pkg-card');
        if (!card) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          selectOffer(card.dataset.pkg);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          moveOfferFocus(card, -1);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          moveOfferFocus(card, 1);
        }
      });
    }

    document.querySelectorAll('.js-select-package').forEach(function (btn) {
      btn.addEventListener('click', function (e) { e.preventDefault(); goToOrderForm(this.dataset.pkg); });
    });

    // ---- Pricing logic ----
    function formatPrice(value) {
      if (value === null || value === undefined || isNaN(value)) return 'السعر يُحدد قريبًا';
      return value.toLocaleString() + ' دج';
    }

    function getBasePrice() {
      const p = PACKAGE_PRICES[selectedPackage];
      return (p === null || p === undefined) ? null : p;
    }

    function calculateTotal() {
      const wilaya = wilayaEl.value;
      const basePrice = getBasePrice();
      const isRemote = REMOTE_WILAYAS.includes(wilaya);
      const prices = DELIVERY_PRICES[selectedDelivery] || DELIVERY_PRICES.desk;
      const deliveryPrice = isRemote ? prices.remote : prices.normal;
      const total = (basePrice === null) ? null : (basePrice + deliveryPrice);
      return { basePrice, deliveryPrice, total };
    }

    function updatePricing() {
      const wilaya = wilayaEl.value;
      const commune = communeEl.value;
      const basePrice = getBasePrice();
      const priceMissing = basePrice === null;

      if (summaryOffer) summaryOffer.textContent = PACKAGE_LABELS[selectedPackage] || '—';

      if (priceUnavailable) {
        priceUnavailable.textContent = 'لم يتم تحديد سعر هذا العرض بعد';
        priceUnavailable.style.display = priceMissing ? 'block' : 'none';
      }

      if (!selectedPackage || !wilaya || !commune || !selectedDelivery) {
        pricingSummary.style.display = 'none';
        submitBtn.disabled = true;
        if (btnTotal) btnTotal.textContent = '';
        return;
      }

      const { deliveryPrice, total } = calculateTotal();

      pricingSummary.style.display = 'block';
      document.getElementById('summaryProduct').textContent = formatPrice(basePrice);
      summaryDelivery.textContent = deliveryPrice.toLocaleString() + ' دج';
      summaryTotal.textContent = formatPrice(total);
      if (btnTotal) btnTotal.textContent = (total === null) ? '' : '— ' + total.toLocaleString() + ' دج';
      submitBtn.disabled = priceMissing;
    }

    // Sync offer price displays from PRICE CONFIG
    (function () {
      [['book', BASE_PRICE], ['pro', PRO_PRICE], ['launch', LAUNCH_PRICE]].forEach(function (pair) {
        var key = pair[0], price = pair[1];
        var txt = (price === null || price === undefined || isNaN(price)) ? 'السعر يُحدد قريبًا' : price.toLocaleString() + ' دج';
        document.querySelectorAll('[data-pkg-price="' + key + '"], [data-offer-price="' + key + '"]').forEach(function (el) { el.textContent = txt; });
      });
    })();

    updatePricing();
    syncOfferCards();

    // ---- Form validation & submit ----
    submitBtn.addEventListener('click', function (e) {
      e.preventDefault();
      console.log('submit button clicked');

      // ---- InitiateCheckout: يُطلق فورًا عند الضغط، قبل أي تحقق من صحة البيانات ----
      (function () {
        let icTotal;
        try {
          icTotal = calculateTotal().total;
        } catch (err) {
          icTotal = undefined;
        }
        sendTrackingEvent('InitiateCheckout', {
          package: selectedPackage,
          total: icTotal,
          content_name: PACKAGE_LABELS[selectedPackage],
          content_ids: [selectedPackage],
          content_type: 'product',
          value: typeof icTotal === 'number' ? icTotal : PACKAGE_PRICES[selectedPackage],
          currency: 'DZD'
        });
      })();

      let valid = true;

      // Name
      const name = document.getElementById('fullName').value.trim();
      if (!name) {
        document.getElementById('nameError').style.display = 'block';
        document.getElementById('fullName').parentElement.classList.add('has-error');
        valid = false;
      } else {
        document.getElementById('nameError').style.display = 'none';
        document.getElementById('fullName').parentElement.classList.remove('has-error');
      }

      // Phone
      const phone = document.getElementById('phone').value.trim();
      const phoneRegex = /^(05|06|07)\d{8}$/;
      if (!phoneRegex.test(phone)) {
        document.getElementById('phoneError').style.display = 'block';
        document.getElementById('phone').parentElement.classList.add('has-error');
        valid = false;
      } else {
        document.getElementById('phoneError').style.display = 'none';
        document.getElementById('phone').parentElement.classList.remove('has-error');
      }

      // Wilaya
      if (!wilayaEl.value) {
        document.getElementById('wilayaError').style.display = 'block';
        wilayaEl.parentElement.classList.add('has-error');
        valid = false;
      } else {
        document.getElementById('wilayaError').style.display = 'none';
        wilayaEl.parentElement.classList.remove('has-error');
      }

      // Commune
      if (!communeEl.value) {
        document.getElementById('communeError').style.display = 'block';
        communeEl.parentElement.classList.add('has-error');
        valid = false;
      } else {
        document.getElementById('communeError').style.display = 'none';
        communeEl.parentElement.classList.remove('has-error');
      }

      // Package
      if (!selectedPackage) {
        document.getElementById('packageError').style.display = 'block';
        valid = false;
      } else {
        document.getElementById('packageError').style.display = 'none';
      }

      // Delivery
      if (!selectedDelivery) {
        document.getElementById('deliveryError').style.display = 'block';
        valid = false;
      } else {
        document.getElementById('deliveryError').style.display = 'none';
      }

      if (!valid) return;

      // ---- إرسال الطلب إلى Google Sheets عبر Apps Script ----
      const { basePrice, total: totalPrice } = calculateTotal();
      if (basePrice === null || totalPrice === null) {
        const pu = document.getElementById('priceUnavailable');
        if (pu) {
          pu.textContent = 'لم يتم تحديد سعر هذا العرض بعد';
          pu.style.display = 'block';
        }
        submitBtn.disabled = true;
        return;
      }

      submitBtn.disabled = true;
      submitBtn.classList.add('loading');
      submitBtn.innerHTML = 'جارٍ إرسال طلبك...<span class="spinner"></span>';

      async function submitOrder() {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        const eventId = 'lead_' + Date.now();
        const purchaseEventId = 'purchase_' + Date.now();
        const fbc = getCookie('_fbc');
        const fbp = getCookie('_fbp');

        try {
          await fetch(ORDER_ENDPOINT, {
            method: "POST",
            mode: "no-cors",
            headers: {
              "Content-Type": "text/plain;charset=utf-8"
            },
            signal: controller.signal,
            body: JSON.stringify({
              fullName: name,
              phone: phone,
              wilaya: wilayaEl.value,
              commune: communeEl.value,
              deliveryType: selectedDelivery,
              package: selectedPackage,
              total: totalPrice,
              eventId: eventId,
              purchaseEventId: purchaseEventId,
              fbc: fbc,
              fbp: fbp
            })
          });
          clearTimeout(timeoutId);
        } catch (err) {
          clearTimeout(timeoutId);
          console.error('فشل إرسال الطلب إلى السيرفر:', err);
        }

        // ---- Fire Meta Pixel Lead + Purchase events (طرف المتصفح) ----
        if (typeof fbq !== 'undefined') {
          const trackingData = {
            content_name: PACKAGE_LABELS[selectedPackage],
            content_ids: [selectedPackage],
            content_type: 'product',
            value: totalPrice,
            currency: 'DZD'
          };
          fbq('track', 'Lead', trackingData, { eventID: eventId });
          fbq('track', 'Purchase', trackingData, { eventID: purchaseEventId });
        }

        // ---- Show success regardless of network result ----
        formBody.style.display = 'none';
        // ---- Full-screen takeover: hide all page content, show confirmation overlay ----
        document.body.style.overflow = 'hidden';
        document.querySelectorAll('body > :not(script):not(.confirmation-overlay)').forEach(el => {
          if (el.id !== 'confirmationOverlay') el.style.display = 'none';
        });
        document.getElementById('confirmationOverlay').classList.add('active');
      }

      submitOrder();
    });

    // ---- Real-time validation removal on input ----
    document.querySelectorAll('.input-wrap input, .input-wrap select').forEach(el => {
      el.addEventListener('input', function () {
        this.parentElement.classList.remove('has-error');
        const err = this.parentElement.parentElement.querySelector('.field-error');
        if (err) err.style.display = 'none';
      });
    });

    // ---- Video: muted autoplay + "tap for sound" overlay, one plays/sounds at a time ----
    (function () {
      var bookPreviewTracked = false;
      function eachVideo(cb) {
        Array.prototype.slice.call(document.querySelectorAll('.hero-video-frame')).forEach(function (frame) {
          var video = frame.querySelector('video');
          if (video && !frame.classList.contains('is-soon')) cb(frame, video);
        });
      }
      function syncMute(frame, video) {
        var muteBtn = frame.querySelector('.hero-video-mute');
        if (!muteBtn) return;
        muteBtn.classList.toggle('is-muted', video.muted);
        muteBtn.setAttribute('aria-pressed', video.muted ? 'true' : 'false');
        muteBtn.setAttribute('aria-label', video.muted ? 'تشغيل صوت الفيديو' : 'كتم صوت الفيديو');
      }
      function setMuted(frame, video) {
        video.muted = true;
        video.loop = true;
        frame.classList.remove('is-sound-on');
        syncMute(frame, video);
      }
      function pauseOthers(current) {
        eachVideo(function (frame, video) { if (video !== current && !video.paused) video.pause(); });
      }
      function safePlay(frame, video) {
        video.preload = 'auto';
        var p = video.play();
        if (p && typeof p.catch === 'function') p.catch(function () { });
      }
      function markPlaying(frame) {
        frame.classList.add('is-playing');
        var playBtn = frame.querySelector('.hero-video-play');
        if (playBtn) playBtn.setAttribute('aria-hidden', 'true');
      }
      function trackBookPreview() {
        if (bookPreviewTracked) return;
        bookPreviewTracked = true;
        if (typeof fbq === 'function') { try { fbq('trackCustom', 'WatchBookPreview'); } catch (e) { } }
      }
      function setSound(frame, video) {
        eachVideo(function (otherFrame, otherVideo) {
          if (otherVideo !== video) setMuted(otherFrame, otherVideo);
        });
        try { video.currentTime = 0; } catch (e) { }
        video.muted = false;
        video.loop = false;
        frame.classList.add('is-sound-on');
        syncMute(frame, video);
        if (video.paused) safePlay(frame, video);
      }
      function enableUserSound(frame, video) {
        if (frame.classList.contains('is-soon')) return;
        pauseOthers(video);
        markPlaying(frame);
        video.controls = true;
        setSound(frame, video);
        if (video.id === 'bookPreviewVideo') trackBookPreview();
      }
      Array.prototype.slice.call(document.querySelectorAll('.hero-video-frame')).forEach(function (frame) {
        if (frame.getAttribute('data-video-init') === '1') return;
        frame.setAttribute('data-video-init', '1');
        var video = frame.querySelector('video');
        var playBtn = frame.querySelector('.hero-video-play');
        if (!video || !playBtn) return;
        var isBookPreview = video.id === 'bookPreviewVideo';
        var configuredSrc = isBookPreview ? BOOK_PREVIEW_VIDEO_URL : (video.getAttribute('data-video-src') || video.getAttribute('src') || '');
        var configuredPoster = isBookPreview ? BOOK_PREVIEW_POSTER_URL : (video.getAttribute('data-poster-src') || video.getAttribute('poster') || '');
        if (configuredPoster) video.setAttribute('poster', configuredPoster);
        if (!configuredSrc) {
          frame.classList.add('is-soon');
          playBtn.setAttribute('aria-disabled', 'true');
          playBtn.setAttribute('tabindex', '-1');
          video.removeAttribute('src');
          video.preload = 'none';
          return;
        }
        if (isBookPreview) { video.src = configuredSrc; video.preload = 'none'; }
        video.muted = true;
        video.loop = true;
        syncMute(frame, video);
        playBtn.addEventListener('click', function () { enableUserSound(frame, video); });
        var soundBtn = frame.querySelector('.hero-video-sound');
        if (soundBtn) { soundBtn.addEventListener('click', function () { enableUserSound(frame, video); }); }
        var muteBtn = frame.querySelector('.hero-video-mute');
        if (muteBtn) {
          muteBtn.addEventListener('click', function () {
            if (video.muted) {
              pauseOthers(video);
              video.muted = false;
              video.loop = false;
              video.controls = true;
              frame.classList.add('is-sound-on');
              if (isBookPreview) trackBookPreview();
              if (video.paused) { markPlaying(frame); safePlay(frame, video); }
              syncMute(frame, video);
            } else {
              setMuted(frame, video);
            }
          });
        }
        video.addEventListener('volumechange', function () { syncMute(frame, video); });
        video.addEventListener('play', function () { pauseOthers(video); markPlaying(frame); });
        video.addEventListener('ended', function () {
          frame.classList.remove('is-playing');
          frame.classList.remove('is-sound-on');
          try { video.currentTime = 0; } catch (e) { }
          video.muted = true;
          video.loop = true;
          video.controls = false;
          syncMute(frame, video);
          playBtn.removeAttribute('aria-hidden');
        });
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                if (video.paused && !video.ended) safePlay(frame, video);
              } else if (!video.paused) {
                video.pause();
              }
            });
          }, { threshold: 0.35 }).observe(frame);
        }

        // Hero (non-preview) video starts muted on load; the observer pauses it off-screen.
        if (!isBookPreview) safePlay(frame, video);
      });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          eachVideo(function (frame, video) {
            if (!video.paused) { frame.setAttribute('data-video-was-playing', '1'); video.pause(); }
          });
        } else {
          eachVideo(function (frame, video) {
            if (frame.getAttribute('data-video-was-playing') === '1') {
              frame.removeAttribute('data-video-was-playing');
              setMuted(frame, video);
              safePlay(frame, video);
            }
          });
        }
      });
    })();

    // ---- console for debugging ----
    console.log('أكاديمية الخبير — Landing Page loaded');
    console.log('السعر الأساسي:', PACKAGE_PRICES[selectedPackage], 'دج');

/* Discover the World of Real Estate Brokerage — interactive journey (scoped IIFE) */
(function () {
  'use strict';

  var STAGES = [
    { label: 'المرحلة 01', title: 'البحث عن العقار', desc: 'كل صفقة ناجحة تبدأ بالعقار المناسب. هنا يبدأ الوسيط رحلة البحث والتحقق.', detail: 'يبحث الوسيط عن العقارات المتاحة، ويتحقق من وضعها القانوني، ويقيّم مدى ملاءمتها لاحتياجات العملاء.' },
    { label: 'المرحلة 02', title: 'تقييم العقار وتحديد السعر', desc: 'العقار لا يُقدَّر بالشكل فقط، بل بالقيمة الحقيقية التي يحددها السوق.', detail: 'يدرس الوسيط موقع العقار ومواصفاته وأسعار السوق، ويحدد سعراً واقعياً يساعد على البيع دون أن يظلم البائع أو المشتري.' },
    { label: 'المرحلة 03', title: 'استقبال العملاء والمعاينة', desc: 'العميل يشتري إحساساً قبل أن يشتري عقاراً. هنا يبدأ الإقناع الحقيقي.', detail: 'يستقبل الوسيط العملاء، ويستمع إلى احتياجاتهم وميزانيتهم، ثم ينظّم زيارات ميدانية للعقارات المناسبة لهم.' },
    { label: 'المرحلة 04', title: 'التفاوض', desc: 'التفاوض ليس صراعاً، بل فن الوصول إلى اتفاق يرضي الطرفين.', detail: 'يدير الوسيط المفاوضات بين البائع والمشتري بهدوء واحترافية، لضمان صفقة عادلة ومتوازنة للجميع.' },
    { label: 'المرحلة 05', title: 'إتمام الصفقة', desc: 'اللحظة الحاسمة — حيث تتحول الاتفاقات إلى صفقة مكتملة وملموسة.', detail: 'يواكب الوسيط الإجراءات والوثائق حتى إتمام الصفقة وتسلّم العقار، ويظل مرجعاً موثوقاً لأي استفسار لاحق.' }
  ];

  function initDisc(section) {
    if (!section || section.getAttribute('data-ekb-disc-init') === '1') return;
    section.setAttribute('data-ekb-disc-init', '1');

    var nodes = Array.prototype.slice.call(section.querySelectorAll('.ekb-disc-node'));
    var stages = Array.prototype.slice.call(section.querySelectorAll('.ekb-disc-stage'));
    var panel = section.querySelector('.ekb-disc-panel');
    if (!nodes.length || !panel) return;

    var labelEl = section.querySelector('.ekb-disc-panel-label');
    var titleEl = section.querySelector('.ekb-disc-panel-title');
    var descEl = section.querySelector('.ekb-disc-panel-desc');
    var detailEl = section.querySelector('.ekb-disc-panel-detail');
    var prevBtn = section.querySelector('.ekb-disc-prev');
    var nextBtn = section.querySelector('.ekb-disc-next');
    var fill = section.querySelector('.ekb-disc-progress-fill');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var active = 0;

    function animatePanel() {
      if (reduce) return;
      panel.classList.remove('ekb-disc-panel--anim');
      void panel.offsetWidth;
      panel.classList.add('ekb-disc-panel--anim');
    }

    function render(animate) {
      var s = STAGES[active] || STAGES[0];
      if (labelEl) labelEl.textContent = s.label;
      if (titleEl) titleEl.textContent = s.title;
      if (descEl) descEl.textContent = s.desc;
      if (detailEl) detailEl.textContent = s.detail;
      for (var i = 0; i < nodes.length; i++) {
        var on = i === active;
        nodes[i].classList.toggle('is-active', on);
        nodes[i].classList.toggle('is-complete', i < active);
        nodes[i].classList.toggle('is-upcoming', i > active);
        nodes[i].setAttribute('aria-selected', on ? 'true' : 'false');
        nodes[i].setAttribute('tabindex', on ? '0' : '-1');
      }
      panel.setAttribute('aria-labelledby', nodes[active].id);
      if (fill) fill.style.width = (nodes.length > 1 ? (active / (nodes.length - 1)) * 100 : 0) + '%';
      if (prevBtn) prevBtn.disabled = active === 0;
      if (nextBtn) nextBtn.disabled = active === nodes.length - 1;
      for (var j = 0; j < stages.length; j++) stages[j].style.order = String(j * 2);
      panel.style.order = String(active * 2 + 1);
      if (animate) animatePanel();
    }

    function select(index, focus, animate) {
      active = Math.max(0, Math.min(nodes.length - 1, index));
      render(animate !== false);
      if (focus) {
        try { nodes[active].focus({ preventScroll: true }); }
        catch (e) { nodes[active].focus(); }
      }
    }

    nodes.forEach(function (node, index) {
      node.addEventListener('click', function () { select(index, false, true); });
      node.addEventListener('keydown', function (e) {
        var handled = true;
        switch (e.key) {
          case 'ArrowLeft':
          case 'ArrowDown':
            select(active + 1, true, true);
            break;
          case 'ArrowRight':
          case 'ArrowUp':
            select(active - 1, true, true);
            break;
          case 'Home':
            select(0, true, true);
            break;
          case 'End':
            select(nodes.length - 1, true, true);
            break;
          case 'Enter':
          case ' ':
            select(index, false, true);
            break;
          default:
            handled = false;
        }
        if (handled) e.preventDefault();
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { select(active - 1, false, true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { select(active + 1, false, true); });

    render(false);
  }

  function initReveal(section) {
    var els = Array.prototype.slice.call(section.querySelectorAll('.ekb-disc-reveal'));
    if (!els.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('ekb-disc-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('ekb-disc-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function boot() {
    Array.prototype.slice.call(document.querySelectorAll('.ekb-disc')).forEach(function (section) {
      initDisc(section);
      initReveal(section);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* Support after joining — phone reveal + staggered chat (scoped IIFE) */
(function () {
  'use strict';

  var sections = document.querySelectorAll('.ekb-support');
  if (!sections.length) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasObserver = 'IntersectionObserver' in window;

  Array.prototype.forEach.call(sections, function (section) {
    if (section.getAttribute('data-ekb-support-init') === '1') return;
    section.setAttribute('data-ekb-support-init', '1');

    if (reduceMotion || !hasObserver) {
      section.classList.add('ekb-support-in', 'ekb-support--live');
      return;
    }

    var revealed = false;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (!revealed) {
            section.classList.add('ekb-support-in');
            revealed = true;
          }
          section.classList.add('ekb-support--live');
        } else {
          section.classList.remove('ekb-support--live');
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    observer.observe(section);
  });
})();

/* ===== Top header: announcement + sticky nav behavior ===== */
(function () {
  function ekbInitHeader() {
    var navbar = document.getElementById('ekbSiteHeader');
    if (!navbar) return;
    var toggle = document.getElementById('ekbNavToggle');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.ekb-navbar-link, .ekb-navbar-mobile-link'));
    var brand = navbar.querySelector('.ekb-navbar-brand');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Shrink on scroll */
    var isScrolled = false;
    function onScrollShrink() {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var next = y > 8;
      if (next !== isScrolled) {
        isScrolled = next;
        navbar.classList.toggle('ekb-navbar--scrolled', next);
      }
    }
    window.addEventListener('scroll', onScrollShrink, { passive: true });
    onScrollShrink();

    /* Mobile menu */
    function setOpen(open) {
      navbar.classList.toggle('ekb-navbar--open', open);
      if (toggle) {
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
      }
    }
    function closeMenu(focusToggle) {
      if (!navbar.classList.contains('ekb-navbar--open')) return;
      setOpen(false);
      if (focusToggle && toggle && typeof toggle.focus === 'function') toggle.focus();
    }
    if (toggle) {
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(!navbar.classList.contains('ekb-navbar--open'));
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') closeMenu(true);
    });
    document.addEventListener('click', function (e) {
      if (navbar.classList.contains('ekb-navbar--open') && !navbar.contains(e.target)) {
        closeMenu(false);
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900) closeMenu(false);
    });

    /* Scroll targets + active link */
    var targets = [];
    navLinks.forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '#') return;
      var el = document.getElementById(href.slice(1));
      if (el && targets.indexOf(el) === -1) targets.push(el);
    });
      targets.sort(function (a, b) {
        if (a === b) return 0;
        return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
      });

    function scrollToTop() {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    }
    function scrollToHash(hash) {
      var el = document.getElementById(hash.slice(1));
      if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
    navLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href') || '';
        if (href.charAt(0) !== '#') return;
        e.preventDefault();
        closeMenu(false);
        if (a.hasAttribute('data-nav-top')) { scrollToTop(); return; }
        scrollToHash(href);
      });
    });
    if (brand) {
      brand.addEventListener('click', function (e) {
        e.preventDefault();
        closeMenu(false);
        scrollToTop();
      });
    }

    function setActive(id) {
      navLinks.forEach(function (a) {
        var on = (a.getAttribute('href') || '') === '#' + id;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
    function computeActive() {
      if (!targets.length) return;
      var probe = (navbar.offsetHeight || 78) + Math.round(window.innerHeight * 0.18);
      var current = targets[0];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].getBoundingClientRect().top - probe <= 0) current = targets[i];
        else break;
      }
      var doc = document.documentElement;
      var y = window.pageYOffset || doc.scrollTop || 0;
      if (y + window.innerHeight >= doc.scrollHeight - 4) current = targets[targets.length - 1];
      setActive(current.id);
    }
    if ('IntersectionObserver' in window) {
      var activeObserver = new IntersectionObserver(function () {
        window.requestAnimationFrame(computeActive);
      }, { rootMargin: '0px 0px -65% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] });
      targets.forEach(function (t) { activeObserver.observe(t); });
    }
    var activeTick = false;
    window.addEventListener('scroll', function () {
      if (activeTick) return;
      activeTick = true;
      window.requestAnimationFrame(function () { activeTick = false; computeActive(); });
    }, { passive: true });
    window.addEventListener('resize', computeActive);
    computeActive();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ekbInitHeader);
  } else {
    ekbInitHeader();
  }
})();
