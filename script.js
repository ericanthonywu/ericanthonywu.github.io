(function () {
  'use strict';

  const THEME_KEY = 'ea_portfolio_theme';
  const currentLang = document.documentElement.lang === 'id' ? 'id' : 'en';

  const uiText = {
    en: {
      themeDark: 'Dark',
      themeLight: 'Light',
      themeAria: (curr, next) => `Current theme: ${curr}. Switch to ${next} theme`,
      copyDefault: 'Copy',
      copyDone: 'Copied',
      formInvalid: 'Please enter your name, a valid email, and a short message.',
      formSending: 'Sending...',
      formSubmit: 'Send message',
      formSent: 'Sent',
      formSuccess: 'Thanks, your message was sent. I will reply within 1 business day.',
      formFallback: 'Could not reach the form server. Opening your email app...',
      mailPrefix: '[Project Inquiry]',
      mailDefault: 'New Project'
    },
    id: {
      themeDark: 'Gelap',
      themeLight: 'Terang',
      themeAria: (curr, next) => `Tema aktif: ${curr}. Ganti ke tema ${next}`,
      copyDefault: 'Salin',
      copyDone: 'Tersalin',
      formInvalid: 'Mohon isi nama, email yang valid, dan pesan singkat Anda.',
      formSending: 'Mengirim...',
      formSubmit: 'Kirim pesan',
      formSent: 'Terkirim',
      formSuccess: 'Terima kasih, pesan terkirim. Saya balas dalam 1 hari kerja.',
      formFallback: 'Server formulir tidak merespons. Membuka aplikasi email...',
      mailPrefix: '[Konsultasi Proyek]',
      mailDefault: 'Proyek Baru'
    }
  };

  const t = uiText[currentLang];

  function applyTheme(theme, persist) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    const root = document.documentElement;
    root.setAttribute('data-theme-switching', '');
    root.setAttribute('data-theme', resolved);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.removeAttribute('data-theme-switching');
      });
    });

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'light' ? '#f8fafc' : '#0b1120');
    }

    const btn = document.getElementById('themeToggle');
    const label = document.getElementById('themeToggleLabel');
    const currLabel = resolved === 'light' ? t.themeLight : t.themeDark;
    const nextLabel = resolved === 'light' ? t.themeDark : t.themeLight;
    if (btn) {
      btn.setAttribute('aria-pressed', resolved === 'dark' ? 'true' : 'false');
      btn.setAttribute('aria-label', t.themeAria(currLabel.toLowerCase(), nextLabel.toLowerCase()));
    }
    if (label) {
      label.textContent = currLabel;
    }

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, resolved);
      } catch (e) {}
    }
  }

  function initThemeToggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current, false);

    const btn = document.getElementById('themeToggle');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const active = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(active === 'light' ? 'dark' : 'light', true);
    });
  }

  function initLanguageLinks() {
    document.querySelectorAll('.lang-btn, .mobile-lang-btn').forEach((link) => {
      link.addEventListener('click', () => {
        const targetLang = link.getAttribute('data-lang');
        if (targetLang) {
          try {
            localStorage.setItem('ea_lang', targetLang);
          } catch (e) {}
        }
        if (window.location.hash) {
          const baseHref = link.getAttribute('href').split('#')[0];
          link.setAttribute('href', baseHref + window.location.hash);
        }
      });
    });
  }

  function initHeaderScroll() {
    const header = document.getElementById('header');
    if (!header) return;
    const sync = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
  }

  function initMobileMenu() {
    const toggle = document.getElementById('navToggle');
    const closeBtn = document.getElementById('drawerClose');
    const drawer = document.getElementById('mobileDrawer');
    if (!toggle || !drawer) return;

    drawer.inert = true;

    const setOpen = (open, restoreFocus) => {
      drawer.classList.toggle('is-open', open);
      drawer.inert = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.style.overflow = open ? 'hidden' : '';
      if (open && closeBtn) {
        closeBtn.focus();
      } else if (!open && restoreFocus) {
        toggle.focus();
      }
    };

    toggle.addEventListener('click', () => {
      setOpen(!drawer.classList.contains('is-open'), false);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => setOpen(false, true));
    }

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false, false));
    });

    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) setOpen(false, true);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false, true);
      }
    });
  }

  function initCopyEmail() {
    const btn = document.getElementById('copyEmailBtn');
    const badge = document.getElementById('copyEmailBadge');
    if (!btn || !badge) return;

    const email = 'ericanthonywu89@gmail.com';
    let timer = null;

    btn.addEventListener('click', () => {
      const showCopied = () => {
        badge.textContent = t.copyDone;
        badge.classList.add('is-copied');
        clearTimeout(timer);
        timer = setTimeout(() => {
          badge.textContent = t.copyDefault;
          badge.classList.remove('is-copied');
        }, 2400);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied).catch(() => {
          window.location.href = `mailto:${email}`;
        });
      } else {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  function initContactForm() {
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const status = document.getElementById('formStatus');
    if (!form || !submitBtn || !status) return;

    const fields = Array.from(form.querySelectorAll('input[required], textarea[required]'));
    fields.forEach((field) => {
      field.addEventListener('input', () => {
        if (field.checkValidity()) {
          field.removeAttribute('aria-invalid');
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      let firstInvalid = null;
      fields.forEach((field) => {
        const valid = field.checkValidity();
        field.setAttribute('aria-invalid', valid ? 'false' : 'true');
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        status.textContent = t.formInvalid;
        status.className = 'form-status is-error';
        firstInvalid.focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = t.formSending;
      status.textContent = '';
      status.className = 'form-status';

      const data = Object.fromEntries(new FormData(form));
      data.access_key = 'e24711e5-ecf8-4265-a880-68e184e1c72e';
      data.subject = `${t.mailPrefix} ${data.name || t.mailDefault}`;

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(data)
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || 'Submission failed');
        }

        status.textContent = t.formSuccess;
        status.className = 'form-status is-success';
        submitBtn.textContent = t.formSent;
        form.reset();
        fields.forEach((f) => f.removeAttribute('aria-invalid'));
        setTimeout(() => {
          submitBtn.textContent = t.formSubmit;
          submitBtn.disabled = false;
        }, 3500);
      } catch (err) {
        const subject = encodeURIComponent(`${t.mailPrefix} ${data.name || t.mailDefault}`);
        const body = encodeURIComponent(`Name: ${data.name || ''}
Email: ${data.email || ''}

${data.message || ''}`);
        status.textContent = t.formFallback;
        status.className = 'form-status is-error';
        window.location.href = `mailto:ericanthonywu89@gmail.com?subject=${subject}&body=${body}`;
        setTimeout(() => {
          submitBtn.textContent = t.formSubmit;
          submitBtn.disabled = false;
        }, 2500);
      }
    });
  }

  function initCompanyMarquee() {
    const marquee = document.querySelector('.company-marquee');
    const track = marquee ? marquee.querySelector('.company-marquee__track') : null;
    const firstGroup = track ? track.querySelector('.company-marquee__group') : null;
    if (!marquee || !track || !firstGroup) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const DURATION_SEC = 22;
    const RESUME_DELAY_MS = 1200;
    const DRAG_THRESHOLD_PX = 5;

    let groupWidth = 0;
    let offsetX = 0;
    let isHovering = false;
    let isDragging = false;
    let hasMoved = false;
    let suppressClick = false;
    let pointerId = null;
    let startX = 0;
    let startOffset = 0;
    let resumeAt = 0;
    let lastTime = 0;

    function wrapOffset(value) {
      if (groupWidth <= 0) return 0;
      let wrapped = value % groupWidth;
      if (wrapped >= 0) wrapped -= groupWidth;
      return wrapped;
    }

    function render() {
      track.style.transform = `translate3d(${offsetX}px, 0, 0)`;
    }

    function measure() {
      const nextWidth = firstGroup.getBoundingClientRect().width;
      if (nextWidth > 0) {
        const initialized = groupWidth > 0;
        groupWidth = nextWidth;
        offsetX = initialized ? wrapOffset(offsetX) : -groupWidth;
        render();
      }
    }

    marquee.classList.add('is-interactive');
    measure();

    if (window.ResizeObserver) {
      new ResizeObserver(measure).observe(firstGroup);
    } else {
      window.addEventListener('resize', measure, { passive: true });
    }

    marquee.addEventListener('dragstart', (e) => e.preventDefault());

    marquee.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') isHovering = true;
    });

    marquee.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') isHovering = false;
    });

    marquee.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (marquee.matches(':has(:focus-visible)')) return;
      isDragging = true;
      hasMoved = false;
      pointerId = e.pointerId;
      startX = e.clientX;
      startOffset = offsetX;
      marquee.classList.add('is-dragging');
    });

    marquee.addEventListener('pointermove', (e) => {
      if (!isDragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      if (!hasMoved && Math.abs(dx) > DRAG_THRESHOLD_PX) {
        hasMoved = true;
        if (marquee.setPointerCapture) {
          try { marquee.setPointerCapture(pointerId); } catch (err) {}
        }
      }
      if (hasMoved) {
        offsetX = wrapOffset(startOffset + dx);
        render();
      }
    });

    function endDrag(e) {
      if (!isDragging || (pointerId !== null && e.pointerId !== pointerId)) return;
      if (hasMoved) {
        suppressClick = true;
        resumeAt = performance.now() + RESUME_DELAY_MS;
        setTimeout(() => { suppressClick = false; }, 0);
      }
      if (marquee.releasePointerCapture && marquee.hasPointerCapture && marquee.hasPointerCapture(e.pointerId)) {
        try { marquee.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      isDragging = false;
      pointerId = null;
      hasMoved = false;
      marquee.classList.remove('is-dragging');
    }

    marquee.addEventListener('pointerup', endDrag);
    marquee.addEventListener('pointercancel', endDrag);

    marquee.addEventListener('click', (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    marquee.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      if (marquee.matches(':has(:focus-visible)')) return;
      e.preventDefault();
      offsetX = wrapOffset(offsetX - e.deltaX);
      resumeAt = performance.now() + RESUME_DELAY_MS;
      render();
    }, { passive: false });

    function tick(now) {
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const focusPaused = marquee.matches(':has(:focus-visible)');
      if (!isDragging && !isHovering && !focusPaused && now >= resumeAt && groupWidth > 0) {
        const speed = groupWidth / DURATION_SEC;
        offsetX = wrapOffset(offsetX + speed * dt);
        render();
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initLanguageLinks();
    initHeaderScroll();
    initMobileMenu();
    initCopyEmail();
    initContactForm();
    initCompanyMarquee();
  });
})();
