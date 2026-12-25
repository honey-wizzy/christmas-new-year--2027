/* ==========================================================================
   FESTIVA 2027 — Interactive Vanilla JavaScript (ES6+)
   Clean, safe DOM manipulation using textContent for user-provided text.
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEYS = {
    wishes: 'festiva2027_wishes',
    resolutions: 'festiva2027_resolutions',
    gifts: 'festiva2027_opened_gifts',
  };

  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  /* ------------------------------------------------------------------------
     Safe localStorage Helpers
     ------------------------------------------------------------------------ */
  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     1. Navigation Bar & Mobile Menu
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));

    if (!header) return;

    const updateHeaderScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    updateHeaderScroll();

    const setMenuOpen = (isOpen) => {
      if (!toggle || !mobileNav) return;
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation menu' : 'Open navigation menu'
      );
      mobileNav.hidden = !isOpen;
    };

    if (toggle && mobileNav) {
      toggle.addEventListener('click', () => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        setMenuOpen(!expanded);
      });

      mobileLinks.forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
      });

      mobileNav.querySelectorAll('[data-open-celebration]').forEach((btn) => {
        btn.addEventListener('click', () => setMenuOpen(false));
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !mobileNav.hidden) {
          setMenuOpen(false);
          toggle.focus();
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 900 && !mobileNav.hidden) {
          setMenuOpen(false);
        }
      });
    }

    // Highlight active section link on scroll
    if ('IntersectionObserver' in window && navLinks.length > 0) {
      const linkMap = new Map();
      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
          linkMap.set(href.slice(1), link);
        }
      });

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const activeLink = linkMap.get(entry.target.id);
            if (!activeLink) return;
            navLinks.forEach((l) => l.classList.remove('active'));
            activeLink.classList.add('active');
          });
        },
        { rootMargin: '-38% 0px -55% 0px' }
      );

      linkMap.forEach((_, id) => {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Ambient Snowfall & Golden Particles Canvas
     ------------------------------------------------------------------------ */
  function initSnowfall() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById('snow-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 700 ? 34 : 62;
      if (particles.length !== targetCount) {
        particles = Array.from({ length: targetCount }, (_, i) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: i % 5 === 0 ? Math.random() * 2.1 + 1.1 : Math.random() * 2.2 + 0.8,
          vy: i % 5 === 0 ? Math.random() * 0.35 + 0.16 : Math.random() * 0.65 + 0.25,
          vx: (Math.random() - 0.5) * 0.35,
          alpha: Math.random() * 0.55 + 0.2,
          isGold: i % 5 === 0,
          sway: Math.random() * Math.PI * 2,
        }));
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.sway += 0.012;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.sway) * 0.22;

        if (p.y > height + 8) {
          p.y = -8;
          p.x = Math.random() * width;
        }
        if (p.x > width + 8) p.x = -8;
        if (p.x < -8) p.x = width + 8;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.isGold
          ? `rgba(235, 201, 110, ${p.alpha})`
          : `rgba(248, 244, 233, ${p.alpha})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(draw);
    };

    resize();
    draw();

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 160);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        draw();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Live New Year 2027 Countdown (January 1, 2027 at 12:00 AM)
     ------------------------------------------------------------------------ */
  function initCountdown() {
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minutesEl = document.getElementById('cd-minutes');
    const secondsEl = document.getElementById('cd-seconds');
    const gridEl = document.getElementById('countdown-grid');
    const completeEl = document.getElementById('countdown-complete');
    const targetEl = document.getElementById('countdown-target');

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    // January 1, 2027 at 00:00:00 local time
    const targetTime = new Date(2027, 0, 1, 0, 0, 0).getTime();

    const setDigit = (el, nextValue) => {
      const formatted = String(nextValue).padStart(2, '0');
      if (el.textContent === formatted) return;
      el.textContent = formatted;
      if (!prefersReducedMotion) {
        el.classList.remove('tick');
        // Force reflow so animation restarts cleanly on changed digits
        void el.offsetWidth;
        el.classList.add('tick');
      }
    };

    let timerId = null;

    const update = () => {
      const now = Date.now();
      const diff = targetTime - now;

      if (diff <= 0) {
        if (gridEl) gridEl.hidden = true;
        if (completeEl) completeEl.hidden = false;
        if (targetEl) {
          targetEl.textContent = 'January 1, 2027 has arrived. Happy New Year!';
        }
        if (timerId) {
          window.clearInterval(timerId);
          timerId = null;
        }
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setDigit(daysEl, days);
      setDigit(hoursEl, hours);
      setDigit(minutesEl, minutes);
      setDigit(secondsEl, seconds);
    };

    update();
    timerId = window.setInterval(update, 1000);
  }

  /* ------------------------------------------------------------------------
     4. Interactive Christmas Gift Boxes & Modal
     ------------------------------------------------------------------------ */
  function initGiftBoxes() {
    const giftButtons = Array.from(document.querySelectorAll('.gift-box'));
    const modal = document.getElementById('gift-modal');
    const closeBtn = document.getElementById('gift-modal-close');
    const doneBtn = document.getElementById('gift-modal-done');
    const kickerEl = document.getElementById('gift-modal-kicker');
    const titleEl = document.getElementById('gift-modal-title');
    const messageEl = document.getElementById('gift-modal-message');
    const blessingEl = document.getElementById('gift-modal-blessing');

    if (!giftButtons.length || !modal || !titleEl || !messageEl || !blessingEl) return;

    const gifts = [
      {
        kicker: 'Crimson Velvet Surprise',
        title: 'A Gift of Deep Joy',
        message:
          'May laughter echo in your home long after the final ornament is packed away, and may every gathering bring warmth to your heart.',
        blessing: '“Joy multiplies the moment it is shared.”',
      },
      {
        kicker: 'Emerald Pine Surprise',
        title: 'A Gift of Bold Growth',
        message:
          'Like an evergreen standing tall through winter, may your talents stay strong, your curiosity keep growing, and your 2027 projects flourish.',
        blessing: '“Steady roots make way for extraordinary seasons.”',
      },
      {
        kicker: 'Champagne Ivory Surprise',
        title: 'A Gift of Quiet Peace',
        message:
          'May you find calm mornings, restorative rest, faithful friendships, and bright clarity for every decision waiting in the new year.',
        blessing: '“Peace is the brightest light of every winter night.”',
      },
    ];

    const savedOpened = readStorage(STORAGE_KEYS.gifts, []);
    const openedSet = new Set(Array.isArray(savedOpened) ? savedOpened : []);
    let lastFocused = null;

    const syncGiftUI = () => {
      giftButtons.forEach((btn) => {
        const id = Number(btn.dataset.giftId);
        const statusEl = btn.querySelector(`[data-gift-status="${id}"]`);
        const isOpened = openedSet.has(id);
        btn.classList.toggle('opened', isOpened);
        if (statusEl) {
          statusEl.textContent = isOpened ? 'Opened · View again' : 'Tap to unwrap';
        }
      });
    };

    const openModal = (gift) => {
      if (kickerEl) kickerEl.textContent = gift.kicker;
      titleEl.textContent = gift.title;
      messageEl.textContent = gift.message;
      blessingEl.textContent = gift.blessing;
      modal.hidden = false;
      document.body.classList.add('modal-open');
      if (doneBtn) doneBtn.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    syncGiftUI();

    giftButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.giftId);
        const gift = gifts[id];
        if (!gift) return;

        lastFocused = btn;
        btn.classList.add('opening');

        const delay = prefersReducedMotion ? 0 : 420;
        window.setTimeout(() => {
          btn.classList.remove('opening');
          openedSet.add(id);
          writeStorage(STORAGE_KEYS.gifts, Array.from(openedSet));
          syncGiftUI();
          openModal(gift);
        }, delay);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (doneBtn) doneBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Personalized Christmas Greeting Generator
     ------------------------------------------------------------------------ */
  function initGreetingGenerator() {
    const form = document.getElementById('greeting-form');
    const nameInput = document.getElementById('greeting-name');
    const errorEl = document.getElementById('greeting-error');
    const cardEl = document.getElementById('greeting-card');
    const salutationEl = document.getElementById('greeting-salutation');
    const outputEl = document.getElementById('greeting-output');
    const shuffleBtn = document.getElementById('greeting-shuffle');
    const copyBtn = document.getElementById('copy-greeting-btn');

    if (!form || !nameInput || !salutationEl || !outputEl || !cardEl) return;

    const templates = [
      (name) =>
        `Merry Christmas, ${name}! May your Christmas be filled with joy and your 2027 be full of wonderful opportunities.`,
      (name) =>
        `Season's warmest wishes to you, ${name}. May laughter fill your home this December, and may every goal you set in 2027 unfold with grace.`,
      (name) =>
        `Happy Holidays, ${name}! Thank you for bringing light into the world. Here is to peace, bold creativity, and bright new beginnings in 2027.`,
    ];

    let currentIndex = 0;
    let lastName = '';

    const renderGreeting = (name, index) => {
      salutationEl.textContent = `Merry Christmas, ${name}`;
      outputEl.textContent = templates[index % templates.length](name);
      if (shuffleBtn) shuffleBtn.hidden = false;
      if (copyBtn) {
        copyBtn.hidden = false;
        copyBtn.textContent = 'Copy text';
      }

      if (!prefersReducedMotion) {
        cardEl.classList.remove('reveal');
        void cardEl.offsetWidth;
        cardEl.classList.add('reveal');
      }
    };

    const showError = (msg) => {
      if (!errorEl) return;
      errorEl.textContent = msg;
      errorEl.hidden = false;
    };

    const clearError = () => {
      if (!errorEl) return;
      errorEl.textContent = '';
      errorEl.hidden = true;
    };

    nameInput.addEventListener('input', () => {
      if (nameInput.value.trim().length > 0) clearError();
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const cleaned = nameInput.value.trim();

      if (!cleaned) {
        showError('Please enter your name first so we can personalize your greeting card.');
        nameInput.focus();
        return;
      }

      clearError();
      lastName = cleaned;
      currentIndex = 0;
      renderGreeting(lastName, currentIndex);
    });

    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        if (!lastName) return;
        currentIndex = (currentIndex + 1) % templates.length;
        renderGreeting(lastName, currentIndex);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = outputEl.textContent || '';
        if (!text) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const temp = document.createElement('textarea');
            temp.value = text;
            temp.setAttribute('readonly', '');
            temp.style.position = 'fixed';
            temp.style.left = '-9999px';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
          }
          copyBtn.textContent = 'Copied!';
        } catch {
          copyBtn.textContent = 'Copy unavailable';
        }
        window.setTimeout(() => {
          copyBtn.textContent = 'Copy text';
        }, 1800);
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Make a Wish for 2027 (Browser-local localStorage)
     ------------------------------------------------------------------------ */
  function initWishBoard() {
    const form = document.getElementById('wish-form');
    const nameInput = document.getElementById('wish-name');
    const textInput = document.getElementById('wish-text');
    const charCountEl = document.getElementById('wish-char-count');
    const feedbackEl = document.getElementById('wish-feedback');
    const resetBtn = document.getElementById('wish-reset-btn');
    const listEl = document.getElementById('saved-wishes-list');
    const emptyEl = document.getElementById('empty-wishes');
    const clearAllBtn = document.getElementById('clear-all-wishes-btn');

    if (!form || !nameInput || !textInput || !listEl || !emptyEl) return;

    let wishes = readStorage(STORAGE_KEYS.wishes, []);
    if (!Array.isArray(wishes)) wishes = [];

    const setFeedback = (message, kind) => {
      if (!feedbackEl) return;
      feedbackEl.textContent = message;
      feedbackEl.classList.remove('is-success', 'is-error');
      feedbackEl.classList.add(kind === 'error' ? 'is-error' : 'is-success');
      feedbackEl.hidden = false;
    };

    const clearFeedback = () => {
      if (!feedbackEl) return;
      feedbackEl.textContent = '';
      feedbackEl.hidden = true;
    };

    const updateCharCount = () => {
      if (!charCountEl) return;
      charCountEl.textContent = `${textInput.value.length} / 280 characters`;
    };

    const formatDate = (iso) => {
      try {
        return new Date(iso).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
      } catch {
        return 'Saved';
      }
    };

    const renderWishes = () => {
      listEl.textContent = '';
      emptyEl.hidden = wishes.length > 0;
      if (clearAllBtn) clearAllBtn.hidden = wishes.length === 0;

      wishes.forEach((wish) => {
        const card = document.createElement('article');
        card.className = 'saved-wish-card';

        const quote = document.createElement('p');
        quote.className = 'saved-wish-message';
        quote.textContent = `“${wish.message}”`;

        const footer = document.createElement('div');
        footer.className = 'saved-wish-footer';

        const meta = document.createElement('div');
        const author = document.createElement('span');
        author.className = 'saved-wish-author';
        author.textContent = wish.name;

        const sep = document.createElement('span');
        sep.textContent = ' · ';
        sep.setAttribute('aria-hidden', 'true');

        const date = document.createElement('span');
        date.textContent = formatDate(wish.createdAt);

        meta.appendChild(author);
        meta.appendChild(sep);
        meta.appendChild(date);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'wish-remove-btn';
        removeBtn.textContent = 'Remove';
        removeBtn.setAttribute('aria-label', `Remove wish by ${wish.name}`);
        removeBtn.addEventListener('click', () => {
          wishes = wishes.filter((item) => item.id !== wish.id);
          writeStorage(STORAGE_KEYS.wishes, wishes);
          renderWishes();
        });

        footer.appendChild(meta);
        footer.appendChild(removeBtn);

        card.appendChild(quote);
        card.appendChild(footer);
        listEl.appendChild(card);
      });
    };

    textInput.addEventListener('input', updateCharCount);
    updateCharCount();
    renderWishes();

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const authorName = nameInput.value.trim();
      const message = textInput.value.trim();

      if (!authorName) {
        setFeedback('Please enter your name before saving your wish.', 'error');
        nameInput.focus();
        return;
      }

      if (!message) {
        setFeedback('Please write a wish for 2027 so we can save your card.', 'error');
        textInput.focus();
        return;
      }

      const newWish = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: authorName,
        message,
        createdAt: new Date().toISOString(),
      };

      wishes.unshift(newWish);
      const savedOk = writeStorage(STORAGE_KEYS.wishes, wishes);
      renderWishes();

      form.reset();
      updateCharCount();

      if (savedOk) {
        setFeedback(
          'Your wish has been saved locally in this browser. Select "Write Another Wish" anytime to add more.',
          'success'
        );
      } else {
        setFeedback(
          'Your wish is shown for this visit, though your browser blocked local storage.',
          'success'
        );
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        updateCharCount();
        clearFeedback();
        nameInput.focus();
      });
    }

    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        wishes = [];
        writeStorage(STORAGE_KEYS.wishes, wishes);
        renderWishes();
        setFeedback('All saved wishes were cleared from this browser.', 'success');
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Interactive New Year Resolutions
     ------------------------------------------------------------------------ */
  function initResolutions() {
    const cards = Array.from(document.querySelectorAll('.resolution-card'));
    const summaryEl = document.getElementById('resolution-summary');
    const clearBtn = document.getElementById('clear-resolutions-btn');

    if (!cards.length) return;

    const stored = readStorage(STORAGE_KEYS.resolutions, []);
    const selected = new Set(Array.isArray(stored) ? stored : []);

    const syncUI = () => {
      let count = 0;
      cards.forEach((card) => {
        const id = card.dataset.resolutionId;
        const isSelected = Boolean(id && selected.has(id));
        card.setAttribute('aria-pressed', String(isSelected));
        if (isSelected) count += 1;
      });

      if (summaryEl) {
        summaryEl.textContent = `${count} of ${cards.length} resolutions chosen`;
      }
      if (clearBtn) {
        clearBtn.hidden = count === 0;
      }
    };

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.resolutionId;
        if (!id) return;
        if (selected.has(id)) {
          selected.delete(id);
        } else {
          selected.add(id);
        }
        writeStorage(STORAGE_KEYS.resolutions, Array.from(selected));
        syncUI();
      });
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        selected.clear();
        writeStorage(STORAGE_KEYS.resolutions, []);
        syncUI();
      });
    }

    syncUI();
  }

  /* ------------------------------------------------------------------------
     8. Full-Screen Celebration Mode & Canvas Fireworks
     ------------------------------------------------------------------------ */
  function initCelebrationMode() {
    const overlay = document.getElementById('celebration-overlay');
    const canvas = document.getElementById('fireworks-canvas');
    const openButtons = Array.from(document.querySelectorAll('[data-open-celebration]'));
    const exitBtn = document.getElementById('exit-celebration-btn');
    const burstBtn = document.getElementById('celebration-burst-btn');

    if (!overlay || !canvas || !exitBtn) return;

    const ctx = canvas.getContext('2d');
    const colors = ['#EBC96E', '#D6AD48', '#F8F4E9', '#D94B53', '#15A078'];

    let isActive = false;
    let rafId = null;
    let launchTimer = null;
    let particles = [];
    let confetti = [];
    let width = 0;
    let height = 0;
    let lastTrigger = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnBurst = (cx, cy) => {
      const count = width < 700 ? 44 : 70;
      const mainColor = colors[Math.floor(Math.random() * colors.length)];
      const secondaryColor = colors[Math.floor(Math.random() * colors.length)];

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = Math.random() * (width < 700 ? 3.8 : 5.4) + 1.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: Math.random() * 0.014 + 0.009,
          color: i % 3 === 0 ? secondaryColor : mainColor,
          radius: Math.random() * 2.2 + 1.1,
        });
      }
    };

    const seedConfetti = () => {
      const count = width < 700 ? 32 : 60;
      confetti = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * -height,
        w: Math.random() * 7 + 4,
        h: Math.random() * 4 + 3,
        vy: Math.random() * 2 + 1.2,
        vx: (Math.random() - 0.5) * 1.1,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.12,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
    };

    const frame = () => {
      if (!isActive || !ctx) return;

      ctx.fillStyle = 'rgba(5, 9, 20, 0.22)';
      ctx.fillRect(0, 0, width, height);

      // Update sparks
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.055; // gentle gravity
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update drifting confetti ribbons
      ctx.globalAlpha = 0.85;
      for (const c of confetti) {
        c.y += c.vy;
        c.x += c.vx;
        c.rot += c.vRot;
        if (c.y > height + 16) {
          c.y = -16;
          c.x = Math.random() * width;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(frame);
    };

    const triggerSalvo = () => {
      const bursts = width < 700 ? 2 : 3;
      for (let i = 0; i < bursts; i += 1) {
        const x = width * (0.2 + Math.random() * 0.6);
        const y = height * (0.16 + Math.random() * 0.42);
        spawnBurst(x, y);
      }
    };

    const startCelebration = (triggerEl) => {
      if (isActive) return;
      isActive = true;
      lastTrigger = triggerEl || null;
      overlay.hidden = false;
      document.body.classList.add('modal-open');
      resize();
      exitBtn.focus();

      if (prefersReducedMotion) {
        if (ctx) {
          ctx.clearRect(0, 0, width, height);
          spawnBurst(width * 0.25, height * 0.28);
          spawnBurst(width * 0.75, height * 0.28);
          for (const p of particles) {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        return;
      }

      particles = [];
      seedConfetti();
      if (ctx) ctx.clearRect(0, 0, width, height);
      triggerSalvo();
      launchTimer = window.setInterval(triggerSalvo, 1150);
      frame();
    };

    const stopCelebration = () => {
      isActive = false;
      overlay.hidden = true;
      document.body.classList.remove('modal-open');
      if (launchTimer) {
        window.clearInterval(launchTimer);
        launchTimer = null;
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      particles = [];
      confetti = [];
      if (ctx) ctx.clearRect(0, 0, width, height);
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    };

    openButtons.forEach((btn) => {
      btn.addEventListener('click', () => startCelebration(btn));
    });

    exitBtn.addEventListener('click', stopCelebration);

    if (burstBtn) {
      burstBtn.addEventListener('click', () => {
        if (!prefersReducedMotion) triggerSalvo();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isActive) {
        stopCelebration();
      }
    });

    window.addEventListener('resize', () => {
      if (isActive) resize();
    });
  }

  /* ------------------------------------------------------------------------
     9. Optional Music-Box Holiday Melody (Web Audio API, Never Autoplays)
     ------------------------------------------------------------------------ */
  function initMusicControl() {
    const toggleBtn = document.getElementById('music-toggle');
    const labelEl = document.getElementById('music-label');
    const statusEl = document.getElementById('music-status');

    if (!toggleBtn || !labelEl) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;
    let loopTimer = null;
    let isPlaying = false;
    let noteIndex = 0;

    // Gentle public-domain traditional melody progression (original music-box synthesis)
    // "We Wish You a Merry Christmas" inspired chime notes in Hz
    const melody = [
      { f: 261.63, d: 0.42 }, // C4
      { f: 349.23, d: 0.42 }, // F4
      { f: 349.23, d: 0.24 },
      { f: 392.0, d: 0.24 },  // G4
      { f: 349.23, d: 0.24 },
      { f: 329.63, d: 0.24 }, // E4
      { f: 293.66, d: 0.42 }, // D4
      { f: 293.66, d: 0.42 },
      { f: 293.66, d: 0.42 },
      { f: 392.0, d: 0.42 },  // G4
      { f: 392.0, d: 0.24 },
      { f: 440.0, d: 0.24 },  // A4
      { f: 392.0, d: 0.24 },
      { f: 349.23, d: 0.24 },
      { f: 329.63, d: 0.42 }, // E4
      { f: 261.63, d: 0.42 }, // C4
      { f: 261.63, d: 0.42 },
      { f: 440.0, d: 0.42 },  // A4
      { f: 440.0, d: 0.24 },
      { f: 493.88, d: 0.24 }, // B4
      { f: 440.0, d: 0.24 },
      { f: 392.0, d: 0.24 },
      { f: 349.23, d: 0.42 }, // F4
      { f: 293.66, d: 0.42 }, // D4
      { f: 261.63, d: 0.24 },
      { f: 261.63, d: 0.24 },
      { f: 293.66, d: 0.42 },
      { f: 392.0, d: 0.42 },
      { f: 329.63, d: 0.42 },
      { f: 349.23, d: 0.85 }, // F4 rest
    ];

    const showStatus = (msg) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.hidden = false;
      window.setTimeout(() => {
        statusEl.hidden = true;
      }, 3600);
    };

    const playNote = (freq, duration) => {
      if (!audioCtx || audioCtx.state !== 'running') return;
      const now = audioCtx.currentTime;

      const osc = audioCtx.createOscillator();
      const harmonic = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(freq * 2, now);

      const harmonicGain = audioCtx.createGain();
      harmonicGain.gain.setValueAtTime(0.08, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.45, duration * 1.4));

      osc.connect(gain);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + duration * 1.5);
      harmonic.stop(now + duration * 1.5);
    };

    const scheduleNext = () => {
      if (!isPlaying) return;
      const note = melody[noteIndex % melody.length];
      playNote(note.f, note.d);
      noteIndex += 1;
      loopTimer = window.setTimeout(scheduleNext, note.d * 1000);
    };

    const stopPlayback = () => {
      isPlaying = false;
      if (loopTimer) {
        window.clearTimeout(loopTimer);
        loopTimer = null;
      }
      toggleBtn.setAttribute('aria-pressed', 'false');
      toggleBtn.setAttribute('aria-label', 'Play festive chimes');
      labelEl.textContent = 'Play Music';
    };

    const startPlayback = async () => {
      if (!AudioCtx) {
        showStatus('Audio playback is unavailable in this browser.');
        return;
      }

      try {
        if (!audioCtx) {
          audioCtx = new AudioCtx();
        }
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
        }
        isPlaying = true;
        toggleBtn.setAttribute('aria-pressed', 'true');
        toggleBtn.setAttribute('aria-label', 'Pause festive chimes');
        labelEl.textContent = 'Pause Music';
        scheduleNext();
      } catch {
        stopPlayback();
        showStatus('Unable to start audio right now. Please try again.');
      }
    };

    toggleBtn.addEventListener('click', () => {
      if (isPlaying) {
        stopPlayback();
      } else {
        startPlayback();
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Graceful Image Fallback Handler
     ------------------------------------------------------------------------ */
  function initImageFallbacks() {
    document.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => {
        // Keep decorative SVG/CSS fallback visible cleanly if an image fails to load
        img.style.visibility = 'hidden';
      });
    });
  }

  /* ------------------------------------------------------------------------
     Initialize FESTIVA 2027
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSnowfall();
    initCountdown();
    initGiftBoxes();
    initGreetingGenerator();
    initWishBoard();
    initResolutions();
    initCelebrationMode();
    initMusicControl();
    initImageFallbacks();
  });
})();
