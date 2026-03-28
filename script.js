//I hate this i might just quit atp

// cursor dot follows mouse instantly
// trail lerps behind it at 0.14, tried higher values and it looked weird
const cursor = document.getElementById('cursor');
const trail  = document.getElementById('cursorTrail');
let mx = 0, my = 0, tx = 0, ty = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top  = my + 'px';
});

// this runs forever on its own, dont touch it 💀
(function tickTrail() {
  tx += (mx - tx) * 0.14;
  ty += (my - ty) * 0.14;
  trail.style.left = tx + 'px';
  trail.style.top  = ty + 'px';
  requestAnimationFrame(tickTrail);
})();

// cursor grows when hovering anything clickable
document.querySelectorAll('a, button').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(2.2)';
    trail.style.transform  = 'translate(-50%, -50%) scale(1.6)';
    trail.style.borderColor = 'rgba(229,34,34,0.8)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    trail.style.transform  = 'translate(-50%, -50%) scale(1)';
    trail.style.borderColor = 'rgba(179,32,32,0.6)';
  });
});

// navbar darkens after 60px scroll
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// killer tab switching
// rewrote this 3 times bc of the transition flickering lol
const tabs   = document.querySelectorAll('.killer-tab');
const panels = document.querySelectorAll('.killer-panel');
let transitioning = false;

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    if (transitioning || tab.classList.contains('active')) return;
    transitioning = true;

    const nextId = 'killer-' + tab.dataset.killer;
    const current = document.querySelector('.killer-panel.active');
    const next    = document.getElementById(nextId);
    if (!next) { transitioning = false; return; }

    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    if (current) {
      current.style.opacity = '0';
      current.style.transform = 'translateX(10px)';
      current.style.transition = 'opacity 0.15s ease, transform 0.15s ease';
      setTimeout(() => {
        current.classList.remove('active');
        current.style.opacity = '';
        current.style.transform = '';
        current.style.transition = '';
        next.classList.add('active', 'glitch-enter');
        setTimeout(() => { next.classList.remove('glitch-enter'); transitioning = false; }, 600);
      }, 150);
    } else {
      next.classList.add('active', 'glitch-enter');
      setTimeout(() => { next.classList.remove('glitch-enter'); transitioning = false; }, 600);
    }
  });
});

// counts up to the target number
// grabbed this easing formula from stackoverflow, ain't no way I'm doing that math by hand
function animateCounter(el) {
  const target   = parseInt(el.dataset.target);
  const duration = 1800;
  const start    = performance.now();
  
  (function tick(now) {
    const timePassed = Math.min((now - start) / duration, 1);
    // basic ease-out cubic
    const ease = 1 - (1 - timePassed) * (1 - timePassed) * (1 - timePassed);
    
    el.textContent = Math.floor(ease * target);
    
    if (timePassed < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = target;
    }
  })(start);
}

let countersStarted = false;
const counters = document.querySelectorAll('.stat-num');

// scroll reveal setup, 0.07 threshold works better than 0.1 for tall cards
const revealTargets = document.querySelectorAll(
  '.about-grid, .wiki-nav-grid, .killer-display, .future-killers,' +
  '.gameplay-split, .gameplay-classes, .lore-grid,' +
  '.news-grid, .info-card, .news-card, .lore-entry,' +
  '.class-card, .future-card, .warning-box, .emotes-grid, .emote-card'
);
revealTargets.forEach(el => el.classList.add('reveal'));

// the original had a bug here where .observe was called with no args lmao
revealTargets.forEach(el => {
  new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.07 }).observe(el);
});

// only fire counters once
const heroSec = document.getElementById('home');
if (heroSec) {
  new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && !countersStarted) {
        countersStarted = true;
        counters.forEach(c => animateCounter(c));
      }
    });
  }, { threshold: 0.4 }).observe(heroSec);
}

// fog parallax, each layer moves diff speed + direction
// factors picked by eye, nothing scientific abt it
const fogs = document.querySelectorAll('.fog');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const factors = [0.06, 0.10, 0.04, 0.08, 0.05];
  fogs.forEach((fog, i) => {
    const dir = i % 2 === 0 ? 1 : -1;
    fog.style.marginTop = (y * factors[i] * dir) + 'px';
  });
}, { passive: true });

// 3d tilt on hero logo based on mouse pos
const heroLogo = document.getElementById('heroLogo');
const heroWrap = document.getElementById('heroLogoWrap');
if (heroLogo && heroWrap) {
  document.getElementById('home').addEventListener('mousemove', e => {
    const rect = heroWrap.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = (e.clientX - cx) / (window.innerWidth / 2);
    const dy = (e.clientY - cy) / (window.innerHeight / 2);
    heroLogo.style.transform = `perspective(800px) rotateY(${dx * 7}deg) rotateX(${-dy * 4}deg)`;
  });
  document.getElementById('home').addEventListener('mouseleave', () => {
    heroLogo.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg)';
  });
}

// random flicker on the eyebrow text, 10% chance every 3s
const eyebrow = document.querySelector('.hero-eyebrow');
if (eyebrow) {
  setInterval(() => {
    if (Math.random() < 0.1) {
      eyebrow.style.opacity = '0.2';
      setTimeout(() => { eyebrow.style.opacity = '1'; }, 50);
      setTimeout(() => { eyebrow.style.opacity = '0.5'; }, 110);
      setTimeout(() => { eyebrow.style.opacity = '1'; }, 170);
    }
  }, 3000);
}

// smooth scroll, skips # only links
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    e.preventDefault();
    const t = document.querySelector(href);
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// highlights current section in nav while scrolling
// 120px offset feels right
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  navLinks.forEach(l => {
    l.style.color = l.getAttribute('href') === '#' + current ? 'var(--gore)' : '';
  });
}, { passive: true });

// scrambles locked lore titles on hover using block chars 😭
document.querySelectorAll('.lore-locked').forEach(entry => {
  const title = entry.querySelector('.lore-title');
  if (!title) return;
  const original = title.textContent;
  const chars = '█▓▒░▪◼◻▫';
  let iv = null;

  entry.addEventListener('mouseenter', () => {
    let tick = 0;
    iv = setInterval(() => {
      if (tick > 10) { clearInterval(iv); title.textContent = original; return; }
      title.textContent = original.split('').map((c, i) =>
        i < tick ? c : (Math.random() > 0.5 ? chars[Math.floor(Math.random() * chars.length)] : c)
      ).join('');
      tick++;
    }, 70);
  });
  entry.addEventListener('mouseleave', () => {
    clearInterval(iv);
    title.textContent = original;
  });
});

// screen flicker on emote card hover
document.querySelectorAll('.emote-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    const screen = card.querySelector('.emote-screen');
    if (!screen) return;
    screen.style.filter = 'brightness(1.2)';
    setTimeout(() => { screen.style.filter = 'brightness(0.6) saturate(2)'; }, 60);
    setTimeout(() => { screen.style.filter = 'brightness(1.3)'; }, 120);
    setTimeout(() => { screen.style.filter = 'brightness(1)'; }, 200);
  });
});

// wiki nav items stagger in when they enter view
const wikiItems = document.querySelectorAll('.wiki-nav-item');
new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    wikiItems.forEach((item, i) => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(20px)';
      setTimeout(() => {
        item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
      }, i * 60);
    });
  }
}, { threshold: 0.3 }).observe(document.querySelector('.wiki-nav-grid') || document.body);

// emote filter tabs, just hides/shows cards 
const emoteTabs = document.querySelectorAll('.emote-tab');
emoteTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    emoteTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    document.querySelectorAll('.emote-card').forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.classList.remove('emote-hidden');
      } else {
        card.classList.add('emote-hidden');
      }
    });
  });
});

// springtrap kill counter easter egg 💀
// clicks the stat number 5 times fast and it goes red and glitches
let killClicks = 0, killTimer = null;
const killStat = document.querySelector('.stat-num[data-target="3"]');
if (killStat) {
  killStat.style.cursor = 'none';
  killStat.addEventListener('click', () => {
    killClicks++;
    clearTimeout(killTimer);
    killTimer = setTimeout(() => { killClicks = 0; }, 1200);
    if (killClicks >= 5) {
      killClicks = 0;
      killStat.style.color = '#ff0000';
      killStat.textContent = '💀';
      killStat.style.textShadow = '0 0 20px red, 0 0 40px red';
      setTimeout(() => {
        killStat.textContent = '3';
        killStat.style.color = '';
        killStat.style.textShadow = '';
      }, 1800);
    }
  });
}

// randomly picks one nav link every 8s and flickers it like a bad bulb
// looks way cooler than it sounds lol
const allNavLinks = document.querySelectorAll('.nav-link:not(.nav-warn)');
setInterval(() => {
  const pick = allNavLinks[Math.floor(Math.random() * allNavLinks.length)];
  const orig = pick.style.color;
  pick.style.opacity = '0.1';
  setTimeout(() => { pick.style.opacity = '1'; }, 80);
  setTimeout(() => { pick.style.opacity = '0.3'; }, 160);
  setTimeout(() => { pick.style.opacity = '1'; }, 230);
}, 8000);