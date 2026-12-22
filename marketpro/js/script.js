(function () {
  'use strict';

  function showToast(message) {
    let toast = document.getElementById('global-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'global-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add('is-visible');

    window.clearTimeout(toast._hideTimer);
    toast._hideTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3600);
  }

  function initNavigation() {
    const header = document.querySelector('.site-header');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const backToTop = document.querySelector('.back-to-top');

    function handleScroll() {
      const scrolled = window.scrollY > 24;
      if (header) {
        header.classList.toggle('is-scrolled', scrolled);
      }
      if (backToTop) {
        backToTop.classList.toggle('is-visible', window.scrollY > 420);
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (navToggle && navMenu) {
      function setMenuState(isOpen) {
        navMenu.classList.toggle('is-open', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
        navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      }

      navToggle.addEventListener('click', () => {
        const isOpen = !navMenu.classList.contains('is-open');
        setMenuState(isOpen);
      });

      navMenu.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => setMenuState(false));
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
          setMenuState(false);
          navToggle.focus();
        }
      });

      document.addEventListener('click', (event) => {
        if (
          navMenu.classList.contains('is-open') &&
          !navMenu.contains(event.target) &&
          !navToggle.contains(event.target)
        ) {
          setMenuState(false);
        }
      });
    }
  }

  function initSmoothScroll() {
    const header = document.querySelector('.site-header');
    const headerHeight = header ? header.offsetHeight : 80;

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();
        const top = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      });
    });
  }

  function initScrollReveals() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    function animateCounter(el) {
      const target = parseFloat(el.dataset.counter || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const duration = 1600;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic curve
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;

        el.textContent = `${prefix}${current.toFixed(decimals)}${suffix}`;

        if (progress < 1) {
          window.requestAnimationFrame(tick);
        } else {
          el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
        }
      }

      window.requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((counter) => observer.observe(counter));
  }

  function initPortfolio() {
    const filterButtons = document.querySelectorAll('[data-filter]');
    const projectCards = document.querySelectorAll('.portfolio-card[data-category]');

    if (filterButtons.length && projectCards.length) {
      filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const selected = btn.dataset.filter;

          filterButtons.forEach((b) => {
            b.classList.remove('is-active');
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('is-active');
          btn.setAttribute('aria-pressed', 'true');

          projectCards.forEach((card) => {
            const categories = (card.dataset.category || '').split(/\s+/);
            const matches = selected === 'all' || categories.includes(selected);
            card.classList.toggle('is-hidden', !matches);
          });
        });
      });
    }

    // Case study modal
    const modal = document.getElementById('case-study-modal');
    if (!modal) return;

    const modalTitle = document.getElementById('modal-project-title');
    const modalCategory = document.getElementById('modal-project-category');
    const modalMetric = document.getElementById('modal-project-metric');
    const modalImage = document.getElementById('modal-project-image');
    const modalSummary = document.getElementById('modal-project-summary');
    const modalClient = document.getElementById('modal-project-client');
    const modalDeliverables = document.getElementById('modal-project-deliverables');
    const closeBtn = modal.querySelector('.modal-close');

    function openModal(trigger) {
      if (modalTitle) modalTitle.textContent = trigger.dataset.title || '';
      if (modalCategory) modalCategory.textContent = trigger.dataset.categoryLabel || '';
      if (modalMetric) modalMetric.textContent = trigger.dataset.metric || '';
      if (modalSummary) modalSummary.textContent = trigger.dataset.summary || '';
      if (modalClient) modalClient.textContent = trigger.dataset.client || '';
      if (modalDeliverables) modalDeliverables.textContent = trigger.dataset.deliverables || '';
      if (modalImage) {
        modalImage.src = trigger.dataset.image || '';
        modalImage.alt = trigger.dataset.title || 'Project showcase';
      }
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-case-study]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn));
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  function initPricing() {
    const billingSwitch = document.getElementById('billing-switch');
    const priceValues = document.querySelectorAll('[data-monthly-price]');
    const billingLabels = document.querySelectorAll('[data-billing-label]');

    if (billingSwitch && priceValues.length) {
      billingSwitch.addEventListener('click', () => {
        const isAnnual = billingSwitch.getAttribute('aria-pressed') !== 'true';
        billingSwitch.setAttribute('aria-pressed', String(isAnnual));

        priceValues.forEach((el) => {
          const price = isAnnual ? el.dataset.annualPrice : el.dataset.monthlyPrice;
          el.textContent = `$${Number(price).toLocaleString()}`;
        });

        billingLabels.forEach((el) => {
          el.textContent = isAnnual ? '/mo (billed annually)' : '/month';
        });

        document.querySelectorAll('[data-plan-link]').forEach((link) => {
          const planName = link.dataset.planLink;
          const cycle = isAnnual ? 'annual' : 'monthly';
          link.href = `contact.html?plan=${encodeURIComponent(planName)}&billing=${cycle}`;
        });
      });
    }
  }

  function initFaqAccordion() {
    const items = document.querySelectorAll('.faq-item');
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector('.faq-trigger');
      const panel = item.querySelector('.faq-panel');
      if (!trigger || !panel) return;

      // Sync initial open item height
      if (item.classList.contains('is-open')) {
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }

      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        // Collapse sibling accordions for a clean single-open behavior
        items.forEach((other) => {
          if (other !== item && other.classList.contains('is-open')) {
            other.classList.remove('is-open');
            const otherBtn = other.querySelector('.faq-trigger');
            const otherPanel = other.querySelector('.faq-panel');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            if (otherPanel) otherPanel.style.maxHeight = '0px';
          }
        });

        item.classList.toggle('is-open', !isOpen);
        trigger.setAttribute('aria-expanded', String(!isOpen));
        panel.style.maxHeight = !isOpen ? `${panel.scrollHeight}px` : '0px';
      });
    });
  }

  function initNewsletterForms() {
    const forms = document.querySelectorAll('.newsletter-form');
    if (!forms.length) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    forms.forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const msgEl = form.parentElement.querySelector('.newsletter-msg');
        if (!input || !msgEl) return;

        const email = input.value.trim();
        msgEl.className = 'newsletter-msg';

        if (!emailRegex.test(email)) {
          msgEl.textContent = 'Please enter a valid work or personal email address.';
          msgEl.classList.add('is-error');
          input.focus();
          return;
        }

        msgEl.textContent = 'Subscribed! Check your inbox for our weekly growth playbook.';
        msgEl.classList.add('is-success');
        form.reset();
        showToast('Thanks for subscribing to the MARKETPRO Growth Digest.');
      });
    });
  }

  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    // Prefill plan/service if navigated from Pricing or Services pages
    const params = new URLSearchParams(window.location.search);
    const planParam = params.get('plan');
    const serviceParam = params.get('service');

    const planSelect = document.getElementById('contact-plan');
    const serviceSelect = document.getElementById('contact-service');

    if (planParam && planSelect) {
      Array.from(planSelect.options).forEach((opt) => {
        if (opt.value.toLowerCase() === planParam.toLowerCase()) {
          planSelect.value = opt.value;
        }
      });
    }

    if (serviceParam && serviceSelect) {
      Array.from(serviceSelect.options).forEach((opt) => {
        if (opt.value.toLowerCase() === serviceParam.toLowerCase()) {
          serviceSelect.value = opt.value;
        }
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneRegex = /^[+\d\s().-]{7,20}$/;

    function setGroupError(field, hasError, customMessage) {
      const group = field.closest('.form-group');
      if (!group) return;
      group.classList.toggle('has-error', hasError);
      field.classList.toggle('is-invalid', hasError);
      if (customMessage) {
        const err = group.querySelector('.field-error');
        if (err) err.textContent = customMessage;
      }
    }

    function validateField(field) {
      const value = field.value.trim();
      const id = field.id;

      if (id === 'contact-name') {
        const invalid = value.length < 2;
        setGroupError(field, invalid, 'Please enter your full name (at least 2 characters).');
        return !invalid;
      }

      if (id === 'contact-email') {
        const invalid = !emailRegex.test(value);
        setGroupError(field, invalid, 'Please enter a valid email address.');
        return !invalid;
      }

      if (id === 'contact-phone') {
        const invalid = value.length > 0 && !phoneRegex.test(value);
        setGroupError(field, invalid, 'Please enter a valid phone number or leave blank.');
        return !invalid;
      }

      if (id === 'contact-service') {
        const invalid = value === '';
        setGroupError(field, invalid, 'Please select a service you are interested in.');
        return !invalid;
      }

      if (id === 'contact-message') {
        const invalid = value.length < 15;
        setGroupError(field, invalid, 'Please share at least 15 characters about your project goals.');
        return !invalid;
      }

      if (id === 'contact-consent') {
        const invalid = !field.checked;
        setGroupError(field, invalid, 'Please agree to our privacy policy to submit.');
        return !invalid;
      }

      return true;
    }

    const fields = form.querySelectorAll('input, select, textarea');
    fields.forEach((field) => {
      const eventName = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(eventName, () => validateField(field));
    });

    const statusBanner = document.getElementById('contact-form-status');

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let allValid = true;

      fields.forEach((field) => {
        if (!validateField(field)) {
          allValid = false;
        }
      });

      if (!allValid) {
        if (statusBanner) {
          statusBanner.className = 'form-status is-error';
          statusBanner.textContent = 'Please fix the highlighted fields before submitting.';
        }
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nameVal = document.getElementById('contact-name').value.trim();
      if (statusBanner) {
        statusBanner.className = 'form-status is-success';
        statusBanner.textContent = `Thank you, ${nameVal}! Your inquiry has been received. A MARKETPRO strategist will respond within 1 business day.`;
      }
      form.reset();
      showToast('Inquiry sent! Our team will reach out shortly.');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSmoothScroll();
    initScrollReveals();
    initCounters();
    initPortfolio();
    initPricing();
    initFaqAccordion();
    initNewsletterForms();
    initContactForm();
  });
})();
