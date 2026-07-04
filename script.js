/* ==========================================================================
   PROPOSAL WEBSITE — SCRIPT
   Vanilla JS only. Organized into clearly labeled modules that each
   set themselves up on DOMContentLoaded.
   ========================================================================== */

/* --------------------------------------------------------------------------
   0. CONFIGURATION — the only values you should need to change
-------------------------------------------------------------------------- */
const CONFIG = {
  // Set this to the date the relationship began: YYYY, MonthIndex(0-11), Day, Hour, Minute
  // Example: February 14, 2022 at 18:30 -> new Date(2022, 1, 14, 18, 30)
  relationshipStartDate: new Date(2026, 3, 15, 19, 30), // 7:30 PM // [ANNIVERSARY_DATE] — replace me

  // The love letter shown with a typewriter effect in Section 5.
  // Replace with your own words. Line breaks are preserved.
  loveLetter:
`My Dearest TANU,

I don't think I have ever been good at saying the important things out loud, so I built this instead.

Every part of this page is really just one long way of saying thank you — for your patience, for your laugh, for the ordinary Tuesdays that somehow became my favorite days.

I have thought about this moment more than I'll ever admit, and every version of it ends the same way: with you.

So here it is, in the clearest words I have.`,
};

/* --------------------------------------------------------------------------
   1. UTILITIES
-------------------------------------------------------------------------- */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   2. LOADING SCREEN
   Hides once the window has loaded (fonts, images) with a minimum
   display time so it never feels like a flash.
-------------------------------------------------------------------------- */
function initLoadingScreen() {
  const loadingScreen = $('#loading-screen');
  const minDisplayTime = 1400;
  const startTime = Date.now();

  const hideLoader = () => {
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(minDisplayTime - elapsed, 0);
    setTimeout(() => {
      loadingScreen.classList.add('is-hidden');
      // AOS needs a refresh once layout has settled behind the loader
      if (window.AOS) window.AOS.refreshHard();
    }, remaining);
  };

  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader);
    // Safety net in case 'load' is delayed by a slow CDN asset
    setTimeout(hideLoader, 4000);
  }
}

/* --------------------------------------------------------------------------
   3. STARFIELD CANVAS
   A quiet field of twinkling stars with occasional shooting stars.
   Brightens subtly once the Proposal section is reached.
-------------------------------------------------------------------------- */
function initStarfield() {
  const canvas = $('#star-canvas');
  const ctx = canvas.getContext('2d');
  let width, height, stars, shootingStars = [];
  let brightness = 1; // multiplier, increased near the proposal section

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const starCount = Math.round((width * height) / 9000);
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.4 + 0.2,
      baseAlpha: Math.random() * 0.6 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function maybeSpawnShootingStar() {
    if (prefersReducedMotion) return;
    if (Math.random() < 0.0025 && shootingStars.length < 2) {
      const startX = Math.random() * width * 0.6 + width * 0.2;
      shootingStars.push({
        x: startX,
        y: -10,
        length: Math.random() * 80 + 60,
        speed: Math.random() * 8 + 10,
        angle: Math.PI / 3.2,
        life: 1,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Twinkling stars
    for (const star of stars) {
      star.phase += star.twinkleSpeed;
      const alpha = (star.baseAlpha + Math.sin(star.phase) * 0.25) * brightness;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(alpha, 0)})`;
      ctx.fill();
    }

    // Shooting stars
    maybeSpawnShootingStar();
    shootingStars.forEach((s) => {
      const dx = Math.cos(s.angle) * s.speed;
      const dy = Math.sin(s.angle) * s.speed;
      s.x += dx;
      s.y += dy;
      s.life -= 0.02;

      const tailX = s.x - Math.cos(s.angle) * s.length;
      const tailY = s.y - Math.sin(s.angle) * s.length;
      const gradient = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
      gradient.addColorStop(0, `rgba(212, 175, 55, ${s.life})`);
      gradient.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    });
    shootingStars = shootingStars.filter((s) => s.life > 0 && s.y < height + 100);

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();

  // Expose a setter so the scroll-spy module can brighten the sky near Section 7
  window.__setStarBrightness = (value) => { brightness = value; };
}

/* --------------------------------------------------------------------------
   4. FLOATING PARTICLES CANVAS
   Soft glowing dots that drift slowly upward, purely decorative.
-------------------------------------------------------------------------- */
function initParticles() {
  const canvas = $('#particle-canvas');
  const ctx = canvas.getContext('2d');
  let width, height, particles;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = prefersReducedMotion ? 0 : Math.round((width * height) / 32000);
    particles = Array.from({ length: count }, () => spawnParticle(true));
  }

  function spawnParticle(randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 20,
      radius: Math.random() * 2.4 + 0.8,
      speed: Math.random() * 0.4 + 0.15,
      drift: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.35 + 0.1,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p, i) => {
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -20) particles[i] = spawnParticle(false);

      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4);
      gradient.addColorStop(0, `rgba(212, 175, 55, ${p.alpha})`);
      gradient.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
}

/* --------------------------------------------------------------------------
   5. MOUSE GLOW
   A soft gold glow that follows the cursor. Skipped on touch devices
   and when reduced motion is requested.
-------------------------------------------------------------------------- */
function initMouseGlow() {
  const glow = $('#mouse-glow');
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  if (isTouchDevice || prefersReducedMotion) {
    glow.style.display = 'none';
    return;
  }

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  function animate() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    glow.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animate);
  }
  animate();
}

/* --------------------------------------------------------------------------
   6. SCROLL PROGRESS RAIL + STAR BRIGHTNESS NEAR PROPOSAL
-------------------------------------------------------------------------- */
function initScrollProgress() {
  const fill = $('#progress-fill');
  const proposalSection = $('#proposal');

  function update() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    fill.style.width = `${percent}%`;

    // Brighten the starfield as the proposal section approaches/enters view
    if (proposalSection && window.__setStarBrightness) {
      const rect = proposalSection.getBoundingClientRect();
      const isNear = rect.top < window.innerHeight * 1.2;
      window.__setStarBrightness(isNear ? 1.8 : 1);
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* --------------------------------------------------------------------------
   7. BACKGROUND MUSIC + FLOATING TOGGLE
   Music never autoplays. It only becomes available after "Begin" is
   clicked, and the floating button lets the user pause/resume anytime.
-------------------------------------------------------------------------- */
function initMusic() {
  const audio = $('#bg-music');
  const toggle = $('#music-toggle');

  function setPlayingState(isPlaying) {
    toggle.classList.toggle('is-playing', isPlaying);
    toggle.setAttribute('aria-pressed', String(isPlaying));
  }

  function play() {
    audio.volume = 0.5;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setPlayingState(true))
        .catch(() => {
          // Autoplay was blocked or the placeholder file is missing —
          // fail silently, the user can still use the toggle button.
          setPlayingState(false);
        });
    }
  }

  function reveal() {
    toggle.classList.remove('is-hidden');
  }

  toggle.addEventListener('click', () => {
    if (audio.paused) {
      play();
    } else {
      audio.pause();
      setPlayingState(false);
    }
  });

  // Exposed for the hero "Begin" button to call
  window.__startExperienceMusic = () => {
    reveal();
    play();
  };
}

/* --------------------------------------------------------------------------
   8. HERO — "BEGIN" BUTTON
   Starts music and smooth-scrolls into the rest of the experience.
-------------------------------------------------------------------------- */
function initHero() {
  const beginBtn = $('#begin-btn');
  const loveSection = $('#love');

  beginBtn.addEventListener('click', () => {
    if (window.__startExperienceMusic) window.__startExperienceMusic();
    loveSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}

/* --------------------------------------------------------------------------
   9. SECTION 2 — FLIP CARDS
-------------------------------------------------------------------------- */
function initFlipCards() {
  $$('.flip-card').forEach((card) => {
    card.addEventListener('click', () => {
      card.classList.toggle('is-flipped');
    });
  });
}

/* --------------------------------------------------------------------------
   10. SECTION 3 — GALLERY LIGHTBOX
-------------------------------------------------------------------------- */
function initGalleryLightbox() {
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxCaption = $('#lightbox-caption');
  const closeBtn = $('.lightbox-close');

  function openLightbox(imgEl) {
    const caption = imgEl.closest('figure').querySelector('figcaption').textContent;
    lightboxImg.src = imgEl.src;
    lightboxImg.alt = imgEl.alt;
    lightboxCaption.textContent = caption;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  $$('.masonry-item img').forEach((img) => {
    img.addEventListener('click', () => openLightbox(img));
  });

  closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
  });
}

/* --------------------------------------------------------------------------
   11. SECTION 6 — RELATIONSHIP TIMER
   Recomputes a live year/month/day/hour/minute/second breakdown every
   second from CONFIG.relationshipStartDate.
-------------------------------------------------------------------------- */
function initRelationshipTimer() {
  const els = {
    years: $('#timer-years'),
    months: $('#timer-months'),
    days: $('#timer-days'),
    hours: $('#timer-hours'),
    minutes: $('#timer-minutes'),
    seconds: $('#timer-seconds'),
  };

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function update() {
    const start = CONFIG.relationshipStartDate;
    const now = new Date();

    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();
    let hours = now.getHours() - start.getHours();
    let minutes = now.getMinutes() - start.getMinutes();
    let seconds = now.getSeconds() - start.getSeconds();

    if (seconds < 0) { seconds += 60; minutes--; }
    if (minutes < 0) { minutes += 60; hours--; }
    if (hours < 0) { hours += 24; days--; }
    if (days < 0) {
      const daysInPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += daysInPrevMonth;
      months--;
    }
    if (months < 0) { months += 12; years--; }

    // If the configured start date is in the future, clamp everything to 0
    if (now < start) {
      years = months = days = hours = minutes = seconds = 0;
    }

    els.years.textContent = pad(years);
    els.months.textContent = pad(months);
    els.days.textContent = pad(days);
    els.hours.textContent = pad(hours);
    els.minutes.textContent = pad(minutes);
    els.seconds.textContent = pad(seconds);
  }

  update();
  setInterval(update, 1000);
}

/* --------------------------------------------------------------------------
   12. SECTION 5 — LOVE LETTER TYPEWRITER
   Plays once, the first time the letter scrolls into view.
-------------------------------------------------------------------------- */
function initLoveLetterTypewriter() {
  const target = $('#typewriter-text');
  const signoff = $('#letter-signoff');
  const fullText = CONFIG.loveLetter;
  let hasPlayed = false;

  function typeOut() {
    if (hasPlayed) return;
    hasPlayed = true;

    if (prefersReducedMotion) {
      target.textContent = fullText;
      target.classList.add('is-done');
      signoff.classList.add('is-visible');
      return;
    }

    let index = 0;
    const speed = 22; // ms per character

    function typeChar() {
      if (index < fullText.length) {
        target.textContent += fullText.charAt(index);
        index++;
        setTimeout(typeChar, speed);
      } else {
        target.classList.add('is-done');
        setTimeout(() => signoff.classList.add('is-visible'), 400);
      }
    }
    typeChar();
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) typeOut();
      });
    },
    { threshold: 0.4 }
  );
  observer.observe($('#letter'));
}

/* --------------------------------------------------------------------------
   13. SECTION 7 — PROPOSAL CELEBRATION
   Confetti, floating hearts, and the reveal text after "YES" is clicked.
-------------------------------------------------------------------------- */
function initProposal() {
  const yesBtn = $('#yes-btn');
  const thankYouText = $('#thank-you-text');
  const loveYouText = $('#love-you-text');
  const heartsLayer = $('#floating-hearts');

  function spawnFloatingHearts() {
    const heartCount = prefersReducedMotion ? 0 : 26;
    for (let i = 0; i < heartCount; i++) {
      setTimeout(() => {
        const heart = document.createElement('span');
        heart.className = 'floating-heart';
        heart.textContent = '❤';
        heart.style.left = `${Math.random() * 100}vw`;
        heart.style.setProperty('--drift', `${(Math.random() - 0.5) * 160}px`);
        heart.style.animationDuration = `${Math.random() * 3 + 4}s`;
        heart.style.fontSize = `${Math.random() * 1.2 + 0.9}rem`;
        heartsLayer.appendChild(heart);
        heart.addEventListener('animationend', () => heart.remove());
      }, i * 120);
    }
  }

  function fireConfetti() {
    if (prefersReducedMotion || typeof confetti !== 'function') return;

    const goldColors = ['#D4AF37', '#e8cd7a', '#FFFFFF'];

    // Initial celebratory burst
    confetti({
      particleCount: 140,
      spread: 100,
      origin: { y: 0.6 },
      colors: goldColors,
      scalar: 1.1,
    });

    // "Fireworks" — a short sequence of staggered bursts from random points
    let fireworkCount = 0;
    const fireworkInterval = setInterval(() => {
      confetti({
        particleCount: 60,
        angle: Math.random() * 360,
        spread: 70,
        startVelocity: 45,
        origin: { x: Math.random(), y: Math.random() * 0.4 + 0.1 },
        colors: goldColors,
      });
      fireworkCount++;
      if (fireworkCount >= 5) clearInterval(fireworkInterval);
    }, 400);
  }

  yesBtn.addEventListener('click', () => {
    yesBtn.classList.add('is-hidden');
    fireConfetti();
    spawnFloatingHearts();

    setTimeout(() => {
      thankYouText.textContent = 'Thank You For Making Me The Happiest Person Alive.';
      thankYouText.classList.add('is-visible');
    }, 3000);

    setTimeout(() => {
      loveYouText.textContent = 'I Love You ❤️';
      loveYouText.classList.add('is-visible');
    }, 4200);
  });
}

/* --------------------------------------------------------------------------
   14. AOS (ANIMATE ON SCROLL) INITIALIZATION
-------------------------------------------------------------------------- */
function initAOS() {
  if (!window.AOS) return;
  window.AOS.init({
    duration: 900,
    easing: 'ease-out-cubic',
    once: true,
    offset: 60,
    disable: prefersReducedMotion,
  });
}

/* --------------------------------------------------------------------------
   15. APP BOOTSTRAP
   Every module wires itself up here, in the order it appears on the page.
-------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initLoadingScreen();
  initStarfield();
  initParticles();
  initMouseGlow();
  initScrollProgress();
  initMusic();
  initHero();
  initFlipCards();
  initGalleryLightbox();
  initRelationshipTimer();
  initLoveLetterTypewriter();
  initProposal();
  initAOS();
});
