/* ===================================================
   PUNTO CHEF — SCRIPT
   =================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initActiveLink();
  initRevealOnScroll();
  initHeroParallax();
  initGallerySection();
  initLightbox();
  initReviewsSlider();
  initStatsCounter();
});

/* ---------- NAVBAR: glass on scroll ---------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const toggle = () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 40);
  };

  toggle();
  window.addEventListener('scroll', toggle, { passive: true });
}

/* ---------- MOBILE MENU ---------- */
function initMobileMenu() {
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!navToggle || !mobileMenu) return;

  const closeMenu = () => {
    navToggle.classList.remove('is-active');
    navToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  navToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    navToggle.classList.toggle('is-active', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('[data-link]').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
}

/* ---------- ACTIVE NAV LINK ON SCROLL ---------- */
function initActiveLink() {
  const navLinks = document.querySelectorAll('.nav-link[data-link]');
  if (!navLinks.length) return;

  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    },
    { rootMargin: '-45% 0px -45% 0px' }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------- REVEAL ON SCROLL ---------- */
function initRevealOnScroll() {
  const targets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((target) => observer.observe(target));
}

/* ---------- HERO PARALLAX (smooth, lerped) ---------- */
function initHeroParallax() {
  const media = document.getElementById('heroMedia');
  const hero = document.querySelector('.hero');
  if (!media || !hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Skip the scroll-linked parallax on touch/small-screen devices: the CSS
  // breathing zoom already carries the motion, and dropping this avoids an
  // always-on rAF loop that costs battery/jank on mobile GPUs.
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const isSmallScreen = window.matchMedia('(max-width: 760px)').matches;
  if (isCoarsePointer || isSmallScreen) return;

  let target = 0;
  let current = 0;
  let rafId = null;

  const update = () => {
    current += (target - current) * 0.08;
    media.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;
    if (Math.abs(target - current) > 0.05) {
      rafId = requestAnimationFrame(update);
    } else {
      rafId = null;
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      const offset = window.scrollY;
      target = offset < window.innerHeight ? offset * 0.18 : target;
      if (rafId === null) rafId = requestAnimationFrame(update);
    },
    { passive: true }
  );
}

/* ---------- GALLERY: alternate column heights for masonry feel ---------- */
function initGallerySection() {
  const items = document.querySelectorAll('.gallery__item img');
  items.forEach((img) => {
    if (img.complete) return;
    img.addEventListener('load', () => img.classList.add('is-loaded'));
  });
}

/* ---------- LIGHTBOX ---------- */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const items = Array.from(document.querySelectorAll('.gallery__item'));
  if (!lightbox || !lightboxImg || !items.length) return;

  let currentIndex = 0;

  const open = (index) => {
    currentIndex = index;
    const full = items[currentIndex].getAttribute('data-full');
    lightboxImg.src = full;
    lightboxImg.alt = items[currentIndex].querySelector('img').alt;
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  const show = (delta) => {
    currentIndex = (currentIndex + delta + items.length) % items.length;
    const full = items[currentIndex].getAttribute('data-full');
    lightboxImg.src = full;
    lightboxImg.alt = items[currentIndex].querySelector('img').alt;
  };

  items.forEach((item, index) => {
    item.addEventListener('click', () => open(index));
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => show(-1));
  nextBtn.addEventListener('click', () => show(1));

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) close();
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowLeft') show(-1);
    if (event.key === 'ArrowRight') show(1);
  });
}

/* ---------- REVIEWS SLIDER ---------- */
function initReviewsSlider() {
  const track = document.getElementById('reviewsTrack');
  const dotsWrap = document.getElementById('reviewDots');
  const prevBtn = document.getElementById('reviewPrev');
  const nextBtn = document.getElementById('reviewNext');
  if (!track || !dotsWrap) return;

  const cards = Array.from(track.children);
  let current = 0;
  let autoplayId = null;

  cards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.classList.add('reviews__dot');
    dot.setAttribute('aria-label', `Reseña ${index + 1}`);
    dot.addEventListener('click', () => goTo(index));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function update() {
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((dot, index) => dot.classList.toggle('is-active', index === current));
  }

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    update();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAutoplay() {
    stopAutoplay();
    autoplayId = setInterval(next, 6000);
  }
  function stopAutoplay() {
    if (autoplayId) clearInterval(autoplayId);
  }

  prevBtn?.addEventListener('click', () => { prev(); startAutoplay(); });
  nextBtn?.addEventListener('click', () => { next(); startAutoplay(); });

  const slider = document.querySelector('.reviews__slider');
  slider?.addEventListener('mouseenter', stopAutoplay);
  slider?.addEventListener('mouseleave', startAutoplay);

  update();
  startAutoplay();
}

/* ---------- STATS COUNTER ---------- */
function initStatsCounter() {
  const stats = document.querySelectorAll('.stat__number');
  if (!stats.length) return;

  const animate = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const decimal = el.getAttribute('data-decimal');
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = decimal ? value.toFixed(1) : Math.round(value);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = decimal ? `${target}.${decimal}` : target;
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  stats.forEach((stat) => observer.observe(stat));
}
