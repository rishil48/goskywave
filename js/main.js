/**
 * GoSkywave - Main JavaScript
 * Handles navigation, scroll behavior, and contact form.
 */
(function () {
  'use strict';

  // -----------------------------
  // Header scroll state
  // -----------------------------
  const header = document.getElementById('site-header');
  const backToTop = document.getElementById('back-to-top');

  function handleScroll() {
    const scrolled = window.scrollY > 10;
    if (header) {
      header.classList.toggle('scrolled', scrolled);
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', window.scrollY > 500);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // -----------------------------
  // Mobile navigation
  // -----------------------------
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');

  function closeNav() {
    if (!navToggle || !mainNav) return;
    navToggle.classList.remove('active');
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }

  function openNav() {
    if (!navToggle || !mainNav) return;
    navToggle.classList.add('active');
    mainNav.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      const isOpen = mainNav.classList.contains('open');
      if (isOpen) {
        closeNav();
      } else {
        openNav();
      }
    });

    // Close menu when a nav link is clicked
    mainNav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav();
      });
    });

    // Close menu on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mainNav.classList.contains('open')) {
        closeNav();
        navToggle.focus();
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
      if (!mainNav.classList.contains('open')) return;
      const withinHeader = header && header.contains(e.target);
      if (!withinHeader) {
        closeNav();
      }
    });

    // Reset nav state when resizing to desktop
    let resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 860) {
          closeNav();
        }
      }, 100);
    });
  }

  // -----------------------------
  // Smooth scroll with header offset
  // -----------------------------
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 90;
  }

  function smoothScrollTo(target) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: 'smooth'
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        smoothScrollTo(target);
        // Update hash without jump
        history.pushState(null, '', href);
      }
    });
  });

  // -----------------------------
  // Active nav link on scroll
  // -----------------------------
  const sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  const navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav .nav-link[href^="#"]'));

  function updateActiveLink() {
    const offset = getHeaderOffset() + 80;
    let currentId = '';

    sections.forEach(function (section) {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      const isActive = href === '#' + currentId;
      link.classList.toggle('active', isActive);
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  // -----------------------------
  // Back to top
  // -----------------------------
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // -----------------------------
  // Contact form (direct send + browser-saved details)
  // -----------------------------
  const contactForm = document.getElementById('contact-form');
  const formNote = document.getElementById('form-note');

  function showNote(message, type) {
    if (!formNote) return;
    formNote.textContent = message;
    formNote.className = 'form-note show ' + (type || '');
  }

  function clearNote() {
    if (!formNote) return;
    formNote.textContent = '';
    formNote.className = 'form-note';
  }

  function setFieldError(field, hasError) {
    if (!field) return;
    field.classList.toggle('has-error', !!hasError);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (contactForm) {
    const nameInput = contactForm.querySelector('#name');
    const emailInput = contactForm.querySelector('#email');
    const phoneInput = contactForm.querySelector('#phone');
    const subjectInput = contactForm.querySelector('#subject');
    const messageInput = contactForm.querySelector('#message');

    const STORAGE_KEY = 'goskywave_contact_form_v1';

    function saveFormData() {
      try {
        const data = {
          name: nameInput ? nameInput.value : '',
          email: emailInput ? emailInput.value : '',
          phone: phoneInput ? phoneInput.value : '',
          subject: subjectInput ? subjectInput.value : '',
          message: messageInput ? messageInput.value : ''
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (err) {
        // localStorage may be disabled; the form still works without it
      }
    }

    // Save on refresh/close too, so typed details are never lost
    window.addEventListener('beforeunload', saveFormData);

    function restoreFormData() {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (!saved) return;
        const data = JSON.parse(saved);
        if (nameInput && data.name) nameInput.value = data.name;
        if (emailInput && data.email) emailInput.value = data.email;
        if (phoneInput && data.phone) phoneInput.value = data.phone;
        if (subjectInput && data.subject) subjectInput.value = data.subject;
        if (messageInput && data.message) messageInput.value = data.message;
      } catch (err) {
        // Ignore invalid or unavailable saved data
      }
    }

    function clearSavedFormData() {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        // Ignore storage errors
      }
    }

    restoreFormData();

    // Clear errors, save progress, and reset status on every change
    [nameInput, emailInput, phoneInput, subjectInput, messageInput].forEach(function (field) {
      if (!field) return;
      field.addEventListener('input', function () {
        setFieldError(field, false);
        clearNote();
        saveFormData();
      });
      field.addEventListener('change', function () {
        setFieldError(field, false);
        saveFormData();
      });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearNote();

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const subject = subjectInput ? subjectInput.value.trim() : 'General Inquiry';
      const message = messageInput ? messageInput.value.trim() : '';

      let firstInvalid = null;

      if (!name) {
        setFieldError(nameInput, true);
        firstInvalid = firstInvalid || nameInput;
      }
      if (!email) {
        setFieldError(emailInput, true);
        firstInvalid = firstInvalid || emailInput;
      } else if (!isValidEmail(email)) {
        setFieldError(emailInput, true);
        firstInvalid = firstInvalid || emailInput;
        showNote('Please enter a valid email address.', 'error');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      if (!message) {
        setFieldError(messageInput, true);
        firstInvalid = firstInvalid || messageInput;
      }

      if (firstInvalid) {
        showNote('Please fill in all required fields.', 'error');
        firstInvalid.focus();
        return;
      }

      // Send directly to goskywave@gmail.com - no email app opens
      const submittedAt = new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });

      const subjectField = contactForm.querySelector('#form-subject');
      const replyToField = contactForm.querySelector('#form-replyto');
      const urlField = contactForm.querySelector('#form-url');
      const submittedAtField = contactForm.querySelector('#form-submitted-at');
      const honeyField = contactForm.querySelector('#form-honey');
      const submitButton = contactForm.querySelector('button[type="submit"]');

      if (subjectField) subjectField.value = 'GoSkywave Inquiry | ' + subject + ' | ' + name;
      if (replyToField) replyToField.value = email;
      if (urlField) {
        urlField.value = /^https?:$/.test(window.location.protocol)
          ? window.location.href
          : 'http://localhost:5500/';
      }
      if (submittedAtField) submittedAtField.value = submittedAt;
      if (honeyField) honeyField.value = '';

      if (submitButton) submitButton.disabled = true;
      showNote('Sending your message directly to GoSkywave...', 'success');

      // FormSubmit's official fetch example uses a JSON body.
      const payload = {
        name: name,
        email: email,
        phone: phone,
        subject: subject,
        message: message,
        _subject: subjectField ? subjectField.value : 'GoSkywave Website Inquiry',
        _template: 'table',
        _captcha: 'false',
        _replyto: email,
        _url: urlField ? urlField.value : window.location.href,
        submitted_at: submittedAt,
        source: 'GoSkywave Website',
        _honey: honeyField ? honeyField.value : ''
      };

      fetch('https://formsubmit.co/ajax/goskywave@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error('Server status ' + response.status);
          }
          return response.json().catch(function () { return {}; });
        })
        .then(function (result) {
          // FormSubmit returns success as a STRING ("true" / "false"), not a boolean.
          const sent = result && (result.success === true || result.success === 'true');
          if (!sent) {
            throw new Error((result && result.message) || 'Delivery was rejected.');
          }
          showNote('Message sent successfully. We will contact you soon.', 'success');
          contactForm.reset();
          clearSavedFormData();
        })
        .catch(function (error) {
          if (window.console && console.error) {
            console.error('GoSkywave fetch submission failed, using direct form fallback:', error);
          }

          // Fallback: native form POST into a hidden iframe.
          // This still delivers to the inbox without opening an email app or leaving the page.
          try {
            contactForm.submit();
            showNote('Submitted through the alternate method. Your details are still saved in this browser.', 'success');
          } catch (fallbackError) {
            const detail = error && error.message ? ' (' + error.message + ')' : '';
            showNote('Could not send right now. Your details are saved - please try again' + detail + '.', 'error');
          }
        })
        .finally(function () {
          if (submitButton) submitButton.disabled = false;
        });
    });
  }

  // -----------------------------
  // Footer year
  // -----------------------------
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // -----------------------------
  // Intro loader + reveal on scroll
  // -----------------------------
  const loader = document.getElementById('page-loader');

  function revealPage() {
    document.body.classList.add('page-ready');
  }

  function removeLoader() {
    if (!loader) return;
    loader.classList.add('hide');
    setTimeout(function () {
      if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
    }, 400);
  }

  // Mark elements for reveal animation
  const revealSelectors = [
    '.about-media',
    '.about-content',
    '.service-card',
    '.why-card',
    '.cta-banner',
    '.founder-card',
    '.founder-message',
    '.contact-info-card',
    '.contact-form-wrap',
    '.section-heading'
  ];

  const revealElements = Array.prototype.slice.call(document.querySelectorAll(revealSelectors.join(',')));
  revealElements.forEach(function (el, index) {
    el.classList.add('reveal');
    // small stagger for cards in the same grid
    if (el.classList.contains('service-card') || el.classList.contains('why-card')) {
      if ((index % 4) === 1) el.classList.add('reveal-delay-1');
      if ((index % 4) === 2) el.classList.add('reveal-delay-2');
      if ((index % 4) === 3) el.classList.add('reveal-delay-3');
    }
  });

  function setupRevealObserver() {
    if (!('IntersectionObserver' in window)) {
      revealElements.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(function (el) { observer.observe(el); });
  }

  // Slower, smoother intro: logo stays visible, then page reveals during fade-out
  window.addEventListener('load', function () {
    setupRevealObserver();
    setTimeout(revealPage, 4200);
    setTimeout(removeLoader, 5600);

    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        // Wait until the intro animation has finished
        setTimeout(function () {
          smoothScrollTo(target);
        }, 5700);
      }
    }
  });

  // Fallback in case load event is delayed/missed
  setTimeout(function () {
    if (!document.body.classList.contains('page-ready')) {
      setupRevealObserver();
      revealPage();
      setTimeout(removeLoader, 1400);
    }
  }, 6500);
})();
