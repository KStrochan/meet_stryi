const body = document.body;
const header = document.querySelector('.mobile-header');
const menuBtn = document.querySelector('.menu-btn');
const drawerLinks = document.querySelectorAll('.drawer a');
const revealItems = document.querySelectorAll('[data-reveal]');
const progress = document.querySelector('.scroll-progress span');
const year = document.querySelector('#year');
const sparkField = document.querySelector('#sparkField');
const typeWord = document.querySelector('#typeWord');
const counters = document.querySelectorAll('[data-counter]');
const menuTabs = document.querySelectorAll('.tab');
const menuItems = document.querySelectorAll('.menu-item');
const randomPick = document.querySelector('#randomPick');
const pickResult = document.querySelector('#pickResult');
const processTrack = document.querySelector('#processTrack');
const sliderDots = document.querySelector('#sliderDots');
const igniteBtn = document.querySelector('#igniteBtn');
const cursorGlow = document.querySelector('.cursor-glow');
const magneticItems = document.querySelectorAll('.magnetic');
const tiltCards = document.querySelectorAll('.tilt-card');

body.classList.add('loading');

window.addEventListener('load', () => {
  setTimeout(() => {
    body.classList.remove('loading');
    body.classList.add('loaded');
  }, 650);
});

if (year) year.textContent = new Date().getFullYear();

menuBtn?.addEventListener('click', () => {
  const opened = body.classList.toggle('menu-open');
  menuBtn.setAttribute('aria-expanded', String(opened));
});

drawerLinks.forEach((link) => {
  link.addEventListener('click', () => {
    body.classList.remove('menu-open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  });
});

let lastScrollY = window.scrollY;
let ticking = false;

function updateScrollUi() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  const current = max > 0 ? (window.scrollY / max) * 100 : 0;
  progress?.style.setProperty('--scroll', `${current}%`);

  if (header && window.scrollY > 140) {
    header.classList.toggle('hide', window.scrollY > lastScrollY);
  } else {
    header?.classList.remove('hide');
  }

  lastScrollY = window.scrollY;
  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateScrollUi);
    ticking = true;
  }
});
updateScrollUi();

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.16, rootMargin: '0px 0px -30px 0px' });

revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 38, 220)}ms`;
  revealObserver.observe(item);
});

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.counter || 0);
    const duration = 850;
    const started = performance.now();

    function animate(now) {
      const progress = Math.min((now - started) / duration, 1);
      const value = Math.floor(target * (1 - Math.pow(1 - progress, 3)));
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(animate);
      else el.textContent = target;
    }

    requestAnimationFrame(animate);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.7 });

counters.forEach((counter) => counterObserver.observe(counter));

function createSparks(amount = 24) {
  if (!sparkField) return;
  sparkField.innerHTML = '';

  for (let i = 0; i < amount; i += 1) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    spark.style.setProperty('--left', `${Math.random() * 100}%`);
    spark.style.setProperty('--size', `${Math.random() * 4 + 2}px`);
    spark.style.setProperty('--dur', `${Math.random() * 3.6 + 3.3}s`);
    spark.style.setProperty('--delay', `${Math.random() * 3.8}s`);
    spark.style.setProperty('--drift', `${(Math.random() - 0.5) * 95}px`);
    sparkField.appendChild(spark);
  }
}
createSparks();

const words = ['характер', 'дим', 'соковитість', 'вогонь', 'настрій'];
let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop() {
  if (!typeWord) return;
  const current = words[wordIndex];

  if (deleting) {
    charIndex -= 1;
  } else {
    charIndex += 1;
  }

  typeWord.textContent = current.slice(0, charIndex);

  let delay = deleting ? 58 : 92;

  if (!deleting && charIndex === current.length) {
    delay = 1250;
    deleting = true;
  }

  if (deleting && charIndex === 0) {
    deleting = false;
    wordIndex = (wordIndex + 1) % words.length;
    delay = 300;
  }

  setTimeout(typeLoop, delay);
}
setTimeout(typeLoop, 900);

menuTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    menuTabs.forEach((item) => item.classList.remove('active'));
    tab.classList.add('active');

    const filter = tab.dataset.filter;
    menuItems.forEach((item, index) => {
      const shouldShow = filter === 'all' || item.dataset.category === filter;
      setTimeout(() => item.classList.toggle('hide', !shouldShow), index * 24);
    });

    if (pickResult) pickResult.textContent = '';
  });
});

randomPick?.addEventListener('click', () => {
  const visibleItems = [...menuItems].filter((item) => !item.classList.contains('hide'));
  if (!visibleItems.length) return;

  menuItems.forEach((item) => item.classList.remove('highlight'));

  let tick = 0;
  const maxTicks = 18;
  const interval = setInterval(() => {
    visibleItems.forEach((item) => item.classList.remove('highlight'));
    const active = visibleItems[tick % visibleItems.length];
    active.classList.add('highlight');
    tick += 1;

    if (tick > maxTicks) {
      clearInterval(interval);
      const winner = visibleItems[Math.floor(Math.random() * visibleItems.length)];
      visibleItems.forEach((item) => item.classList.remove('highlight'));
      winner.classList.add('highlight');
      const name = winner.querySelector('span')?.textContent || 'щось гаряче';
      const price = winner.querySelector('strong')?.textContent || '';
      if (pickResult) pickResult.textContent = `Сьогодні проситься: ${name} · ${price}`;
      winner.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 74);
});

function setupSliderDots() {
  if (!processTrack || !sliderDots) return;
  const cards = [...processTrack.children];
  sliderDots.innerHTML = '';

  cards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Слайд ${index + 1}`);
    dot.addEventListener('click', () => {
      cards[index].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
    sliderDots.appendChild(dot);
  });

  function activeDot() {
    const trackCenter = processTrack.scrollLeft + processTrack.clientWidth / 2;
    let closest = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(trackCenter - cardCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = index;
      }
    });

    [...sliderDots.children].forEach((dot, index) => dot.classList.toggle('active', index === closest));
  }

  processTrack.addEventListener('scroll', () => requestAnimationFrame(activeDot));
  activeDot();
}
setupSliderDots();

igniteBtn?.addEventListener('click', () => {
  body.classList.add('fire-mode');
  createSparks(46);
  igniteBtn.textContent = 'Оце вже вогонь 🔥';

  setTimeout(() => {
    body.classList.remove('fire-mode');
    createSparks(24);
    igniteBtn.textContent = 'Додати вогню 🔥';
  }, 5200);
});

window.addEventListener('pointermove', (event) => {
  cursorGlow?.style.setProperty('--x', `${event.clientX}px`);
  cursorGlow?.style.setProperty('--y', `${event.clientY}px`);
});

magneticItems.forEach((item) => {
  item.addEventListener('pointermove', (event) => {
    const rect = item.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    item.style.transform = `translate(${x * 0.08}px, ${y * 0.10}px)`;
  });

  item.addEventListener('pointerleave', () => {
    item.style.transform = '';
  });
});

tiltCards.forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`;
  });

  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
  });
});

const callLinks = document.querySelectorAll('a[href^="tel:"]');
callLinks.forEach((link) => {
  link.addEventListener('click', () => {
    link.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(.96)' },
      { transform: 'scale(1)' }
    ], { duration: 260, easing: 'ease-out' });
  });
});
