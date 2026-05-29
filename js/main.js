/**
 * Arjun Mehra Visuals — main.js
 * ─────────────────────────────────────────────────────────
 * Features:
 *   1. Sticky nav scroll detection + blur
 *   2. Hamburger mobile menu
 *   3. Smooth-scroll hero CTA (+ all anchor links)
 *   4. Portfolio filter tabs with fade-in reveal
 *   5. Booking form validation + success state
 *   6. Scroll-triggered entrance animations (IntersectionObserver)
 * ─────────────────────────────────────────────────────────
 */

'use strict';

/* ═══════════════════════════════════════════════════════════
   1. NAV — sticky scroll + blur backdrop
   ═══════════════════════════════════════════════════════════ */
(function initNav() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;

  const SCROLL_THRESHOLD = 60;

  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      nav.classList.add('nav--scrolled');
    } else {
      nav.classList.remove('nav--scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();


/* ═══════════════════════════════════════════════════════════
   2. HAMBURGER — mobile nav toggle
   ═══════════════════════════════════════════════════════════ */
(function initHamburger() {
  const hamburger = document.getElementById('nav-hamburger');
  const navLinks  = document.getElementById('nav-links');
  if (!hamburger || !navLinks) return;

  let isOpen = false;

  function toggleMenu(open) {
    isOpen = (open !== undefined) ? open : !isOpen;
    hamburger.setAttribute('aria-expanded', String(isOpen));
    navLinks.classList.toggle('nav__links--open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';

    // Animate hamburger → ×
    const spans = hamburger.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity   = '';
      spans[2].style.transform = '';
    }
  }

  hamburger.addEventListener('click', () => toggleMenu());

  // Close on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (isOpen && !nav.contains(e.target)) toggleMenu(false);
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) toggleMenu(false);
  });
})();


/* ═══════════════════════════════════════════════════════════
   3. SMOOTH SCROLL — all in-page anchor links
   ═══════════════════════════════════════════════════════════ */
(function initSmoothScroll() {
  const NAV_HEIGHT = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '72',
    10
  );

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT - 16;

      window.scrollTo({ top, behavior: 'smooth' });

      // Update focus for accessibility
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    });
  });
})();


/* ═══════════════════════════════════════════════════════════
   4. PORTFOLIO FILTER — tab switching with fade reveal
   ═══════════════════════════════════════════════════════════ */
(function initPortfolioFilter() {
  const tabs  = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.portfolio-card');
  const grid  = document.getElementById('portfolio-grid');

  if (!tabs.length || !cards.length || !grid) return;

  let activeFilter = 'all';
  let animating    = false;

  /**
   * Animate cards in/out depending on the chosen filter.
   * Hidden cards are set to `display:none` after their exit
   * transition so they don't affect grid layout.
   */
  function applyFilter(filter) {
    if (filter === activeFilter || animating) return;

    animating    = true;
    activeFilter = filter;

    // Phase 1 — fade everything out simultaneously
    cards.forEach(card => {
      card.style.transition = 'opacity 200ms ease, transform 200ms ease';
      card.style.opacity    = '0';
      card.style.transform  = 'scale(0.96)';
    });

    // Phase 2 — after exit, hide/show and fade matching ones back in
    setTimeout(() => {
      // Reset grid to allow layout to reflow
      cards.forEach(card => {
        const cat     = card.dataset.category;
        const visible = filter === 'all' || cat === filter;

        if (visible) {
          card.style.display = '';          // restore to grid
          card.removeAttribute('data-hidden');
        } else {
          card.style.display = 'none';      // remove from flow
          card.setAttribute('data-hidden', 'true');
        }
      });

      // Force a reflow so the browser registers the display change
      // before we set opacity back to 1
      grid.offsetHeight; // eslint-disable-line no-unused-expressions

      // Phase 3 — stagger the visible cards back in
      const visibleCards = [...cards].filter(c => c.style.display !== 'none');
      visibleCards.forEach((card, i) => {
        card.style.transition = `opacity 350ms ${i * 50}ms cubic-bezier(0.22, 1, 0.36, 1),
                                  transform 350ms ${i * 50}ms cubic-bezier(0.22, 1, 0.36, 1)`;
        card.style.opacity    = '1';
        card.style.transform  = 'scale(1)';
      });

      animating = false;
    }, 220);
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', function () {
      // Update active tab UI
      tabs.forEach(t => {
        t.classList.remove('filter-tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      this.classList.add('filter-tab--active');
      this.setAttribute('aria-selected', 'true');

      applyFilter(this.dataset.filter);
    });

    // Keyboard support
    tab.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        tab.click();
      }
    });
  });
})();


/* ═══════════════════════════════════════════════════════════
   5. BOOKING FORM — lightweight validation + success state
   ═══════════════════════════════════════════════════════════ */
(function initBookingForm() {
  const form    = document.getElementById('booking-form');
  const success = document.getElementById('form-success');
  const submit  = document.getElementById('form-submit');
  if (!form || !success || !submit) return;

  const requiredFields = ['form-name', 'form-email', 'form-event-type', 'form-location'];

  function showError(input, show) {
    const group = input.closest('.form-group');
    if (!group) return;

    if (show) {
      input.style.borderColor = '#e05a4e';
      input.style.boxShadow   = '0 0 0 3px rgba(224, 90, 78, 0.15)';
    } else {
      input.style.borderColor = '';
      input.style.boxShadow   = '';
    }
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validate() {
    let valid = true;

    requiredFields.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;

      const isEmpty = !el.value.trim();
      const isEmailField = el.type === 'email';
      const isInvalidEmail = isEmailField && !isEmpty && !validateEmail(el.value.trim());

      if (isEmpty || isInvalidEmail) {
        showError(el, true);
        valid = false;
      } else {
        showError(el, false);
      }
    });

    return valid;
  }

  // Real-time inline feedback
  requiredFields.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => showError(el, false));
    el.addEventListener('blur', () => {
      const isEmpty = !el.value.trim();
      const isEmailField = el.type === 'email';
      const isInvalidEmail = isEmailField && !isEmpty && !validateEmail(el.value.trim());
      showError(el, isEmpty || isInvalidEmail);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validate()) return;

    // Show loading state
    const btnText = submit.querySelector('.btn__text');
    if (btnText) btnText.textContent = 'Sending…';
    submit.disabled = true;

    // Simulate async submission (replace with real fetch() call)
    setTimeout(() => {
      form.style.opacity = '0';
      form.style.transform = 'scale(0.97)';
      form.style.transition = 'opacity 300ms ease, transform 300ms ease';

      setTimeout(() => {
        form.hidden  = true;
        success.hidden = false;
        success.style.animation = 'heroFadeIn 500ms cubic-bezier(0.22, 1, 0.36, 1) both';
      }, 320);
    }, 1200);
  });
})();


/* ═══════════════════════════════════════════════════════════
   6. ENTRANCE ANIMATIONS — IntersectionObserver
   ═══════════════════════════════════════════════════════════ */
(function initEntranceAnimations() {
  if (!('IntersectionObserver' in window)) return;

  const style = document.createElement('style');
  style.textContent = `
    .reveal {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1),
                  transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .reveal.revealed {
      opacity: 1;
      transform: translateY(0);
    }
  `;
  document.head.appendChild(style);

  const targets = document.querySelectorAll(
    '.service-card, .portfolio-card, .testimonial-card, .about__image-wrap, .about__content, .booking__copy, .booking__form'
  );

  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach(el => observer.observe(el));
})();


/* ═══════════════════════════════════════════════════════════
   7. PORTFOLIO CARD — keyboard & focus reveal
   ═══════════════════════════════════════════════════════════ */
(function initCardAccessibility() {
  document.querySelectorAll('.portfolio-card[tabindex="0"]').forEach(card => {
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        // In a real app, this would open a lightbox / detail view
        card.querySelector('.portfolio-card__overlay').style.opacity = '1';
      }
    });
  });
})();
