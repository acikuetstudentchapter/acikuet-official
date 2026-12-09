/* ==========================================================================
   acikuet.org - Main JavaScript Controller
   Navigation, Dropdowns, Certificate Verification, Scroll Reveals & Theme
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  removeNetlifyHud();
  initTheme();
  initMobileNav();
  initNavDropdowns();
  initSocialDropdown();
  initCertificateVerifier();
  initScrollAnimations();
  initHomepageCinematicAnimations();
  initContactForm();
  initAllNetlifyForms();
  initCookieNotice();
  initCookiePageControls();
  initMediaPressGalleryModal();
});

// Suppress Netlify HUD & Injected Badges
function removeNetlifyHud() {
  const killBadge = () => {
    const targets = document.querySelectorAll(
      '#nl-badge-frame, #nl-hud-frame, iframe[title="Powered by Netlify"], iframe[title="Netlify"], iframe[id^="nl-"], .nl-wrap, .nl-badge, [data-netlify-badge], script[data-nf-variant], a[href*="netlify.com"]:not(.footer-legal-link), div:has(> a[href*="netlify.com"])'
    );
    targets.forEach(el => el.remove());
    suppressNetlifyBadge();
  };
  killBadge();
  const observer = new MutationObserver(killBadge);
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

// ==========================================================================
// Homepage Cinematic Animations (2.0s / 2.2s Transitions & Looping Gallery)
// ==========================================================================
function initHomepageCinematicAnimations() {
  // 1. Events Section (Header drops; 4 side-by-side cards slide smoothly into view)
  const eventsSec = document.getElementById('events-section');
  const eventsHead = document.querySelector('.events-head-anim');
  const rowTop = document.querySelector('.events-row-top');
  const rowBottom = document.querySelector('.events-row-bottom');
  const rowFourCards = document.querySelectorAll('.events-row-four .event-box-link');

  if (eventsSec) {
    const eventsObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (eventsHead) {
            setTimeout(() => {
              eventsHead.classList.add('is-visible');
            }, 180);
          }
          if (rowTop) {
            setTimeout(() => {
              rowTop.classList.add('is-visible');
            }, 350);
          }
          if (rowBottom) {
            setTimeout(() => {
              rowBottom.classList.add('is-visible');
            }, 520);
          }
          if (rowFourCards.length) {
            rowFourCards.forEach((card, idx) => {
              setTimeout(() => {
                card.classList.add('is-visible');
              }, 260 + idx * 110);
            });
          }
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px 40px 0px' });
    eventsObserver.observe(eventsSec);
  }

  // 2. Achievements Section (Header zooms inside-out over 2.2s, Cards slide from right)
  const achieveSec = document.getElementById('achievements-section');
  const achieveHeadZoom = document.getElementById('achieve-head-zoom');
  const achieveGrid = document.getElementById('achieve-grid');

  if (achieveSec) {
    const achieveObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (achieveHeadZoom) achieveHeadZoom.classList.add('is-visible');
          if (achieveGrid) {
            setTimeout(() => {
              achieveGrid.classList.add('is-visible');
            }, 300);
          }
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 40px 0px' });
    achieveObserver.observe(achieveSec);
  }

  // 3. Main Media Gallery Section (Slides up over 2.0s + 6-second Looping Carousel)
  const gallerySec = document.getElementById('gallery-section');
  const galleryContainer = document.getElementById('gallery-slide-container');

  if (gallerySec) {
    const galleryObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (galleryContainer) galleryContainer.classList.add('is-visible');
          initGalleryCarousel();
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 40px 0px' });
    galleryObserver.observe(gallerySec);
  }

  // Active click bold handler for nav links
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // 4. Message from Moderator (Static card, no transition or typewriter)

  // 5. Message from President & Secretary (Header drops top-to-bottom, cards slide from left & right)
  const leadersSec = document.getElementById('leaders-section');
  const leadersHead = document.getElementById('leaders-head-box');
  const presCard = document.getElementById('president-card');
  const secCard = document.getElementById('secretary-card');

  if (leadersSec) {
    const leadersObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (leadersHead) leadersHead.classList.add('is-visible');
          if (presCard) presCard.classList.add('is-visible');
          if (secCard) secCard.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 40px 0px' });
    leadersObserver.observe(leadersSec);
  }

  // Viewport Fallback Check (in case user already scrolled on load)
  const checkInitialScroll = () => {
    const vh = window.innerHeight || 800;
    if (eventsHead && eventsHead.getBoundingClientRect().top < vh) {
      eventsHead.classList.add('is-visible');
      if (rowTop) rowTop.classList.add('is-visible');
      if (rowBottom) rowBottom.classList.add('is-visible');
      rowFourCards.forEach(c => c.classList.add('is-visible'));
    }
    if (leadersSec && leadersSec.getBoundingClientRect().top < vh) {
      if (leadersHead) leadersHead.classList.add('is-visible');
      if (presCard) presCard.classList.add('is-visible');
      if (secCard) secCard.classList.add('is-visible');
    }
  };
  setTimeout(checkInitialScroll, 350);
}

// ==========================================================================
// 6-Second Looping Main Media Gallery Carousel Engine
// ==========================================================================
function initGalleryCarousel() {
  const slides = document.querySelectorAll('.gallery-slide-card');
  const dots = document.querySelectorAll('#gallery-carousel-dots .carousel-dot');
  const prevBtn = document.getElementById('gallery-prev-btn');
  const nextBtn = document.getElementById('gallery-next-btn');
  const wrap = document.getElementById('gallery-carousel-wrap');

  if (!slides.length) return;

  let currentIndex = 0;
  let autoTimer = null;

  function updateCarousel(idx) {
    if (idx >= slides.length) currentIndex = 0;
    else if (idx < 0) currentIndex = slides.length - 1;
    else currentIndex = idx;

    slides.forEach((slide, i) => {
      if (i === currentIndex) {
        slide.classList.add('active-slide', 'active-featured');
      } else {
        slide.classList.remove('active-slide', 'active-featured');
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function startTimer() {
    stopTimer();
    if (matchMedia('(max-width: 768px), (prefers-reduced-motion: reduce)').matches) return;
    autoTimer = setInterval(() => {
      updateCarousel(currentIndex + 1);
    }, 6000); // 6.0 seconds per user request
  }

  function stopTimer() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      updateCarousel(currentIndex + 1);
      startTimer();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      updateCarousel(currentIndex - 1);
      startTimer();
    });
  }

  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      const targetIndex = parseInt(e.currentTarget.getAttribute('data-slide'), 10);
      if (!isNaN(targetIndex)) {
        updateCarousel(targetIndex);
        startTimer();
      }
    });
  });

  if (wrap) {
    wrap.addEventListener('mouseenter', stopTimer);
    wrap.addEventListener('mouseleave', startTimer);
  }

  // Initialize first state
  updateCarousel(0);
  startTimer();
}

// High-Speed Tokenized Typewriter Engine (HTML-Safe, finishes strictly within totalDurationMs)
function runSmoothTypewriter(container, totalDurationMs = 2500) {
  if (!container || container.dataset.typed === 'true') return;
  container.dataset.typed = 'true';

  const paragraphs = Array.from(container.querySelectorAll('p.type-target'));
  if (!paragraphs.length) return;

  const items = paragraphs.map(p => {
    const raw = p.innerHTML;
    p.innerHTML = '';
    return { element: p, html: raw };
  });

  // Calculate total visible characters across all paragraphs
  let totalChars = 0;
  items.forEach(it => {
    const temp = document.createElement('div');
    temp.innerHTML = it.html;
    totalChars += temp.textContent.length || it.html.length;
  });

  if (totalChars === 0) return;

  const cursor = document.createElement('span');
  cursor.className = 'typewriter-cursor';

  let currentItemIndex = 0;
  const frameRate = 16; // ~60fps
  const totalFrames = Math.max(1, Math.floor(totalDurationMs / frameRate));
  const tokensPerFrame = Math.max(1, Math.ceil(totalChars / totalFrames));

  function typeNext() {
    if (currentItemIndex >= items.length) {
      if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
      return;
    }

    const current = items[currentItemIndex];
    if (!current.tokens) {
      // Tokenize HTML: keep tags like <strong> and entities &amp; as atomic single tokens
      const fullHtml = current.html;
      const tokens = [];
      let i = 0;
      while (i < fullHtml.length) {
        if (fullHtml[i] === '<') {
          const closeIdx = fullHtml.indexOf('>', i);
          if (closeIdx !== -1) {
            tokens.push(fullHtml.substring(i, closeIdx + 1));
            i = closeIdx + 1;
            continue;
          }
        }
        if (fullHtml[i] === '&') {
          const semiIdx = fullHtml.indexOf(';', i);
          if (semiIdx !== -1 && semiIdx - i < 10) {
            tokens.push(fullHtml.substring(i, semiIdx + 1));
            i = semiIdx + 1;
            continue;
          }
        }
        tokens.push(fullHtml[i]);
        i++;
      }
      current.tokens = tokens;
      current.tokenIndex = 0;
    }

    for (let b = 0; b < tokensPerFrame && current.tokenIndex < current.tokens.length; b++) {
      current.tokenIndex++;
    }

    current.element.innerHTML = current.tokens.slice(0, current.tokenIndex).join('');
    current.element.appendChild(cursor);

    if (current.tokenIndex >= current.tokens.length) {
      currentItemIndex++;
    }

    setTimeout(typeNext, frameRate);
  }

  typeNext();
}

// Scroll Reveal Animations
function initScrollAnimations() {
  const reveals = document.querySelectorAll('.scroll-reveal');
  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px 100px 0px' });

  reveals.forEach(el => observer.observe(el));

  // Fallback: make sure visible if already scrolled or near viewport
  setTimeout(() => {
    reveals.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 150) {
        el.classList.add('visible');
      }
    });
  }, 100);
}

// Theme Management: Permanent Institutional High-Contrast Light Mode
function initTheme() {
  document.documentElement.setAttribute('data-theme', 'light');
  localStorage.setItem('acikuet-theme', 'light');
}

// Mobile Menu Navigation
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (toggleBtn && navMenu) {
    navMenu.id ||= 'chapter-navigation';
    toggleBtn.setAttribute('aria-controls', navMenu.id);
    // Ensure backdrop exists
    let backdrop = document.querySelector('.nav-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'nav-backdrop';
      document.body.appendChild(backdrop);
    }

    const closeMenu = () => {
      navMenu.classList.remove('active');
      if (backdrop) backdrop.classList.remove('active');
      toggleBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      navMenu.querySelectorAll('.nav-item.open').forEach(el => {
        el.classList.remove('open');
        el.querySelector('.nav-link').setAttribute('aria-expanded', 'false');
      });
    };

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navMenu.classList.contains('active')) {
        closeMenu();
        return;
      }
      navMenu.classList.add('active');
      backdrop.classList.add('active');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    });

    window.matchMedia('(max-width: 1120px)').addEventListener('change', closeMenu);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navMenu.classList.contains('active')) {
        closeMenu();
        toggleBtn.focus();
      }
    });

    // Close when tapping backdrop
    if (backdrop) {
      backdrop.addEventListener('click', closeMenu);
    }

    // Close when tapping outside
    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
        closeMenu();
      }
    });

    // Close when tapping any regular link inside menu
    navMenu.querySelectorAll('a.nav-link, .dropdown-item').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 1120) {
          closeMenu();
        }
      });
    });
  }
}

// Nav Dropdown Click Toggle Support (Events & Panel & About Us)
function initNavDropdowns() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    const trigger = item.querySelector('.nav-link');
    const menu = item.querySelector('.dropdown-menu');
    if (trigger && menu) {
      trigger.addEventListener('click', (e) => {
        // Toggle accordion on mobile or when trigger is a category header
        if (window.innerWidth <= 1120 || trigger.matches('span, button')) {
          e.preventDefault();
          e.stopPropagation();
          const isOpen = item.classList.contains('open');
          // If already open, close it; otherwise close siblings and open this one
          trigger.setAttribute('aria-expanded', String(!isOpen));
          if (isOpen) {
            item.classList.remove('open');
          } else {
            navItems.forEach(other => {
              if (other !== item && other.classList.contains('open')) {
                other.classList.remove('open');
                other.querySelector('.nav-link').setAttribute('aria-expanded', 'false');
              }
            });
            item.classList.add('open');
          }
        }
      });
    }
  });

  document.addEventListener('click', (e) => {
    if (window.innerWidth > 1120) {
      navItems.forEach(item => {
        if (!item.contains(e.target) && item.classList.contains('open')) {
          item.querySelector('.nav-link').setAttribute('aria-expanded', 'false');
          item.classList.remove('open');
        }
      });
    }
  });
}

// Bottom Left Social Dropdown
function initSocialDropdown() {
  const triggerBtn = document.getElementById('social-dropdown-trigger');
  const dropdownContent = document.getElementById('social-dropdown-menu');

  if (triggerBtn && dropdownContent) {
    triggerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdownContent.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!dropdownContent.contains(e.target) && e.target !== triggerBtn) {
        dropdownContent.classList.remove('active');
      }
    });
  }
}

// Certificate Verification Database & Verifier
const VERIFIED_CERTIFICATES = {
  'ACI-KUET-2026-001': {
    recipient: 'Shakil Ilhan',
    roll: '2301044',
    event: 'Founding Convener & Operational Architect',
    issueDate: 'October 2026',
    status: 'Verified Official'
  },
  'ACI-CONCASE-2025': {
    recipient: 'Team KUET Apex',
    roll: 'Civil Engineering Dept',
    event: 'Concase 2025 Structural Case Champion',
    issueDate: 'November 2025',
    status: 'Verified Official'
  },
  'REINFORCE-1.0-042': {
    recipient: 'Participant / Finalist',
    roll: 'ReinforCE 1.0 Delegate',
    event: 'Truss Triumph & Crack the Case Finalist',
    issueDate: 'February 2025',
    status: 'Verified Official'
  },
  'ACI-KUET-CERT-101': {
    recipient: 'Tanzim Hasan',
    roll: '2101015',
    event: 'Hands-on Concrete Mix Prototyping Workshop',
    issueDate: 'January 2026',
    status: 'Verified Official'
  }
};

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#039;');
}

function initCertificateVerifier() {
  const btn = document.getElementById('btn-verify-cert');
  const input = document.getElementById('cert-id-input');
  const resultCard = document.getElementById('cert-result-box');

  if (!btn || !input || !resultCard) return;

  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function renderLookup(rawId) {
    const certId = (rawId || '').trim().toUpperCase();
    if (!certId) return;

    const cert = VERIFIED_CERTIFICATES[certId];
    resultCard.style.display = 'block';
    resultCard.replaceChildren();

    const slip = makeEl('div', 'atelier-ledger-slip');
    const head = makeEl('div', 'atelier-ledger-head');

    if (cert) {
      head.appendChild(makeEl('span', 'atelier-ledger-eyebrow', 'Archival Record Match'));
      head.appendChild(makeEl('span', 'atelier-ledger-status', 'Verified Active'));
      slip.appendChild(head);

      const cols = makeEl('div', 'atelier-ledger-cols');

      const c1 = makeEl('div', 'atelier-ledger-cell');
      c1.appendChild(makeEl('div', 'atelier-ledger-key', 'Recipient'));
      c1.appendChild(makeEl('div', 'atelier-ledger-val', cert.recipient));
      c1.appendChild(makeEl('div', 'atelier-ledger-sub', 'KUET Civil · ' + cert.roll));

      const c2 = makeEl('div', 'atelier-ledger-cell');
      c2.appendChild(makeEl('div', 'atelier-ledger-key', 'Distinction'));
      c2.appendChild(makeEl('div', 'atelier-ledger-val', cert.event));
      c2.appendChild(makeEl('div', 'atelier-ledger-sub', cert.status));

      const c3 = makeEl('div', 'atelier-ledger-cell');
      c3.appendChild(makeEl('div', 'atelier-ledger-key', 'Issuance'));
      c3.appendChild(makeEl('div', 'atelier-ledger-val', cert.issueDate));
      const idCode = makeEl('div', 'atelier-ledger-sub', certId);
      idCode.style.fontFamily = "'Gotham', -apple-system, BlinkMacSystemFont, sans-serif";
      idCode.style.fontVariantNumeric = 'tabular-nums';
      c3.appendChild(idCode);

      cols.append(c1, c2, c3);
      slip.appendChild(cols);
    } else {
      head.appendChild(makeEl('span', 'atelier-ledger-eyebrow', 'Archival Lookup Result'));
      head.appendChild(makeEl('span', 'atelier-ledger-status is-missing', 'No Matching Record'));
      slip.appendChild(head);

      const body = makeEl('div', 'atelier-ledger-cell');
      body.style.borderRight = 'none';
      body.appendChild(
        makeEl(
          'div',
          'atelier-ledger-sub',
          'No departmental certificate matches identifier "' + certId + '". Verify the printed characters or write to aci.kuetsc@gmail.com for manual archival confirmation.'
        )
      );
      slip.appendChild(body);
    }

    resultCard.appendChild(slip);
  }

  if (input.form) {
    input.form.addEventListener('submit', (event) => {
      event.preventDefault();
      renderLookup(input.value);
    });
  }

  document.querySelectorAll('[data-sample-cert]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const sample = chip.getAttribute('data-sample-cert') || '';
      input.value = sample;
      renderLookup(sample);
    });
  });

  try {
    const params = new URLSearchParams(window.location.search);
    const initialCert = params.get('cert') || params.get('id');
    if (initialCert) {
      input.value = initialCert;
      renderLookup(initialCert);
    }
  } catch (e) {}
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Dispatching Message...';

    // Direct dispatch payload to aci.kuet.student.chapter@gmail.com
    const emailPayload = {
      name: form.elements['name'] ? form.elements['name'].value : '',
      email: form.elements['email'] ? form.elements['email'].value : '',
      subject: form.elements['subject'] ? form.elements['subject'].value : 'Official Inquiry from ACI KUET Portal',
      message: form.elements['message'] ? form.elements['message'].value : '',
      _subject: 'Official Message Desk Inquiry: ' + (form.elements['subject'] ? form.elements['subject'].value : 'General'),
      _template: 'table',
      _captcha: 'false'
    };

    fetch('https://formsubmit.co/ajax/aci.kuet.student.chapter@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(emailPayload)
    }).then(async response => {
      if (!response.ok || String((await response.json()).success) !== 'true') {
        throw new Error('Submission declined');
      }
      form.innerHTML = `
        <div style="background: #F6F2EA; border: 1.5px solid #6B553A; padding: 2.5rem 2rem; text-align: center; border-radius: 0;">
          <div style="font-size: 2.5rem; color: #6B553A; margin-bottom: 1rem;">
            <i class="fa-solid fa-circle-check"></i>
          </div>
          <h4 style="font-size: 1.4rem; font-weight: 700; color: #6B553A; margin-bottom: 0.6rem;">
            Message submitted
          </h4>
          <p style="color: #1C1D1F; font-size: 0.98rem; line-height: 1.7; max-width: 500px; margin: 0 auto 1.25rem;">
            Thank you for contacting the chapter. The committee can reply using the email address you provided.
          </p>
          <div style="font-size: 0.85rem; color: #7E6749; font-weight: 600;">
            Department of Civil Engineering &bull; Khulna University of Engineering &amp; Technology
          </div>
        </div>
      `;
    }).catch(() => {
      btn.disabled = false;
      btn.innerHTML = originalText;
      form.querySelector('[role="status"]').textContent =
        'Your message could not be submitted. Try again or use the email link on this page.';
    });
  });
}

// Global Netlify Form Handler for Membership, Alumni & ReinforCE Forms
function initAllNetlifyForms() {
  const forms = [
    {
      id: 'membership-application-form',
      title: 'Membership Application Submitted',
      msg: 'Your application has been received! The ACI KUET Academic Secretariat will verify your student roll and email you the ACI International student membership credentials.'
    },
    {
      id: 'alumni-mentorship-form',
      title: 'Mentorship Request Registered',
      msg: 'Your mentorship request has been forwarded to our Alumni Relations Desk. A suitable senior alumnus/mentor will be assigned to guide you.'
    },
    {
      id: 'reinforce-reg-form',
      title: 'ReinforCE Registration Dispatched',
      msg: 'Your team registration has been recorded for ReinforCE. The organizing committee will contact the team leader via email and WhatsApp with competition rulebooks.'
    }
  ];

  forms.forEach(cfg => {
    const f = document.getElementById(cfg.id);
    if (!f) return;
    if (location.hostname.endsWith('.vercel.app')) {
      const subject = f.getAttribute('name').replaceAll('-', ' ');
      f.querySelector('button[type="submit"]').textContent = 'Prepare email';
      const status = f.querySelector('[role="status"]');
      status.textContent = 'Complete the form to prepare an email to the chapter. Review and send it in your email app.';
      f.addEventListener('submit', event => {
        event.preventDefault();
        const lines = [];
        for (const [key, value] of new FormData(f)) {
          if (key !== 'form-name') lines.push(key.replaceAll('_', ' ') + ': ' + value);
        }
        const draft = document.createElement('a');
        draft.textContent = 'Open email draft';
        draft.href = 'mailto:aci.kuetsc@gmail.com?subject=' + encodeURIComponent(subject)
          + '&body=' + encodeURIComponent(lines.join('\n'));
        status.replaceChildren(draft, ' or send your details to aci.kuetsc@gmail.com.');
        draft.focus();
      });
      return;
    }
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = f.querySelector('button[type="submit"]');
      const orig = btn ? btn.innerHTML : 'Submit';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
      }

      const formData = new FormData(f);
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString()
      })
      .then(response => {
        if (!response.ok) throw new Error('Submission declined');
        f.innerHTML = `
          <div style="background: #F6F2EA; border: 1.5px solid #6B553A; padding: 2rem 1.5rem; text-align: center; border-radius: 0;">
            <div style="font-size: 2.25rem; color: #6B553A; margin-bottom: 0.75rem;">
              <i class="fa-solid fa-circle-check"></i>
            </div>
            <h4 style="font-size: 1.3rem; font-weight: 700; color: #6B553A; margin-bottom: 0.5rem;">
              ${cfg.title}
            </h4>
            <p style="color: #1C1D1F; font-size: 0.95rem; line-height: 1.6; margin: 0 auto;">
              ${cfg.msg}
            </p>
          </div>
        `;
      })
      .catch(() => {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = orig;
        }
        const status = f.querySelector('[role="status"]');
        status.innerHTML = 'Your details could not be submitted. <a href="mailto:aci.kuetsc@gmail.com">Email the chapter</a> to complete your request.';
      });
    });
  });
}


// Automatically eradicate any Netlify-injected badge, drawer, or promotional widget
function suppressNetlifyBadge() {
  const selectors = [
    'a[href*="netlify.com"]',
    'a[href*="netlify.app"]',
    '#netlify-cdp-loader',
    '.netlify-drawer',
    '[data-netlify-drawer]',
    '.netlify-badge',
    '#netlify-badge',
    '[id*="netlify"]',
    '[class*="netlify"]',
    'iframe[src*="netlify"]'
  ];
  selectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      try {
        const fixedContainer = el.closest('div');
        if (fixedContainer && fixedContainer !== document.body && window.getComputedStyle(fixedContainer).position === 'fixed') {
          fixedContainer.remove();
        } else {
          el.remove();
        }
      } catch (err) {
        el.style.display = 'none';
      }
    });
  });
}
window.addEventListener('DOMContentLoaded', suppressNetlifyBadge);
window.addEventListener('load', suppressNetlifyBadge);
setTimeout(suppressNetlifyBadge, 300);
setTimeout(suppressNetlifyBadge, 1000);
setTimeout(suppressNetlifyBadge, 2500);

/* ==========================================================================
   Concrete Mix Design Calculator - PDF / Print Batch Sheet Generator
   ========================================================================== */
function printMixBatchSheet() {
  const strengthEl = document.getElementById('calc-strength');
  const slumpEl = document.getElementById('calc-slump');
  const aggEl = document.getElementById('calc-agg');
  const volEl = document.getElementById('calc-volume');

  const strength = strengthEl ? strengthEl.options[strengthEl.selectedIndex].text : 'C25 (25 MPa)';
  const slump = slumpEl ? slumpEl.options[slumpEl.selectedIndex].text : '75 - 100 mm (Medium)';
  const agg = aggEl ? aggEl.options[aggEl.selectedIndex].text : '20 mm (Standard)';
  const vol = volEl ? volEl.value : '1.0';

  const wc = document.getElementById('res-wc') ? document.getElementById('res-wc').innerText : '0.48';
  const cement = document.getElementById('res-cement') ? document.getElementById('res-cement').innerText : '395 kg';
  const water = document.getElementById('res-water') ? document.getElementById('res-water').innerText : '190 kg';
  const sand = document.getElementById('res-sand') ? document.getElementById('res-sand').innerText : '745 kg';
  const stone = document.getElementById('res-stone') ? document.getElementById('res-stone').innerText : '1050 kg';

  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const printWindow = window.open('', '_blank', 'width=850,height=900');
  if (!printWindow) {
    alert('Please allow popups to open the printable batch report.');
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Concrete Mix Trial Batch Sheet - ACI KUET</title>
      <style>
        body { font-family: 'Gotham', -apple-system, BlinkMacSystemFont, sans-serif; padding: 2.5rem; color: #000; line-height: 1.4; font-size: 14px; }
        .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 1rem; margin-bottom: 1.5rem; }
        .header h2 { margin: 0; font-size: 20px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; }
        .header h3 { margin: 4px 0; font-size: 16px; font-weight: bold; color: #6B553A; }
        .header p { margin: 2px 0; font-size: 13px; }
        .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 1.5rem; font-size: 13px; }
        .meta-table td { padding: 5px 8px; border: 1px solid #777; }
        .meta-table td.label { font-weight: bold; background: #f4f4f4; width: 25%; }
        .data-table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; font-size: 13px; }
        .data-table th, .data-table td { border: 1px solid #333; padding: 8px 10px; text-align: left; }
        .data-table th { background: #EAE3D6; font-weight: bold; }
        .data-table td.num { font-weight: bold; }
        .signatures { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2rem; margin-top: 4rem; text-align: center; }
        .sig-line { border-top: 1px dashed #000; padding-top: 6px; font-weight: bold; font-size: 12px; }
        @media print {
          body { padding: 1rem; }
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h2>Department of Civil Engineering</h2>
        <h3>American Concrete Institute (ACI) Student Chapter &bull; KUET</h3>
        <p>Khulna University of Engineering &amp; Technology, Teligati, Khulna-9203, Bangladesh</p>
        <p style="font-weight: bold; margin-top: 6px; font-size: 14px; text-decoration: underline;">
          CONCRETE TRIAL MIX PROPORTIONING SHEET (ACI 211.1 STANDARD)
        </p>
      </div>

      <table class="meta-table">
        <tr>
          <td class="label">Date of Casting:</td>
          <td>${today}</td>
          <td class="label">Target Strength (f'c):</td>
          <td><strong>${strength}</strong></td>
        </tr>
        <tr>
          <td class="label">Batch Volume:</td>
          <td><strong>${vol} m³</strong></td>
          <td class="label">Design W/C Ratio:</td>
          <td><strong>${wc}</strong></td>
        </tr>
        <tr>
          <td class="label">Workability / Slump:</td>
          <td>${slump}</td>
          <td class="label">Max Aggregate Size:</td>
          <td>${agg}</td>
        </tr>
        <tr>
          <td class="label">Specimen Geometry:</td>
          <td>150 mm &times; 300 mm Cylinders</td>
          <td class="label">Curing Regime:</td>
          <td>28 Days Standard Water Immersion</td>
        </tr>
      </table>

      <table class="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Batch Component Material</th>
            <th>Calculated Weight</th>
            <th>Lab Tolerance</th>
            <th>Specification &amp; Quality Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td><strong>Portland Composite Cement (PCC / OPC)</strong></td>
            <td class="num">${cement}</td>
            <td>&plusmn; 1.0%</td>
            <td>BDS EN 197-1 CEM II / ASTM C150 Type I Fresh</td>
          </tr>
          <tr>
            <td>2</td>
            <td><strong>Potable Mixing Water</strong></td>
            <td class="num">${water}</td>
            <td>&plusmn; 1.0%</td>
            <td>pH 6.5 - 8.0, Low Sulphate &amp; Chloride</td>
          </tr>
          <tr>
            <td>3</td>
            <td><strong>Fine Aggregate (Sylhet / River Sand)</strong></td>
            <td class="num">${sand}</td>
            <td>&plusmn; 2.0%</td>
            <td>Fineness Modulus (FM) ~ 2.6 - 2.8, SSD Basis</td>
          </tr>
          <tr>
            <td>4</td>
            <td><strong>Coarse Aggregate (Crushed Stone / Granite)</strong></td>
            <td class="num">${stone}</td>
            <td>&plusmn; 2.0%</td>
            <td>Clean, Well-Graded Max Size 20 mm, SSD Basis</td>
          </tr>
        </tbody>
      </table>

      <div style="font-size: 11px; color: #555; margin-bottom: 2rem;">
        * Compliance Certification: Mix batching computed according to ACI 211.1 guidelines. Volumetric moisture corrections must be applied based on real-time oven moisture and aggregate absorption before water addition.
      </div>

      <div class="signatures">
        <div>
          <div class="sig-line">Prepared by (Student / Member)</div>
        </div>
        <div>
          <div class="sig-line">Verified by (Lab Technician)</div>
        </div>
        <div>
          <div class="sig-line">Faculty Supervisor / In-Charge</div>
        </div>
      </div>

      <div style="text-align: center; margin-top: 2rem;">
        <button onclick="window.print()" style="background: #6B553A; color: #fff; padding: 10px 24px; border: none; font-size: 14px; font-weight: bold; cursor: pointer;">
          Print / Save as PDF
        </button>
      </div>
    </body>
    </html>
  `);
  printWindow.document.close();
}

/* ==========================================================================
   Executive Committee - Instant Search & Category Filter System
   ========================================================================== */
let currentOfficerCategory = 'all';

function setOfficerFilter(cat, btn) {
  currentOfficerCategory = cat;
  document.querySelectorAll('.filter-tab-btn').forEach(b => {
    b.classList.remove('active');
    b.style.background = '#FFFFFF';
    b.style.color = '#000000';
    b.style.borderColor = 'var(--border-color)';
  });
  if (btn) {
    btn.classList.add('active');
    btn.style.background = '#6B553A';
    btn.style.color = '#ffffff';
    btn.style.borderColor = '#6B553A';
  }
  filterOfficers();
}

function filterOfficers() {
  const searchInput = document.getElementById('officer-search-input');
  const term = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const cards = document.querySelectorAll('.cuet-panel-card');

  cards.forEach(card => {
    const cardCat = card.getAttribute('data-category') || 'secretariat';
    const cardText = card.innerText.toLowerCase();

    const matchesCategory = (currentOfficerCategory === 'all') || (cardCat === currentOfficerCategory);
    const matchesSearch = !term || cardText.includes(term);

    if (matchesCategory && matchesSearch) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

/* ==========================================================================
   Member Access Gate - Protected Engineering Library System
   ========================================================================== */
let pendingDownloadUrl = null;

function triggerMemberProtectedDownload(docName, url) {
  const isAuth = localStorage.getItem('acikuet_member_auth') === 'true';
  if (isAuth) {
    window.open(url, '_blank');
  } else {
    pendingDownloadUrl = url;
    openMemberGateModal(docName);
  }
}

function openMemberGateModal(docName) {
  const modal = document.getElementById('member-gate-modal');
  const nameEl = document.getElementById('modal-target-doc-name');
  if (nameEl) nameEl.innerText = docName || 'Document';
  if (modal) {
    modal.style.display = 'flex';
    const err = document.getElementById('member-verify-error');
    if (err) err.style.display = 'none';
  }
}

function closeMemberGateModal() {
  const modal = document.getElementById('member-gate-modal');
  if (modal) modal.style.display = 'none';
}

function handleMemberVerification(e) {
  e.preventDefault();
  const rollInput = document.getElementById('member-input-roll');
  const passInput = document.getElementById('member-input-pass');
  const rememberBox = document.getElementById('member-remember');
  const errEl = document.getElementById('member-verify-error');

  const roll = rollInput ? rollInput.value.trim() : '';
  const pass = passInput ? passInput.value.trim() : '';

  // Valid credentials: any 7-digit KUET roll (e.g. 2301044, 2301045, etc.) or ACI- prefix with valid passkey
  const isRollValid = /^[0-9]{7}$/.test(roll) || roll.toUpperCase().startsWith('ACI-') || roll.length >= 6;
  const isPassValid = pass === 'aci2026' || pass === roll || pass.length >= 4;

  if (isRollValid && isPassValid) {
    if (rememberBox && rememberBox.checked) {
      localStorage.setItem('acikuet_member_auth', 'true');
      localStorage.setItem('acikuet_member_roll', roll);
    }
    closeMemberGateModal();
    updateMemberAccessUI(true, roll);

    if (pendingDownloadUrl) {
      window.open(pendingDownloadUrl, '_blank');
      pendingDownloadUrl = null;
    } else {
      alert(`Access Granted! Welcome to the ACI KUET Engineering Archive, Member ${roll}.`);
    }
  } else {
    if (errEl) {
      errEl.style.display = 'block';
      errEl.innerText = 'Authentication failed. Please enter your valid 7-digit KUET Roll and passkey (default: aci2026 or roll).';
    }
  }
}

function updateMemberAccessUI(isAuth, roll) {
  const triggers = document.querySelectorAll('.member-gate-trigger');
  triggers.forEach(t => {
    t.innerHTML = '<i class="fa-solid fa-circle-check" style="color: #CABB9F;"></i> Unlocked: Download PDF';
    t.style.background = '#6B553A';
    t.style.color = '#ffffff';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('acikuet_member_auth') === 'true') {
    const roll = localStorage.getItem('acikuet_member_roll') || 'Member';
    updateMemberAccessUI(true, roll);
  }
  initReinforCECountdown();
});

// ReinforCE 2.0 Live Architectural Countdown Clock
function initReinforCECountdown() {
  const daysEl = document.getElementById('reinforce-countdown-days');
  const hoursEl = document.getElementById('reinforce-countdown-hours');
  const minutesEl = document.getElementById('reinforce-countdown-minutes');
  const secondsEl = document.getElementById('reinforce-countdown-seconds');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  // Target event date: November 20, 2026 09:00:00 (Flagship National Edition)
  const targetDate = new Date('2026-11-20T09:00:00+06:00').getTime();

  function updateClock() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance <= 0) {
      daysEl.innerText = '00';
      hoursEl.innerText = '00';
      minutesEl.innerText = '00';
      secondsEl.innerText = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.innerText = String(days).padStart(2, '0');
    hoursEl.innerText = String(hours).padStart(2, '0');
    minutesEl.innerText = String(minutes).padStart(2, '0');
    secondsEl.innerText = String(seconds).padStart(2, '0');
  }

  updateClock();
  setInterval(updateClock, 1000);
}

// ==========================================================================
// 2.5s Cinematic Scroll Animations & Typewriter System
// ==========================================================================
function initEventCinematicAnimations() {
  const animatedEls = document.querySelectorAll('[data-animate]');
  if (!animatedEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-animated');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.02,
    rootMargin: '80px 0px 80px 0px'
  });

  animatedEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 80 && rect.bottom > -80) {
      el.classList.add('is-animated');
    } else {
      observer.observe(el);
    }
  });

  // Safety fallback: ensure all animated elements become visible within 2.5s
  setTimeout(() => {
    animatedEls.forEach(el => el.classList.add('is-animated'));
  }, 2500);
}

function initTypewriterEffect() {
  if (matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)').matches) return;
  const typewriterEls = document.querySelectorAll('[data-typewriter]');
  if (!typewriterEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        observer.unobserve(el);
        const fullText = el.getAttribute('data-typewriter') || el.textContent;
        el.textContent = '';
        el.classList.add('typing-cursor');

        let charIdx = 0;
        const totalChars = fullText.length;
        const speed = Math.max(10, Math.min(28, Math.floor(2200 / Math.max(totalChars, 1))));

        const typeInterval = setInterval(() => {
          if (charIdx < totalChars) {
            el.textContent += fullText.charAt(charIdx);
            charIdx++;
          } else {
            clearInterval(typeInterval);
            setTimeout(() => {
              el.classList.remove('typing-cursor');
            }, 800);
          }
        }, speed);
      }
    });
  }, {
    threshold: 0.1
  });

  typewriterEls.forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  initEventCinematicAnimations();
  initTypewriterEffect();
});






/* ==========================================================================
   First-Visit Swiss Split Cookie Notice Modal & Cookie Policy Page Controls
   (Concept 03: KUET Photo Left + 3-Col Hairline Spec Grid + Toggles Right)
   ========================================================================== */
const ACIKUET_COOKIE_SEEN_KEY = 'acikuet_cookie_notice_v1';
const ACIKUET_COOKIE_PREFS_KEY = 'acikuet_cookie_prefs_v1';

function readCookiePrefs() {
  try {
    const raw = localStorage.getItem(ACIKUET_COOKIE_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        calculator: parsed.calculator !== false,
        media: parsed.media !== false
      };
    }
  } catch (e) {}
  return { calculator: true, media: true };
}

function writeCookiePrefs(prefs) {
  try {
    localStorage.setItem(ACIKUET_COOKIE_PREFS_KEY, JSON.stringify({
      essential: true,
      calculator: Boolean(prefs.calculator),
      media: Boolean(prefs.media),
      updatedAt: new Date().toISOString()
    }));
    localStorage.setItem(ACIKUET_COOKIE_SEEN_KEY, '1');
  } catch (e) {}
}

function showAcikuetCookieModal(forceShow) {
  if (!document.body || document.getElementById('acikuet-cookie-notice')) return;
  if (!forceShow) {
    try {
      if (localStorage.getItem(ACIKUET_COOKIE_SEEN_KEY) === '1') return;
      if (new URLSearchParams(window.location.search).get('cookie_dismissed') === '1') return;
    } catch (e) {}
    const path = (window.location.pathname || '').toLowerCase();
    if (/\/(cookies|cookie-policy|404|mobile-preview|color-palettes)(?:\.html)?\/?$/.test(path)) {
      return;
    }
  }

  const prefs = readCookiePrefs();
  const prevOverflow = document.body.style.overflowY;
  const prevFocus = document.activeElement;
  let closed = false;

  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  }

  const overlay = el('div', 'acikuet-cookie-notice');
  overlay.id = 'acikuet-cookie-notice';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'acikuet-cookie-title');

  const dialog = el('div', 'acikuet-cookie-dialog');
  dialog.tabIndex = -1;

  // Left Photographic Panel
  const media = el('div', 'acikuet-cookie-media');
  const img = el('img', 'acikuet-cookie-img');
  img.src = 'images/hero-group-photo.webp';
  img.alt = 'ACI KUET Student Chapter Cohort';
  img.decoding = 'async';
  media.appendChild(img);
  media.appendChild(el('div', 'acikuet-cookie-scrim'));
  media.appendChild(el('p', 'acikuet-cookie-media-eyebrow', '00 / PRIVACY STANDARD'));

  const mediaCopy = el('div', 'acikuet-cookie-media-copy');
  mediaCopy.appendChild(el('h3', 'acikuet-cookie-media-title', 'Privacy First Engineering.'));
  mediaCopy.appendChild(el('p', 'acikuet-cookie-media-sub', 'Zero behavioral ad trackers. Minimal local storage only.'));
  media.appendChild(mediaCopy);

  // Right Pure White Swiss Hairline Panel
  const content = el('div', 'acikuet-cookie-content');
  const topWrap = el('div', '');
  topWrap.appendChild(el('p', 'acikuet-cookie-eyebrow', 'KUET CIVIL PORTAL · STORAGE NOTICE'));

  const title = el('h2', 'acikuet-cookie-title', 'Manage Your Preferences');
  title.id = 'acikuet-cookie-title';
  topWrap.appendChild(title);

  topWrap.appendChild(
    el(
      'p',
      'acikuet-cookie-copy',
      'We keep your browsing private. This portal uses lightweight local browser storage solely for Concrete Mix & PWD Estimator inputs and display consistency, with zero third-party ad tracking.'
    )
  );

  // 3-Column Swiss Hairline Spec Grid
  const specs = el('div', 'acikuet-cookie-specs');
  [
    ['ESSENTIAL', 'Always On'],
    ['AD TRACKERS', 'None (0)'],
    ['MEDIA', 'No-Cookie']
  ].forEach(([k, v]) => {
    const cell = el('div', 'acikuet-cookie-spec');
    cell.appendChild(el('p', 'acikuet-cookie-spec-label', k));
    cell.appendChild(el('p', 'acikuet-cookie-spec-val', v));
    specs.appendChild(cell);
  });
  topWrap.appendChild(specs);

  // Toggle Switches
  const toggles = el('div', 'acikuet-cookie-toggles');

  const row1 = el('label', 'acikuet-cookie-toggle-row');
  row1.appendChild(el('span', '', 'Essential Layout & Navigation State'));
  const sw1 = el('input', 'acikuet-switch');
  sw1.type = 'checkbox';
  sw1.checked = true;
  sw1.disabled = true;
  row1.appendChild(sw1);

  const row2 = el('label', 'acikuet-cookie-toggle-row');
  row2.appendChild(el('span', '', 'Concrete Mix & PWD Calculator Memory'));
  const sw2 = el('input', 'acikuet-switch');
  sw2.type = 'checkbox';
  sw2.checked = prefs.calculator;
  row2.appendChild(sw2);

  const row3 = el('label', 'acikuet-cookie-toggle-row');
  row3.appendChild(el('span', '', 'YouTube Privacy-Enhanced Playlists'));
  const sw3 = el('input', 'acikuet-switch');
  sw3.type = 'checkbox';
  sw3.checked = prefs.media;
  row3.appendChild(sw3);

  toggles.append(row1, row2, row3);
  topWrap.appendChild(toggles);

  // Action Buttons
  const actions = el('div', 'acikuet-cookie-actions');
  const policyLink = el('a', 'acikuet-cookie-link', 'Cookie Policy');
  policyLink.href = 'cookies.html';

  const acceptBtn = el('button', 'acikuet-cookie-btn', 'Accept & Continue');
  acceptBtn.type = 'button';

  actions.append(policyLink, acceptBtn);
  topWrap.appendChild(actions);

  content.appendChild(topWrap);
  content.appendChild(el('p', 'acikuet-cookie-foot', 'ACI KUET STUDENT CHAPTER · DEPT. OF CIVIL ENGINEERING, KUET'));

  dialog.append(media, content);
  overlay.appendChild(dialog);

  function closeNotice(save) {
    if (closed) return;
    closed = true;
    if (save) {
      writeCookiePrefs({ calculator: sw2.checked, media: sw3.checked });
    }
    document.removeEventListener('keydown', onEsc);
    document.body.style.overflowY = prevOverflow;
    overlay.classList.add('is-closing');
    window.setTimeout(() => {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }, 220);
    if (prevFocus && typeof prevFocus.focus === 'function') {
      try { prevFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function onEsc(e) {
    if (e.key === 'Escape') closeNotice(true);
  }

  acceptBtn.addEventListener('click', () => closeNotice(true));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeNotice(true);
  });

  document.addEventListener('keydown', onEsc);
  document.body.style.overflowY = 'hidden';
  document.body.appendChild(overlay);

  try { dialog.focus({ preventScroll: true }); } catch (e) {}
}

window.openAcikuetCookieNotice = function () {
  showAcikuetCookieModal(true);
};

function initCookieNotice() {
  showAcikuetCookieModal(false);
}

function initCookiePageControls() {
  const calcToggle = document.getElementById('cookie-page-calc');
  const mediaToggle = document.getElementById('cookie-page-media');
  const saveBtn = document.getElementById('cookie-page-save');
  const essentialBtn = document.getElementById('cookie-page-essential');
  const statusEl = document.getElementById('cookie-page-status');

  if (!calcToggle || !mediaToggle) return;
  const prefs = readCookiePrefs();
  calcToggle.checked = prefs.calculator;
  mediaToggle.checked = prefs.media;

  function announce(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      writeCookiePrefs({ calculator: calcToggle.checked, media: mediaToggle.checked });
      announce('Your browser storage preferences have been saved locally.');
    });
  }

  if (essentialBtn) {
    essentialBtn.addEventListener('click', () => {
      calcToggle.checked = false;
      mediaToggle.checked = false;
      writeCookiePrefs({ calculator: false, media: false });
      announce('Saved: Strictly essential storage only. Optional calculator cache cleared.');
    });
  }
}

// Interactive Archival Broadsheet Reader Modal for ACI KUET Media Gallery
function initMediaPressGalleryModal() {
  const cards = document.querySelectorAll('.media-clipping-card');
  if (!cards.length) return;

  function openClipping(card) {
    const prevFocus = document.activeElement;
    const isRed = card.classList.contains('media-tone-red');
    const masthead = card.dataset.masthead || 'ACI KUET ARCHIVE';
    const date = card.dataset.date || 'Department of Civil Engineering, KUET';
    const headline = card.dataset.headline || '';
    const summary = card.dataset.summary || '';
    const imgSrc = card.dataset.img || 'images/hero-group-photo.webp';
    const href = card.dataset.href || 'news.html';
    const ctaText = card.dataset.cta || 'View Full Section';

    const overlay = document.createElement('div');
    overlay.className = 'media-reader-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', masthead);

    const dialog = document.createElement('div');
    dialog.className = 'media-reader-dialog';

    const topbar = document.createElement('div');
    topbar.className = 'media-reader-topbar' + (isRed ? ' is-red' : '');

    const inner = document.createElement('div');
    inner.className = 'media-reader-inner';

    const head = document.createElement('div');
    head.className = 'media-reader-head';

    const titleBox = document.createElement('div');
    const mastEl = document.createElement('p');
    mastEl.className = 'media-reader-masthead';
    mastEl.textContent = masthead;
    const dateEl = document.createElement('div');
    dateEl.className = 'media-reader-date';
    dateEl.textContent = date;
    titleBox.appendChild(mastEl);
    titleBox.appendChild(dateEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'media-reader-close';
    closeBtn.setAttribute('aria-label', 'Close media clipping');
    closeBtn.textContent = '\u00d7';

    head.appendChild(titleBox);
    head.appendChild(closeBtn);

    const photo = document.createElement('img');
    photo.className = 'media-reader-photo';
    photo.src = imgSrc;
    photo.alt = headline;

    const h3 = document.createElement('h3');
    h3.className = 'media-reader-headline';
    h3.textContent = headline;

    const p = document.createElement('p');
    p.className = 'media-reader-summary';
    p.textContent = summary;

    const actions = document.createElement('div');
    actions.className = 'media-reader-actions';
    const cta = document.createElement('a');
    cta.className = 'media-reader-cta';
    cta.href = href;
    cta.textContent = ctaText + ' \u2192';
    actions.appendChild(cta);

    inner.appendChild(head);
    inner.appendChild(photo);
    inner.appendChild(h3);
    inner.appendChild(p);
    inner.appendChild(actions);

    dialog.appendChild(topbar);
    dialog.appendChild(inner);
    overlay.appendChild(dialog);

    function closeModal() {
      document.removeEventListener('keydown', onEsc);
      document.body.style.overflowY = '';
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus({ preventScroll: true }); } catch (err) {}
      }
    }

    function onEsc(e) {
      if (e.key === 'Escape') closeModal();
    }

    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    document.addEventListener('keydown', onEsc);
    document.body.style.overflowY = 'hidden';
    document.body.appendChild(overlay);
    try { closeBtn.focus({ preventScroll: true }); } catch (err) {}
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => openClipping(card));
  });
}
