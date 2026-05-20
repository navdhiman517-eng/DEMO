
/* ── 1. DOM Ready ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initScrollReveal();
  initBackToTop();
  initFavourites();
  initSearch();
  initHeroParticles();
  initTypingAnimation();
  initFilterBar();
  markActiveNav();
});

/* ── 2. Mobile Hamburger Menu ─────────────────────── */
function initMobileMenu() {
  const nav = document.querySelector('.nav-inner');
  if (!nav) return;

  // Create hamburger button
  const btn = document.createElement('button');
  btn.className = 'hamburger';
  btn.id = 'hamburger-btn';
  btn.setAttribute('aria-label', 'Toggle menu');
  btn.innerHTML = `<span></span><span></span><span></span>`;
  nav.appendChild(btn);

  const links = document.querySelector('.nav-links');
  btn.addEventListener('click', () => {
    const open = links.classList.toggle('nav-open');
    btn.classList.toggle('active', open);
    btn.setAttribute('aria-expanded', open);
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!nav.contains(e.target)) {
      links.classList.remove('nav-open');
      btn.classList.remove('active');
    }
  });
}

/* ── 3. Scroll-Reveal for Cards ───────────────────── */
function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.recipe-card, .region-card, .section-title, .section-sub, .auth-box'
  );
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el, i) => {
    el.classList.add('scroll-hidden');
    el.style.transitionDelay = `${(i % 6) * 70}ms`;
    observer.observe(el);
  });
}

/* ── 4. Back-to-Top Button ────────────────────────── */
function initBackToTop() {
  const btn = document.createElement('button');
  btn.id = 'back-to-top';
  btn.title = 'Back to top';
  btn.innerHTML = '↑';
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── 5. Favourites (Heart Toggle + localStorage) ──── */
function initFavourites() {
  const cards = document.querySelectorAll('.recipe-card');
  if (!cards.length) return;

  let favs = JSON.parse(localStorage.getItem('rb_favourites') || '[]');

  cards.forEach(card => {
    const titleEl = card.querySelector('.card-title');
    if (!titleEl) return;
    const title = titleEl.textContent.trim();

    const btn = document.createElement('button');
    btn.className = 'fav-btn';
    btn.setAttribute('aria-label', 'Toggle favourite');
    btn.innerHTML = favs.includes(title) ? '❤️' : '🤍';
    btn.title = favs.includes(title) ? 'Remove from favourites' : 'Add to favourites';

    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      favs = JSON.parse(localStorage.getItem('rb_favourites') || '[]');
      if (favs.includes(title)) {
        favs = favs.filter(f => f !== title);
        btn.innerHTML = '🤍';
        btn.title = 'Add to favourites';
        showToast(`Removed "${title}" from favourites`);
      } else {
        favs.push(title);
        btn.innerHTML = '❤️';
        btn.title = 'Remove from favourites';
        btn.classList.add('fav-pop');
        setTimeout(() => btn.classList.remove('fav-pop'), 400);
        showToast(`❤️ Added "${title}" to favourites!`);
      }
      localStorage.setItem('rb_favourites', JSON.stringify(favs));
    });

    // Attach button to card body
    const body = card.querySelector('.card-body');
    if (body) body.appendChild(btn);
  });
}

/* ── 6. Toast Notification ────────────────────────── */
function showToast(msg) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('toast-show'));
  setTimeout(() => {
    toast.classList.remove('toast-show');
    toast.addEventListener('transitionend', () => toast.remove());
  }, 3000);
}

/* ── 7. Live Search Bar ───────────────────────────── */
function initSearch() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  // Inject search bar inside hero
  const searchWrap = document.createElement('div');
  searchWrap.className = 'hero-search';
  searchWrap.innerHTML = `
    <input type="text" id="recipe-search" placeholder="🔍  Search recipes…" autocomplete="off"/>
    <div id="search-results" class="search-dropdown" role="listbox" aria-label="Search results"></div>
  `;
  hero.querySelector('.hero-content').appendChild(searchWrap);

  const input = document.getElementById('recipe-search');
  const dropdown = document.getElementById('search-results');

  // Recipe data for searching
  const allRecipes = [
    { name: 'Butter Chicken',       url: 'recipe-butter-chicken.html',       emoji: '🍗', tag: 'North Indian' },
    { name: 'Masala Dosa',          url: 'recipe-masala-dosa.html',          emoji: '🥞', tag: 'South Indian' },
    { name: 'Rasogolla',            url: 'recipe-rasogolla.html',            emoji: '🍮', tag: 'East Indian' },
    { name: 'Dal Tadka',            url: 'recipe-dal-tadka.html',            emoji: '🍲', tag: 'Simple' },
    { name: 'Paneer Butter Masala', url: 'recipe-paneer-butter-masala.html', emoji: '🧀', tag: 'North Indian' },
    { name: 'Egg Bhurji',           url: 'recipe-egg-bhurji.html',           emoji: '🍳', tag: 'Simple' },
    { name: 'Chole Bhature',        url: 'recipe-chole-bhature.html',        emoji: '🫓', tag: 'North Indian' },
    { name: 'Sambar',               url: 'recipe-sambar.html',               emoji: '🥣', tag: 'South Indian' },
    { name: 'Coconut Chutney',      url: 'recipe-coconut-chutney.html',      emoji: '🥥', tag: 'South Indian' },
    { name: 'Jeera Rice',           url: 'recipe-jeera-rice.html',           emoji: '🍚', tag: 'Simple' },
    { name: 'Aloo Posto',           url: 'recipe-aloo-posto.html',           emoji: '🥔', tag: 'East Indian' },
    { name: 'Hilsa Fish Curry',     url: 'recipe-hilsa-fish-curry.html',     emoji: '🐟', tag: 'East Indian' },
    { name: 'Siddu',                url: 'recipe-siddu.html',                emoji: '🫔', tag: 'North Indian' },
  ];

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    dropdown.innerHTML = '';
    if (!q) { dropdown.classList.remove('open'); return; }

    const hits = allRecipes.filter(r =>
      r.name.toLowerCase().includes(q) || r.tag.toLowerCase().includes(q)
    );

    if (!hits.length) {
      dropdown.innerHTML = `<div class="search-no-result">No recipes found 😢</div>`;
    } else {
      hits.forEach(r => {
        const item = document.createElement('a');
        item.href = r.url;
        item.className = 'search-item';
        item.innerHTML = `<span class="s-emoji">${r.emoji}</span>
                          <span class="s-name">${highlight(r.name, q)}</span>
                          <span class="s-tag">${r.tag}</span>`;
        dropdown.appendChild(item);
      });
    }
    dropdown.classList.add('open');
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!searchWrap.contains(e.target)) dropdown.classList.remove('open');
  });

  // Keyboard nav in dropdown
  input.addEventListener('keydown', e => {
    const items = [...dropdown.querySelectorAll('.search-item')];
    const focused = document.activeElement;
    const idx = items.indexOf(focused);
    if (e.key === 'ArrowDown') { e.preventDefault(); (items[idx + 1] || items[0])?.focus(); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); (items[idx - 1] || items[items.length - 1])?.focus(); }
    if (e.key === 'Escape')    { dropdown.classList.remove('open'); input.blur(); }
  });
}

function highlight(text, q) {
  const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(re, '<mark>$1</mark>');
}

/* ── 8. Hero Floating Particles ──────────────────── */
function initHeroParticles() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-canvas';
  hero.prepend(canvas);

  const ctx = canvas.getContext('2d');
  const spices = ['✦', '·', '•', '◦', '★', '✿', '❀'];
  let W, H, particles;

  function resize() {
    W = canvas.width  = hero.offsetWidth;
    H = canvas.height = hero.offsetHeight;
  }

  function makeParticle() {
    return {
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 8 + 4,
      dx:   (Math.random() - 0.5) * 0.4,
      dy:   -Math.random() * 0.5 - 0.1,
      alpha:Math.random() * 0.4 + 0.1,
      char: spices[Math.floor(Math.random() * spices.length)],
      hue:  Math.random() * 40 + 20,        // warm golden hues
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 55 }, makeParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = `hsl(${p.hue}, 90%, 72%)`;
      ctx.font = `${p.r * 2}px serif`;
      ctx.fillText(p.char, p.x, p.y);
      ctx.restore();
      p.x += p.dx;
      p.y += p.dy;
      if (p.y < -20) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -20 || p.x > W + 20) p.x = Math.random() * W;
    });
    requestAnimationFrame(draw);
  }

  init();
  draw();
  window.addEventListener('resize', () => { resize(); });
}

/* ── 9. Typing Animation in Hero ─────────────────── */
function initTypingAnimation() {
  const heroP = document.querySelector('.hero p');
  if (!heroP) return;
  const full = heroP.textContent;
  heroP.textContent = '';
  heroP.style.borderRight = '2px solid #FFD580';
  let i = 0;
  const speed = 28;
  function type() {
    if (i < full.length) {
      heroP.textContent += full[i++];
      setTimeout(type, speed);
    } else {
      // blink cursor then remove
      setTimeout(() => { heroP.style.borderRight = 'none'; }, 1200);
    }
  }
  // Slight delay so page paints first
  setTimeout(type, 600);
}

/* ── 10. Filter Bar Active State ─────────────────── */
function initFilterBar() {
  const links = document.querySelectorAll('.filter-bar a');
  links.forEach(link => {
    link.addEventListener('click', function() {
      links.forEach(l => l.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

/* ── 11. Mark Active Nav Link ────────────────────── */
function markActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('nav-active');
  });
}
