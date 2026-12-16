(function () {
  'use strict';

  const currentLang = document.documentElement.lang === 'id' ? 'id' : 'en';
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const uiText = {
    en: {
      copyDefault: 'Copy',
      copyDone: 'Copied! ✓',
      tzActive: 'Working Hours Active',
      tzAsync: 'Flexible Scheduling',
      formSuccess: 'Thank you. Your inquiry has been sent directly to my email, and I will reply within 1 business day.',
      formFallback: 'Opening your email app with your project details pre-filled...',
      mailSubjectPrefix: '[Client Inquiry]',
      mailDefaultTopic: 'New Project',
      mailDefaultVisitor: 'Website Visitor',
      mailLabelName: 'Name',
      mailLabelEmail: 'Email',
      mailLabelGoal: 'Project Goal',
      mailLabelScope: 'Project Scope & Timeline'
    },
    id: {
      copyDefault: 'Salin',
      copyDone: 'Tersalin! ✓',
      tzActive: 'Jam Kerja Aktif',
      tzAsync: 'Jadwal Fleksibel',
      formSuccess: 'Terima kasih. Pesan Anda telah terkirim ke email saya dan akan saya balas dalam 1 hari kerja.',
      formFallback: 'Membuka aplikasi email Anda dengan rincian proyek yang sudah terisi...',
      mailSubjectPrefix: '[Konsultasi Proyek]',
      mailDefaultTopic: 'Proyek Baru',
      mailDefaultVisitor: 'Pengunjung Website',
      mailLabelName: 'Nama',
      mailLabelEmail: 'Email',
      mailLabelGoal: 'Tujuan Proyek',
      mailLabelScope: 'Ruang Lingkup & Target Waktu'
    }
  };

  // Preserve section hash when switching between static / and /id/ pages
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

  function initMobileMenu() {
    const toggle = document.getElementById('navToggle');
    const drawer = document.getElementById('mobileDrawer');
    const links = document.querySelectorAll('.mobile-drawer__link');

    if (!toggle || !drawer) return;

    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    links.forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) closeDrawer();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
        toggle.focus();
      }
    });
  }

  // Pre-select the matching inquiry dropdown option when clicking an engagement tier CTA
  function initScopePreselection() {
    const scopeSelect = document.getElementById('projectScope');
    const nameInput = document.getElementById('clientName');
    const detailsInput = document.getElementById('projectDetails');
    if (!scopeSelect) return;

    document.querySelectorAll('[data-select-scope]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const scopeKey = trigger.getAttribute('data-select-scope');
        const matchingOption = scopeSelect.querySelector(`option[data-scope-key="${scopeKey}"]`);
        if (matchingOption) {
          scopeSelect.value = matchingOption.value;
          scopeSelect.classList.add('is-highlighted');
          setTimeout(() => scopeSelect.classList.remove('is-highlighted'), 1600);
        }
        setTimeout(() => {
          const targetField = (nameInput && !nameInput.value) ? nameInput : detailsInput;
          if (targetField) targetField.focus({ preventScroll: true });
        }, prefersReducedMotion ? 50 : 750);
      });
    });
  }

  function initContactForm() {
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const status = document.getElementById('formStatus');
    if (!form || !submitBtn || !status) return;

    const t = uiText[currentLang];

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const btnText = submitBtn.querySelector('.btn__text');
      const btnLoading = submitBtn.querySelector('.btn__loading');
      const btnSuccess = submitBtn.querySelector('.btn__success');

      if (btnText) btnText.style.display = 'none';
      if (btnLoading) btnLoading.style.display = 'inline';
      submitBtn.disabled = true;
      status.textContent = '';
      status.className = 'form-status';

      const formData = new FormData(form);
      const data = Object.fromEntries(formData);
      data.access_key = 'e24711e5-ecf8-4265-a880-68e184e1c72e';
      data.subject = `${t.mailSubjectPrefix} ${data.engagement_type || t.mailDefaultTopic} (${data.name || t.mailDefaultVisitor})`;

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(data)
        });
        const result = await response.json();

        if (result.success) {
          status.textContent = t.formSuccess;
          status.className = 'form-status is-success';
          form.reset();
          if (btnLoading) btnLoading.style.display = 'none';
          if (btnSuccess) btnSuccess.style.display = 'inline';

          setTimeout(() => {
            if (btnSuccess) btnSuccess.style.display = 'none';
            if (btnText) btnText.style.display = 'inline';
            submitBtn.disabled = false;
          }, 4000);
        } else {
          throw new Error(result.message || 'Submission failed');
        }
      } catch (err) {
        // Fall back to mailto when third-party form endpoint is unreachable or blocked
        const mailtoSubject = encodeURIComponent(`${t.mailSubjectPrefix} ${data.engagement_type || t.mailDefaultTopic} - ${data.name || t.mailDefaultVisitor}`);
        const mailtoBody = encodeURIComponent(
          `${t.mailLabelName}: ${data.name || ''}
` +
          `${t.mailLabelEmail}: ${data.email || ''}
` +
          `${t.mailLabelGoal}: ${data.engagement_type || ''}

` +
          `${t.mailLabelScope}:
${data.message || ''}`
        );
        window.location.href = `mailto:ericanthonywu89@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;

        status.textContent = t.formFallback;
        status.className = 'form-status is-success';

        setTimeout(() => {
          if (btnLoading) btnLoading.style.display = 'none';
          if (btnText) btnText.style.display = 'inline';
          submitBtn.disabled = false;
        }, 3000);
      }
    });
  }

  function initCopyEmail() {
    const copyBtn = document.getElementById('copyEmailBtn');
    const copyPill = document.getElementById('copyEmailPill');
    if (!copyBtn || !copyPill) return;

    const t = uiText[currentLang];
    const email = 'ericanthonywu89@gmail.com';

    copyBtn.addEventListener('click', () => {
      if (!navigator.clipboard) {
        window.location.href = `mailto:${email}`;
        return;
      }
      navigator.clipboard.writeText(email).then(() => {
        copyPill.textContent = t.copyDone;
        copyPill.classList.add('is-copied');
        setTimeout(() => {
          copyPill.textContent = t.copyDefault;
          copyPill.classList.remove('is-copied');
        }, 2500);
      }).catch(() => {
        window.location.href = `mailto:${email}`;
      });
    });
  }

  function initHeaderScroll() {
    const header = document.getElementById('header');
    if (!header) return;

    window.addEventListener('scroll', () => {
      header.style.boxShadow = window.scrollY > 20
        ? '0 4px 20px -2px rgba(15, 23, 42, 0.08)'
        : 'none';
    }, { passive: true });
  }

  function initSmoothScroll() {
    let currentAnimId = null;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function cancelAnimation() {
      if (currentAnimId) {
        cancelAnimationFrame(currentAnimId);
        currentAnimId = null;
      }
    }

    window.addEventListener('wheel', cancelAnimation, { passive: true });
    window.addEventListener('touchmove', cancelAnimation, { passive: true });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const targetElement = document.querySelector(href);
        if (!targetElement) return;

        e.preventDefault();
        const header = document.getElementById('header');
        const headerOffset = header ? header.offsetHeight + 8 : 76;
        const targetPos = Math.max(0, targetElement.getBoundingClientRect().top + window.pageYOffset - headerOffset);

        if (prefersReducedMotion) {
          window.scrollTo(0, targetPos);
        } else {
          cancelAnimation();
          const startPosition = window.pageYOffset || document.documentElement.scrollTop;
          const distance = targetPos - startPosition;
          if (Math.abs(distance) >= 2) {
            const duration = Math.min(950, Math.max(500, Math.round(Math.pow(Math.abs(distance), 0.45) * 34)));
            const startTime = performance.now();
            const step = (now) => {
              const progress = Math.min((now - startTime) / duration, 1);
              window.scrollTo(0, startPosition + distance * easeInOutCubic(progress));
              currentAnimId = progress < 1 ? requestAnimationFrame(step) : null;
            };
            currentAnimId = requestAnimationFrame(step);
          }
        }

        try {
          history.pushState(null, '', href);
        } catch (err) {}
      });
    });
  }

  // Draw static hero node constellation on load; animate only during active pointer movement
  function initAmbientCanvas() {
    const canvas = document.getElementById('ambientCanvas');
    if (!canvas || !canvas.parentElement) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement.offsetWidth);
    let height = (canvas.height = canvas.parentElement.offsetHeight);

    const particles = [];
    const count = Math.min(28, Math.max(12, Math.floor(width / 42)));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: ((i * 137.5) % 100) / 100 * width,
        y: ((i * 73.1 + 19) % 100) / 100 * height,
        vx: ((i % 2 === 0 ? 1 : -1) * 0.28),
        vy: ((i % 3 === 0 ? 1 : -1) * 0.22),
        radius: (i % 3) * 0.6 + 1.4
      });
    }

    let mouse = { x: -999, y: -999 };
    let rafId = null;
    let activeUntil = 0;

    function drawFrame(stepPhysics) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (stepPhysics) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 0 && dist < 120) {
            const force = (120 - dist) / 120;
            p.x += (dx / dist) * force * 1.4;
            p.y += (dy / dist) * force * 1.4;
          }
          p.x = (p.x + p.vx + width) % width;
          p.y = (p.y + p.vy + height) % height;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(37, 99, 235, 0.42)';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const cdx = p.x - p2.x;
          const cdy = p.y - p2.y;
          const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
          if (cdist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(37, 99, 235, ${0.16 * (1 - cdist / 135)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }

    function loop() {
      if (performance.now() < activeUntil) {
        drawFrame(true);
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }

    drawFrame(false);

    window.addEventListener('resize', () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.offsetWidth;
      height = canvas.height = canvas.parentElement.offsetHeight;
      drawFrame(false);
    });

    if (prefersReducedMotion) return;

    const heroSection = document.getElementById('hero');
    if (heroSection) {
      heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        activeUntil = performance.now() + 1200;
        if (!rafId) rafId = requestAnimationFrame(loop);
      });
      heroSection.addEventListener('mouseleave', () => {
        mouse.x = -999;
        mouse.y = -999;
      });
    }
  }

  function initMagneticButtons() {
    if (prefersReducedMotion) return;
    document.querySelectorAll('.btn-magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.14}px, ${y * 0.14}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  function initLiveTimezoneClock() {
    const clockWIB = document.getElementById('clockWIB');
    const statusBadge = document.getElementById('tzStatusBadge');
    const statusText = document.getElementById('tzStatusText');
    const t = uiText[currentLang];

    function updateClocks() {
      const now = new Date();
      try {
        const formatted = now.toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
        if (clockWIB) clockWIB.textContent = `${formatted} WIB`;

        const jktHour = parseInt(now.toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          hour12: false
        }), 10);
        const isWorkHours = jktHour >= 8 && jktHour < 22;

        if (statusBadge && statusText) {
          statusBadge.classList.toggle('is-async', !isWorkHours);
          statusText.textContent = isWorkHours ? t.tzActive : t.tzAsync;
        }
      } catch (e) {
        if (clockWIB) clockWIB.textContent = 'UTC+7 WIB';
      }
    }

    updateClocks();
    setInterval(updateClocks, 1000);
  }

  function initCardSpotlights() {
    if (prefersReducedMotion) return;
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLanguageLinks();
    initMobileMenu();
    initScopePreselection();
    initContactForm();
    initCopyEmail();
    initHeaderScroll();
    initSmoothScroll();
    initAmbientCanvas();
    initMagneticButtons();
    initLiveTimezoneClock();
    initCardSpotlights();
  });
})();
