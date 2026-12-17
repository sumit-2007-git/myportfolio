// ==========================================================
// Sumit Kumar - Tabbed Corporate Portfolio Client Script
// Dynamic Tab Router • Popover Nav • Typewriter • Marquee
// Project Filters • Zero-DB FormSubmit • Live IST Clock
// ==========================================================

// Conditionally load Popover polyfill only when native Popover API is absent
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ----------------------------------------------------------
  // 1. Measurement-Driven Responsive Navigation (Narrow Popover <-> Wide Inline)
  // ----------------------------------------------------------
  const siteHeader = document.getElementById('site-header');
  const headerInner = document.getElementById('header-inner');
  const siteMenu = document.getElementById('site-menu');
  const menuButton = document.getElementById('menu-button');

  let lastCollapsedHeaderWidth = 0;

  function syncNavigationLayout() {
    if (!siteHeader || !headerInner || !siteMenu || !menuButton) return;

    const wasWide = siteHeader.classList.contains('is-wide');
    const currentWidth = headerInner.clientWidth;

    if (!wasWide && lastCollapsedHeaderWidth > 0 && currentWidth <= lastCollapsedHeaderWidth) {
      return;
    }

    let wasOpen = false;
    try {
      wasOpen = siteMenu.matches(':popover-open');
    } catch {
      wasOpen = siteMenu.classList.contains(':popover-open');
    }

    siteHeader.classList.add('is-measuring');
    siteHeader.classList.add('is-wide');
    siteMenu.removeAttribute('popover');

    const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

    if (fitsInline) {
      lastCollapsedHeaderWidth = 0;
      menuButton.setAttribute('aria-expanded', 'false');
    } else {
      siteHeader.classList.remove('is-wide');
      siteMenu.setAttribute('popover', 'auto');
      lastCollapsedHeaderWidth = currentWidth;
      if (wasOpen && typeof siteMenu.showPopover === 'function') {
        try {
          siteMenu.showPopover();
        } catch {
          // Ignore if already open or polyfill initializing
        }
      }
    }

    requestAnimationFrame(() => {
      siteHeader.classList.remove('is-measuring');
    });
  }

  if (siteMenu && menuButton) {
    siteMenu.addEventListener('toggle', (event) => {
      menuButton.setAttribute('aria-expanded', String(event.newState === 'open'));
    });
  }

  if (headerInner && siteMenu && typeof ResizeObserver !== 'undefined') {
    const navObserver = new ResizeObserver(() => {
      syncNavigationLayout();
    });
    navObserver.observe(headerInner);
    navObserver.observe(siteMenu);
    syncNavigationLayout();
  } else {
    syncNavigationLayout();
  }

  // ----------------------------------------------------------
  // 2. Dynamic Tab / Page Switcher
  // ----------------------------------------------------------
  const allPanels = document.querySelectorAll('.tab-panel');
  const navLinks = document.querySelectorAll('.site-menu .nav-link');
  const allTabTriggers = document.querySelectorAll('[data-tab]');

  function switchTab(targetTabId, pushHistory = true) {
    if (!targetTabId) return;
    const targetPanel = document.getElementById(`tab-${targetTabId}`);
    if (!targetPanel) return;

    allPanels.forEach((panel) => {
      panel.classList.remove('active');
    });
    targetPanel.classList.add('active');

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-tab') === targetTabId;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (siteHeader && siteMenu && !siteHeader.classList.contains('is-wide') && typeof siteMenu.hidePopover === 'function') {
      try {
        siteMenu.hidePopover();
      } catch {
        // Ignore if already closed
      }
    }

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });

    if (pushHistory && window.location.hash !== `#${targetTabId}`) {
      if (history.pushState) {
        history.pushState(null, '', `#${targetTabId}`);
      } else {
        location.hash = `#${targetTabId}`;
      }
    }
  }

  allTabTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      const tabName = trigger.getAttribute('data-tab');
      if (tabName) {
        e.preventDefault();
        switchTab(tabName, true);
      }
    });
  });

  const initialHash = window.location.hash.replace(/^#(tab-)?/, '');
  if (initialHash && document.getElementById(`tab-${initialHash}`)) {
    switchTab(initialHash, false);
  }

  window.addEventListener('popstate', () => {
    const hash = window.location.hash.replace(/^#(tab-)?/, '') || 'home';
    if (document.getElementById(`tab-${hash}`)) {
      switchTab(hash, false);
    }
  });

  // ----------------------------------------------------------
  // 3. Accessible Marquee Pause / Play Control
  // ----------------------------------------------------------
  const marqueeToggle = document.getElementById('marquee-toggle');
  const marqueeViewport = document.getElementById('marquee-viewport');

  if (marqueeToggle && marqueeViewport) {
    marqueeToggle.addEventListener('click', () => {
      const paused = marqueeViewport.classList.toggle('is-paused');
      marqueeToggle.textContent = paused ? 'Play' : 'Pause';
    });
  }

  // ----------------------------------------------------------
  // 4. Role Typewriter Animation (B.Tech CE & Full-Stack Developer cycling)
  // ----------------------------------------------------------
  const typewriterElement = document.getElementById('typewriter');
  const roles = [
    'Software Engineer & Data Science',
    'B.Tech Computer Engineering (CE)',
    'AICTE & IBM SkillsBuild Intern',
    'Full-Stack Web Developer',
    'Data Science & Analytics',
    'LeetCode Problem Solver'
  ];

  if (typewriterElement) {
    if (prefersReducedMotion) {
      let idx = 0;
      window.setInterval(() => {
        idx = (idx + 1) % roles.length;
        typewriterElement.textContent = roles[idx];
      }, 3500);
    } else {
      let roleIndex = 0;
      let charIndex = 0;
      let isDeleting = false;
      let typingSpeed = 90;

      function typeEffect() {
        const currentRole = roles[roleIndex];
        if (isDeleting) {
          charIndex = Math.max(0, charIndex - 1);
          typewriterElement.textContent = currentRole.substring(0, charIndex);
          typingSpeed = 45;
        } else {
          charIndex = Math.min(currentRole.length, charIndex + 1);
          typewriterElement.textContent = currentRole.substring(0, charIndex);
          typingSpeed = 85;
        }

        if (!isDeleting && charIndex === currentRole.length) {
          isDeleting = true;
          typingSpeed = 1600;
        } else if (isDeleting && charIndex === 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          typingSpeed = 350;
        }

        window.setTimeout(typeEffect, typingSpeed);
      }

      typeEffect();
    }
  }

  // ----------------------------------------------------------
  // 5. Project Category Filtering
  // ----------------------------------------------------------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filterValue = btn.getAttribute('data-filter');
      projectCards.forEach((card) => {
        const categories = card.getAttribute('data-category') || '';
        card.hidden = !(filterValue === 'all' || categories.includes(filterValue));
      });
    });
  });

  // ----------------------------------------------------------
  // 6. Back to Top Button
  // ----------------------------------------------------------
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    window.addEventListener(
      'scroll',
      () => {
        backToTopBtn.classList.toggle('visible', window.scrollY > 360);
      },
      { passive: true }
    );

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  // ----------------------------------------------------------
  // 7. One-Click Copy Email (Contact + Footer)
  // ----------------------------------------------------------
  async function copyEmailToClipboard(emailText, labelEl, defaultLabel) {
    try {
      await navigator.clipboard.writeText(emailText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = emailText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    if (labelEl) {
      labelEl.textContent = 'Copied!';
      window.setTimeout(() => {
        labelEl.textContent = defaultLabel;
      }, 2200);
    }
  }

  const copyBtn = document.getElementById('copy-email-btn');
  const emailValue = document.getElementById('email-value');
  const copyStatus = document.getElementById('copy-status');

  if (copyBtn && emailValue && copyStatus) {
    copyBtn.addEventListener('click', () => {
      copyEmailToClipboard(emailValue.textContent.trim(), copyStatus, 'Copy Email');
    });
  }

  const footerCopyBtn = document.getElementById('footer-copy-btn');
  const footerCopyText = document.getElementById('footer-copy-text');

  if (footerCopyBtn && footerCopyText) {
    footerCopyBtn.addEventListener('click', () => {
      copyEmailToClipboard('sumitkeshri.1237373@gmail.com', footerCopyText, 'Copy Email');
    });
  }

  // ----------------------------------------------------------
  // 8. Direct Contact Form (FormSubmit Zero-DB Dispatch)
  // ----------------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('submit-btn');
  const resetFormBtn = document.getElementById('reset-form-btn');
  const btnText = document.getElementById('btn-text');
  const btnSpinner = document.getElementById('btn-spinner');

  if (resetFormBtn && contactForm && formStatus) {
    resetFormBtn.addEventListener('click', () => {
      contactForm.reset();
      formStatus.hidden = true;
      formStatus.className = 'form-status-box';
    });
  }

  if (contactForm && formStatus && submitBtn && btnText && btnSpinner) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      btnText.hidden = true;
      btnSpinner.hidden = false;
      submitBtn.disabled = true;
      formStatus.hidden = true;
      formStatus.className = 'form-status-box';

      const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        _subject: document.getElementById('subject').value.trim() || 'New Portfolio Contact',
        message: document.getElementById('message').value.trim(),
        _captcha: 'false',
        _template: 'table'
      };

      try {
        const response = await fetch('https://formsubmit.co/ajax/sumitkeshri.1237373@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (data.success === 'true' || data.success === true) {
          formStatus.className = 'form-status-box success';
          formStatus.innerHTML = `
            <div class="status-title"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Message Sent Successfully!</div>
            <p>Thank you, <strong>${escapeHtml(formData.name)}</strong>. Your message has been sent to <code>sumitkeshri.1237373@gmail.com</code>.</p>
            <div class="status-action">
              <button type="button" class="btn btn-sm btn-outline-dark" id="send-another-btn">Send Another Message</button>
            </div>
          `;
          formStatus.hidden = false;
          contactForm.reset();

          const sendAnotherBtn = document.getElementById('send-another-btn');
          if (sendAnotherBtn) {
            sendAnotherBtn.addEventListener('click', () => {
              formStatus.hidden = true;
              document.getElementById('name').focus();
            });
          }
        } else if (data.message && data.message.toLowerCase().includes('activation')) {
          formStatus.className = 'form-status-box warning';
          formStatus.innerHTML = `
            <div class="status-title"><i class="fa-solid fa-envelope-open-text" aria-hidden="true"></i> 1-Time Email Activation Required</div>
            <p>FormSubmit sent an activation link to <strong>sumitkeshri.1237373@gmail.com</strong>. Open Gmail and click <em>Activate Form</em> once.</p>
            <div class="status-action">
              <a href="https://mail.google.com" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary">Open Gmail</a>
              <button type="button" class="btn btn-sm btn-outline-dark" id="send-another-btn">Reset Form</button>
            </div>
          `;
          formStatus.hidden = false;

          const sendAnotherBtn = document.getElementById('send-another-btn');
          if (sendAnotherBtn) {
            sendAnotherBtn.addEventListener('click', () => {
              formStatus.hidden = true;
              contactForm.reset();
            });
          }
        } else {
          throw new Error(data.message || 'Submission failed');
        }
      } catch {
        formStatus.className = 'form-status-box error';
        formStatus.innerHTML = `
          <div class="status-title"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Direct Dispatch Notice</div>
          <p>Network submission encountered an issue. You can send directly using your mail client below.</p>
          <div class="status-action">
            <a href="mailto:sumitkeshri.1237373@gmail.com?subject=${encodeURIComponent(formData._subject)}&body=${encodeURIComponent(`Hi Sumit,\n\n${formData.message}\n\nFrom: ${formData.name} (${formData.email})`)}" class="btn btn-sm btn-primary">Open Mail App</a>
            <button type="button" class="btn btn-sm btn-outline-dark" id="send-another-btn">Reset Form</button>
          </div>
        `;
        formStatus.hidden = false;

        const sendAnotherBtn = document.getElementById('send-another-btn');
        if (sendAnotherBtn) {
          sendAnotherBtn.addEventListener('click', () => {
            formStatus.hidden = true;
            contactForm.reset();
          });
        }
      } finally {
        btnText.hidden = false;
        btnSpinner.hidden = true;
        submitBtn.disabled = false;
      }
    });
  }

  // ----------------------------------------------------------
  // 9. Current Year & Live Rajkot IST Clock
  // ----------------------------------------------------------
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  function updateLiveTime() {
    const liveTimeEl = document.getElementById('live-time');
    if (!liveTimeEl) return;
    try {
      const now = new Date();
      liveTimeEl.textContent = now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
    } catch {
      liveTimeEl.textContent = new Date().toLocaleTimeString();
    }
  }
  updateLiveTime();
  window.setInterval(updateLiveTime, 1000);
});
