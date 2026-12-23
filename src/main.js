import { initHeroWebGL } from './webgl-hero.js';
import { initScrollRibbon } from './scroll-ribbon.js';
import { initLabsWebGL } from './webgl-labs.js';
import { initCodeToReality } from './code-to-reality.js';
import { PAGE_ROUTES, renderPageHTML, mountPageEnhancements } from './pages.js';
import { PROJECTS, attachProjectCanvas } from './projects.js';
import { ambientAudio } from './audio.js';

// ==================== 1. PRELOADER ====================
const preloader = document.getElementById('preloader');
const preloaderCount = document.getElementById('preloaderCount');
const preloaderBar = document.getElementById('preloaderBar');
const preloaderStatus = document.getElementById('preloaderStatus');

let progress = 0;
const statusSteps = [
  'COMPILING SHADERS...',
  'CALIBRATING 3D STAGE...',
  'SYNTHESIZING AUDIO...',
  'READY.',
];

const preloaderTimer = setInterval(() => {
  progress += Math.floor(Math.random() * 14) + 8;
  if (progress >= 100) {
    progress = 100;
    clearInterval(preloaderTimer);
    preloaderStatus.textContent = statusSteps[3];
    setTimeout(() => {
      preloader.classList.add('done');
      document.body.classList.add('loaded');
    }, 220);
  } else if (progress > 65) {
    preloaderStatus.textContent = statusSteps[2];
  } else if (progress > 30) {
    preloaderStatus.textContent = statusSteps[1];
  } else {
    preloaderStatus.textContent = statusSteps[0];
  }

  preloaderCount.textContent = String(progress).padStart(3, '0');
  preloaderBar.style.width = `${progress}%`;
}, 45);

// ==================== 2. CUSTOM MAGNETIC CURSOR ====================
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
const cursorLabel = document.getElementById('cursorLabel');
const heroCoords = document.getElementById('heroCoords');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let ringX = mouseX;
let ringY = mouseY;

window.addEventListener(
  'pointermove',
  (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

    if (heroCoords && window.scrollY < window.innerHeight) {
      const nx = ((mouseX / window.innerWidth) * 2 - 1).toFixed(2);
      const ny = (-(mouseY / window.innerHeight) * 2 + 1).toFixed(2);
      heroCoords.textContent = `X: ${nx} / Y: ${ny}`;
    }
  },
  { passive: true }
);

function animateCursor() {
  const dx = mouseX - ringX;
  const dy = mouseY - ringY;
  if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
    ringX += dx * 0.18;
    ringY += dy * 0.18;
    cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
  }
  requestAnimationFrame(animateCursor);
}
animateCursor();

function bindCursorTargets() {
  document.querySelectorAll('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      cursorLabel.textContent = el.getAttribute('data-cursor') || '';
      cursorRing.classList.add('active');
    });
    el.addEventListener('pointerleave', () => {
      cursorRing.classList.remove('active');
    });
  });

  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = 'translate(0, 0)';
    });
  });
}

// ==================== 3. MENU OVERLAY ====================
const menuToggle = document.getElementById('menuToggle');
const menuOverlay = document.getElementById('menuOverlay');
const menuBtnText = document.getElementById('menuBtnText');

function setMenuOpen(isOpen) {
  menuOverlay.classList.toggle('open', isOpen);
  menuOverlay.setAttribute('aria-hidden', String(!isOpen));
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuBtnText.textContent = isOpen ? 'CLOSE' : 'MENU';
}

menuToggle.addEventListener('click', () => {
  const isOpen = !menuOverlay.classList.contains('open');
  setMenuOpen(isOpen);
});

document.querySelectorAll('.menu-link').forEach((link) => {
  link.addEventListener('click', () => {
    setMenuOpen(false);
  });
});

// ==================== 4. AUDIO TOGGLE ====================
const audioToggle = document.getElementById('audioToggle');
const audioText = document.getElementById('audioText');

audioToggle.addEventListener('click', () => {
  const playing = ambientAudio.toggle();
  audioToggle.classList.toggle('playing', playing);
  audioText.textContent = playing ? 'SOUND ON' : 'SOUND OFF';
});

// ==================== 5. WEBGL HERO & LABS ====================
const heroCanvas = document.getElementById('heroCanvas');
if (heroCanvas) {
  initHeroWebGL(heroCanvas);
}
initScrollRibbon();

const labsCanvas = document.getElementById('labsCanvas');
const labVelocity = document.getElementById('labVelocity');
let labsController = null;
if (labsCanvas) {
  labsController = initLabsWebGL(labsCanvas, (vel) => {
    if (labVelocity) labVelocity.textContent = `${vel} px/f`;
  });
}

initCodeToReality();

document.querySelectorAll('.lab-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lab-mode-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    if (labsController) {
      labsController.setMode(Number(btn.dataset.mode));
    }
  });
});

// ==================== 6. PROJECTS & CASE STUDY MODAL ====================
const projectsGrid = document.getElementById('projectsGrid');
const caseModal = document.getElementById('caseModal');
const caseModalBody = document.getElementById('caseModalBody');
const closeCaseModal = document.getElementById('closeCaseModal');

function openCaseStudy(project) {
  caseModalBody.innerHTML = `
    <span class="mono-tag">${project.client} // ${project.year}</span>
    <div class="case-hero-banner" style="background: linear-gradient(135deg, ${project.palette[0]}, ${project.palette[1]}, ${project.palette[2]});">
      <span class="mono-tag" style="color:#fff;">${project.badge}</span>
    </div>
    <h2 class="case-title">${project.title}</h2>
    <p class="case-summary">${project.summary}</p>
    <div class="case-metrics">
      ${project.metrics
        .map(
          (m) => `
        <div class="case-metric">
          <strong>${m.value}</strong>
          <span class="mono-tag">${m.label}</span>
        </div>`
        )
        .join('')}
    </div>
    <div style="margin-bottom:1.75rem;">
      <div class="case-section-h">TECHNICAL CHALLENGE</div>
      <p style="color:var(--ink-muted);">${project.challenge}</p>
    </div>
    <div>
      <div class="case-section-h">ARCHITECTURE &amp; STACK</div>
      <div class="case-stack">
        ${project.stack.map((tech) => `<span>${tech}</span>`).join('')}
      </div>
    </div>
  `;
  caseModal.classList.add('open');
  caseModal.setAttribute('aria-hidden', 'false');
}

if (projectsGrid) {
  PROJECTS.forEach((project, index) => {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.setAttribute('data-cursor', 'VIEW CASE');
    card.innerHTML = `
      <div class="project-visual">
        <canvas class="project-canvas"></canvas>
        <span class="project-badge">${project.badge}</span>
      </div>
      <div class="project-meta">
        <div>
          <h3 class="project-title">${project.title}</h3>
          <div class="project-disciplines">${project.disciplines}</div>
        </div>
        <span class="project-year">${project.year}</span>
      </div>
    `;
    card.addEventListener('click', () => openCaseStudy(project));
    projectsGrid.appendChild(card);

    const canvas = card.querySelector('.project-canvas');
    attachProjectCanvas(canvas, project, index);
  });
}

closeCaseModal.addEventListener('click', () => {
  caseModal.classList.remove('open');
  caseModal.setAttribute('aria-hidden', 'true');
});
caseModal.addEventListener('click', (e) => {
  if (e.target === caseModal) {
    caseModal.classList.remove('open');
    caseModal.setAttribute('aria-hidden', 'true');
  }
});

// ==================== 7. CONTACT MODAL & UTILITIES ====================
const contactModal = document.getElementById('contactModal');
const closeContactModal = document.getElementById('closeContactModal');
const letsTalkBtn = document.getElementById('letsTalkBtn');
const footerContactBtn = document.getElementById('footerContactBtn');
const contactForm = document.getElementById('contactForm');
const contactFeedback = document.getElementById('contactFeedback');

function openContact() {
  navigateTo('contact');
}

if (footerContactBtn) footerContactBtn.addEventListener('click', openContact);

closeContactModal.addEventListener('click', () => {
  contactModal.classList.remove('open');
  contactModal.setAttribute('aria-hidden', 'true');
});
contactModal.addEventListener('click', (e) => {
  if (e.target === contactModal) {
    contactModal.classList.remove('open');
    contactModal.setAttribute('aria-hidden', 'true');
  }
});

document.querySelectorAll('.scope-chip').forEach((chip) => {
  chip.addEventListener('click', () => chip.classList.toggle('active'));
});

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  contactFeedback.textContent = 'TRANSMISSION RECEIVED — WE WILL RESPOND WITHIN 24H.';
  contactForm.reset();
});

const copyEmailBtn = document.getElementById('copyEmailBtn');
const copyEmailLabel = document.getElementById('copyEmailLabel');
copyEmailBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('hello@valence.studio');
    copyEmailLabel.textContent = 'COPIED TO CLIPBOARD ✓';
    setTimeout(() => {
      copyEmailLabel.textContent = 'hello@valence.studio';
    }, 2000);
  } catch {
    copyEmailLabel.textContent = 'hello@valence.studio';
  }
});

const newsletterForm = document.getElementById('newsletterForm');
const newsletterMsg = document.getElementById('newsletterMsg');
newsletterForm.addEventListener('submit', (e) => {
  e.preventDefault();
  newsletterMsg.textContent = 'SUBSCRIBED TO STUDIO DISPATCH.';
  newsletterForm.reset();
});

// ==================== 8. 3D FANNED & FLIPPING CAPABILITY DECK ====================
const deckStage = document.getElementById('deckStage');
const replayDeckBtn = document.getElementById('replayDeckBtn');
const deckCards = deckStage ? Array.from(deckStage.querySelectorAll('.deck-card')) : [];
let deckTimeouts = [];

function clearDeckTimers() {
  deckTimeouts.forEach((id) => clearTimeout(id));
  deckTimeouts = [];
}

function playDeckSequence() {
  if (!deckStage) return;
  clearDeckTimers();

  // Reset to fanned stacked back-facing state
  deckStage.classList.remove('is-spread');
  deckCards.forEach((card) => card.classList.remove('is-flipped'));

  // Stage 1: Spread horizontally
  deckTimeouts.push(
    setTimeout(() => {
      deckStage.classList.add('is-spread');
    }, 220)
  );

  // Stage 2: Staggered 3D flip from left to right
  deckCards.forEach((card, idx) => {
    deckTimeouts.push(
      setTimeout(() => {
        card.classList.add('is-flipped');
      }, 780 + idx * 140)
    );
  });
}

if (deckStage) {
  let hasPlayedDeck = false;
  const deckObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasPlayedDeck) {
          hasPlayedDeck = true;
          playDeckSequence();
        }
      });
    },
    { threshold: 0.35 }
  );
  deckObserver.observe(deckStage);

  // Allow clicking any card to flip/inspect it individually
  deckCards.forEach((card) => {
    card.addEventListener('click', () => {
      if (!deckStage.classList.contains('is-spread')) {
        playDeckSequence();
      } else {
        card.classList.toggle('is-flipped');
      }
    });
  });
}

if (replayDeckBtn) {
  replayDeckBtn.addEventListener('click', playDeckSequence);
}

// ==================== 9. SMOOTH SCROLL-INTERPOLATED LIGHT -> DARK THEME ====================
const projectsSection = document.getElementById('projects');
const labsSection = document.getElementById('labs');

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(c1, c2, t) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

let currentThemeT = 0;
let lastAppliedT = -1;
const rootStyle = document.documentElement.style;

const LIGHT_BG = [241, 243, 250];
const DARK_BG = [7, 8, 13];
const LIGHT_INK = [11, 13, 20];
const DARK_INK = [244, 246, 252];
const LIGHT_MUTED = [88, 96, 122];
const DARK_MUTED = [143, 151, 178];
const LIGHT_ACCENT = [35, 65, 255];
const DARK_ACCENT = [108, 130, 255];

function applyThemeVars(t) {
  rootStyle.setProperty('--theme-bg', lerpRgb(LIGHT_BG, DARK_BG, t));
  rootStyle.setProperty('--theme-ink', lerpRgb(LIGHT_INK, DARK_INK, t));
  rootStyle.setProperty('--theme-muted', lerpRgb(LIGHT_MUTED, DARK_MUTED, t));
  rootStyle.setProperty('--theme-accent', lerpRgb(LIGHT_ACCENT, DARK_ACCENT, t));

  const borderAlpha = lerp(0.1, 0.14, t).toFixed(3);
  const borderRgb = t < 0.5 ? '12, 14, 20' : '244, 246, 252';
  rootStyle.setProperty('--theme-border', `rgba(${borderRgb}, ${borderAlpha})`);

  const pillR = Math.round(lerp(255, 18, t));
  const pillG = Math.round(lerp(255, 20, t));
  const pillB = Math.round(lerp(255, 30, t));
  rootStyle.setProperty('--theme-pill-bg', `rgba(${pillR}, ${pillG}, ${pillB}, 0.8)`);
  rootStyle.setProperty('--theme-pill-border', `rgba(${borderRgb}, ${lerp(0.1, 0.16, t).toFixed(3)})`);
}

let themeRafPending = false;
function updateScrollTheme() {
  if (projectsSection && labsSection) {
    const labsRect = labsSection.getBoundingClientRect();
    const vh = window.innerHeight;
    const targetT = smoothstep(vh * 1.25, vh * 0.25, labsRect.top);
    currentThemeT += (targetT - currentThemeT) * 0.12;

    if (Math.abs(targetT - currentThemeT) < 0.002) {
      currentThemeT = targetT;
    }

    if (Math.abs(currentThemeT - lastAppliedT) > 0.004) {
      lastAppliedT = currentThemeT;
      applyThemeVars(currentThemeT);
    }

    if (Math.abs(targetT - currentThemeT) > 0.002) {
      requestAnimationFrame(updateScrollTheme);
      return;
    }
  }
  themeRafPending = false;
}

window.addEventListener(
  'scroll',
  () => {
    if (!themeRafPending) {
      themeRafPending = true;
      requestAnimationFrame(updateScrollTheme);
    }
  },
  { passive: true }
);

// ==================== 10. VALENCE KINETIC SPA ROUTER ====================
const homeView = document.getElementById('homeView');
const pageView = document.getElementById('pageView');
const pageCurtain = document.getElementById('pageCurtain');
const curtainKicker = document.getElementById('curtainKicker');
const curtainTitle = document.getElementById('curtainTitle');
const navPillLinks = Array.from(document.querySelectorAll('.nav-pill-link'));
let activeRoute = 'home';

function getRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (!raw || raw === 'hero') return 'home';
  return PAGE_ROUTES[raw] ? raw : 'home';
}

function swapView(route) {
  activeRoute = route;
  navPillLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.route === route);
  });

  if (route === 'home') {
    pageView.hidden = true;
    pageView.innerHTML = '';
    homeView.hidden = false;
    if (heroCanvas) heroCanvas.style.display = '';
  } else {
    homeView.hidden = true;
    if (heroCanvas) heroCanvas.style.display = 'none';
    pageView.hidden = false;
    pageView.innerHTML = renderPageHTML(route);
    mountPageEnhancements(route);
    // Reset scroll theme back to clean light on subpages
    applyThemeVars(0);
    lastAppliedT = 0;
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  bindCursorTargets();
}

function navigateTo(route, updateHash = true) {
  if (!PAGE_ROUTES[route]) route = 'home';
  setMenuOpen(false);

  if (updateHash) {
    const targetHash = route === 'home' ? '#/' : `#/${route}`;
    if (window.location.hash !== targetHash) {
      history.pushState(null, '', targetHash);
    }
  }

  if (route === activeRoute) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const meta = PAGE_ROUTES[route];
  if (curtainKicker) curtainKicker.textContent = meta.kicker;
  if (curtainTitle) curtainTitle.textContent = meta.title.toUpperCase();

  pageCurtain.classList.remove('leaving');
  pageCurtain.classList.add('entering');

  setTimeout(() => {
    swapView(route);
    pageCurtain.classList.remove('entering');
    pageCurtain.classList.add('leaving');
    setTimeout(() => {
      pageCurtain.classList.remove('leaving');
    }, 480);
  }, 420);
}

document.querySelectorAll('[data-route]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(el.dataset.route);
  });
});

window.addEventListener('hashchange', () => {
  const nextRoute = getRouteFromHash();
  if (nextRoute !== activeRoute) {
    navigateTo(nextRoute, false);
  }
});

// Initialize route on load if hash is set
const initialRoute = getRouteFromHash();
if (initialRoute !== 'home') {
  swapView(initialRoute);
}

// ==================== 11. VR HEADSET HOVER -> 4 VIDEO OPTIONS ====================
const videoModal = document.getElementById('videoModal');
const videoModalTitle = document.getElementById('videoModalTitle');
const videoFrameWrap = document.getElementById('videoFrameWrap');
const closeVideoModal = document.getElementById('closeVideoModal');
const vrHotspotZone = document.getElementById('vrHotspotZone');

function closeVideo() {
  if (!videoModal) return;
  videoModal.classList.remove('open');
  videoModal.setAttribute('aria-hidden', 'true');
  if (videoFrameWrap) videoFrameWrap.innerHTML = '';
}

document.querySelectorAll('.vr-video-pill').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const vidId = btn.dataset.videoId;
    const title = btn.dataset.videoTitle || 'VR Demo';
    if (videoModalTitle) videoModalTitle.textContent = title.toUpperCase();

    if (vidId) {
      videoFrameWrap.innerHTML = `<iframe src="https://www.youtube.com/embed/${vidId}?autoplay=1&rel=0" title="${title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    } else {
      videoFrameWrap.innerHTML = `
        <div class="video-placeholder-box">
          <span class="mono-tag" style="color:var(--cobalt-glow);">VR SIMULATION MODULE</span>
          <h3>${title}</h3>
          <p>Demo video slot ready — attach a YouTube ID or MP4 source to stream this module.</p>
        </div>
      `;
    }

    videoModal.classList.add('open');
    videoModal.setAttribute('aria-hidden', 'false');
  });
});

if (vrHotspotZone) {
  vrHotspotZone.addEventListener('click', (e) => {
    if (e.target === vrHotspotZone) {
      vrHotspotZone.classList.toggle('open');
    }
  });
}

if (closeVideoModal) closeVideoModal.addEventListener('click', closeVideo);
if (videoModal) {
  videoModal.addEventListener('click', (e) => {
    if (e.target === videoModal) closeVideo();
  });
}

// Bind cursor & magnetic interactions after dynamic cards render
bindCursorTargets();
