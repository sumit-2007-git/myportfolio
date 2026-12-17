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
  // 4. Role Typewriter Animation (Cycles Open Source, B.Tech CE, Full-Stack & Data Science)
  // ----------------------------------------------------------
  const typewriterElement = document.getElementById('typewriter');
  const roles = [
    'Open Source Contributor',
    'B.Tech Computer Engineering (CE)',
    'Full-Stack Web Developer',
    'Software Engineer & Data Science',
    '2x Hackathon Winner (TCS & byteXL)',
    'Data Science & ML Enthusiast'
  ];

  if (typewriterElement) {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = true;
    let typingSpeed = 1400;

    function typeEffect() {
      const currentRole = roles[roleIndex];
      if (isDeleting) {
        charIndex = Math.max(0, charIndex - 1);
        typewriterElement.textContent = currentRole.substring(0, charIndex);
        typingSpeed = 42;
      } else {
        charIndex = Math.min(currentRole.length, charIndex + 1);
        typewriterElement.textContent = currentRole.substring(0, charIndex);
        typingSpeed = 78;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        typingSpeed = 1550;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typingSpeed = 320;
      }

      window.setTimeout(typeEffect, typingSpeed);
    }

    window.setTimeout(typeEffect, 1200);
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

  // ----------------------------------------------------------
  // 10. Live GitHub Stats Hydration
  // ----------------------------------------------------------
  async function syncLiveGitHubStats() {
    try {
      const resp = await fetch('https://api.github.com/users/sumit-2007-git');
      if (!resp.ok) return;
      const profile = await resp.json();
      if (typeof profile.public_repos === 'number' && profile.public_repos > 0) {
        const repoLabel = `${profile.public_repos}+`;
        ['stat-repos', 'hero-repo-count', 'hero-repo-count-inline'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.textContent = repoLabel;
        });
      }
    } catch {
      // Retain baseline verified counts gracefully when offline or rate-limited
    }
  }
  syncLiveGitHubStats();

  // ----------------------------------------------------------
  // 11. In-Website Native <dialog> Certificate & Proof Viewer
  // ----------------------------------------------------------
  const proofModal = document.getElementById('proof-modal');
  const proofImg = document.getElementById('proof-modal-img');
  const proofIssuer = document.getElementById('proof-modal-issuer');
  const proofTitle = document.getElementById('proof-modal-title');
  const proofCaption = document.getElementById('proof-modal-caption');
  const proofVerify = document.getElementById('proof-modal-verify');
  const proofTabs = document.getElementById('proof-modal-tabs');
  const proofCloseBtn = document.getElementById('proof-modal-close');
  const proofDoneBtn = document.getElementById('proof-modal-done');

  const PROOF_REGISTRY = {
    'codec-cert': {
      tabLabel: 'Certificate',
      group: ['codec-cert', 'codec-lor'],
      issuer: 'Codec Technologies India • ICAC & ISO 9001:2015',
      title: 'Certificate of Completion — Data Analytics Training Program',
      src: 'assets/certificates/codec-certificate.png',
      alt: 'Codec Technologies Data Analytics Certificate of Completion awarded to Sumit Kumar',
      caption: 'Issued 11/7/2026 to Sumit Kumar after completing the 1-month hybrid Data Analytics Internship & Training Program.',
      verify: 'NCS ID: E19E86-0116588288923 • Signed by Dr. Anurag Shrivastava'
    },
    'codec-lor': {
      tabLabel: 'Letter of Recommendation',
      group: ['codec-cert', 'codec-lor'],
      issuer: 'Codec Technologies India • Program Manager',
      title: 'Letter of Recommendation (LOR)',
      src: 'assets/certificates/codec-lor.jpg',
      alt: 'Codec Technologies Letter of Recommendation for Sumit Kumar signed by Dr. Anurag Shrivastava',
      caption: 'Official Letter of Recommendation highlighting exemplary work ethic, problem-solving abilities, and technical ownership.',
      verify: 'NCS ID: E19E86-0116588288923 • Powai, Mumbai'
    },
    'ibm-cert': {
      tabLabel: 'Training Certificate',
      group: [],
      issuer: 'IBM SkillsBuild • AICTE • BharatCares',
      title: '6-Week Machine Learning & Applied AI Internship Certificate',
      src: 'assets/certificates/ibm-certificate.jpg',
      alt: 'IBM SkillsBuild, AICTE & BharatCares 6-Week ML & Applied AI Certificate awarded to Sumit Kumar',
      caption: 'Awarded for completing the 6-week IBM SkillsBuild Machine Learning & Applied AI Internship Program 2026 (24 Aug – 30 Sep 2026).',
      verify: 'Certificate ID: BHIBMML00047 • AICTE & BharatCares'
    },
    'inamigos-cert': {
      tabLabel: 'Internship Certificate',
      group: ['inamigos-cert', 'inamigos-appreciation', 'inamigos-lor'],
      issuer: 'InAmigos Foundation (IAF) • CSR-1 Registered NGO',
      title: 'Certificate of Internship — Data Analysis',
      src: 'assets/certificates/inamigos-certificate.jpg',
      alt: 'InAmigos Foundation Data Analysis Internship Certificate awarded to Sumit Kumar',
      caption: 'Recognizes successful completion of the Data Analysis Internship from 25 Sep 2026 to 8 Oct 2026.',
      verify: 'Issued 13/10/2026 • Regd: U85300CT2020NPL010641'
    },
    'inamigos-appreciation': {
      tabLabel: 'Appreciation',
      group: ['inamigos-cert', 'inamigos-appreciation', 'inamigos-lor'],
      issuer: 'InAmigos Foundation (IAF)',
      title: 'Certificate of Appreciation',
      src: 'assets/certificates/inamigos-appreciation.jpg',
      alt: 'InAmigos Foundation Certificate of Appreciation for Sumit Kumar',
      caption: 'Certificate of Appreciation signed by HR Operations Lead Mr. Vignesh N for consistent dedication across social impact research deliverables.',
      verify: 'Issued 13/10/2026 • 80G & CSR-1 Registered'
    },
    'inamigos-lor': {
      tabLabel: 'CEO LOR',
      group: ['inamigos-cert', 'inamigos-appreciation', 'inamigos-lor'],
      issuer: 'InAmigos Foundation • Founder & CEO',
      title: 'Letter of Recommendation (CEO Signed)',
      src: 'assets/certificates/inamigos-lor.jpg',
      alt: 'InAmigos Foundation Letter of Recommendation signed by Founder & CEO Mr. Govind Shukla',
      caption: 'Direct recommendation from Founder & CEO Mr. Govind Shukla praising target completion, research precision, and professionalism.',
      verify: 'Signed 13/10/2026 by Mr. Govind Shukla (Founder & CEO)'
    },
    'beeskilled-offer': {
      tabLabel: 'Offer Letter',
      group: [],
      issuer: 'BeeSkilled • AICTE & MSME Registered',
      title: 'Internship Offer Letter — Data Science with Python',
      src: 'assets/certificates/beeskilled-offer.jpg',
      alt: 'BeeSkilled AICTE & MSME Registered Data Science with Python Internship Offer Letter for Sumit Kumar',
      caption: 'Official AICTE & MSME registered internship letter (26/09/2026 – 07/11/2026) in Data Science with Python, Scikit-Learn & EDA.',
      verify: 'Issued 26/09/2026 • Signed by Harpinder Singh'
    },
    'tcs-cert': {
      tabLabel: 'TCS Certificate',
      group: ['tcs-cert', 'tcs-stage'],
      issuer: 'Tata Consultancy Services (TCS) • Academic Alliances Group',
      title: 'TCS Tech Day 2026 — Certificate of Appreciation',
      src: 'assets/hackathons/tcs-certificate.png',
      alt: 'Tata Consultancy Services Certificate of Appreciation awarded to Sumit Kumar for TCS Tech Day 2026',
      caption: 'Recognized for outstanding performance, innovation, creativity, and winning 1st Place at TCS Technology Day 2026 Hackathon (SmartLab AI).',
      verify: 'Signed by Dr. KM Suceendran • Head, Academic Alliances Group, TCS'
    },
    'tcs-stage': {
      tabLabel: 'Stage Award Photo',
      group: ['tcs-cert', 'tcs-stage'],
      issuer: 'TCS Tech Day 2026 • Marwadi University',
      title: '1st Place Stage Presentation & Jury Recognition',
      src: 'assets/hackathons/tcs-stage-photo.png',
      alt: 'Sumit Kumar receiving TCS Tech Day 2026 1st Place recognition on stage',
      caption: 'Live award ceremony after pitching Use Case 42: Smart Lab Slot Booking System (Ollama LLM, Tesseract OCR & OpenCV telemetry).',
      verify: '1st Place Hackathon Winner • Marwadi University x TCS'
    },
    'bytexl-cert': {
      tabLabel: 'Runner-Up Certificate',
      group: ['bytexl-cert', 'bytexl-winners'],
      issuer: 'byteXL • HacXLerate 2026 National Hackathon',
      title: 'Certificate of First Runner-Up — Team SOLUTION',
      src: 'assets/hackathons/bytexl-certificate.png',
      alt: 'byteXL HacXLerate 2026 Certificate of First Runner-Up awarded to Sumit Kumar',
      caption: 'Awarded to Sumit Kumar (Team SOLUTION) for securing 1st Runner-Up (2nd Place among 880+ teams) with AI Content Creator Marketplace at T-Hub, Hyderabad.',
      verify: 'Issued 25/10/2026 • Signed by Karun Tadepalli (CEO, byteXL)'
    },
    'bytexl-winners': {
      tabLabel: '₹50,000 Winners Proof',
      group: ['bytexl-cert', 'bytexl-winners'],
      issuer: 'byteXL Official Winners Release',
      title: '1st Runner-Up Official Winners Showcase (₹50,000 Prize)',
      src: 'assets/hackathons/bytexl-winners-card.jpg',
      alt: 'byteXL official 1st Runner-Up winners slide showing Team SOLUTION with ₹50,000 prize cheque',
      caption: 'Official byteXL HacXLerate 2026 Grand Finale announcement featuring Team SOLUTION from Marwadi University receiving the ₹50,000 prize cheque.',
      verify: 'Problem Statement by Kampus.VC • Prize: ₹50,000'
    }
  };

  let lastFocusedTrigger = null;

  function renderProofDocument(proofId) {
    const item = PROOF_REGISTRY[proofId];
    if (!item || !proofModal || !proofImg) return;

    proofIssuer.textContent = item.issuer;
    proofTitle.textContent = item.title;
    proofImg.src = item.src;
    proofImg.alt = item.alt;
    proofCaption.textContent = item.caption;
    if (proofVerify) {
      proofVerify.innerHTML = `<i class="fa-solid fa-circle-check" aria-hidden="true"></i><span>${escapeHtml(item.verify)}</span>`;
    }

    if (proofTabs) {
      if (Array.isArray(item.group) && item.group.length > 1) {
        proofTabs.innerHTML = '';
        item.group.forEach((sibId) => {
          const sib = PROOF_REGISTRY[sibId];
          if (!sib) return;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `proof-switch-btn${sibId === proofId ? ' active' : ''}`;
          btn.textContent = sib.tabLabel;
          btn.addEventListener('click', () => renderProofDocument(sibId));
          proofTabs.appendChild(btn);
        });
        proofTabs.hidden = false;
      } else {
        proofTabs.hidden = true;
        proofTabs.innerHTML = '';
      }
    }
  }

  function openProofModal(proofId, triggerEl) {
    if (!proofModal || !PROOF_REGISTRY[proofId]) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderProofDocument(proofId);
    if (typeof proofModal.showModal === 'function') {
      proofModal.showModal();
    } else {
      proofModal.setAttribute('open', '');
    }
    if (proofCloseBtn) proofCloseBtn.focus();
  }

  function closeProofModal() {
    if (!proofModal) return;
    if (typeof proofModal.close === 'function' && proofModal.open) {
      proofModal.close();
    } else {
      proofModal.removeAttribute('open');
    }
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  document.querySelectorAll('.proof-trigger[data-proof]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openProofModal(trigger.getAttribute('data-proof'), trigger);
    });
  });

  if (proofCloseBtn) {
    proofCloseBtn.addEventListener('click', closeProofModal);
  }
  if (proofDoneBtn) {
    proofDoneBtn.addEventListener('click', closeProofModal);
  }
  if (proofModal) {
    proofModal.addEventListener('click', (event) => {
      if (event.target === proofModal) {
        closeProofModal();
      }
    });
    proofModal.addEventListener('cancel', () => {
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
      }
    });
  }
});
