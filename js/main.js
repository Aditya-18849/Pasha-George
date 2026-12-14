/* Pasha George · PMC Coaching — interactions (no dependencies) */
{
  /* =========================================================
     CONTENT — edit here. Photos: drop files into assets/images
     with the file names below and they replace the placeholders.
     ========================================================= */
  const JOURNEY = [
    { no: 'Chapter I',    title: 'Competitive swimming', img: '', word: 'Swim',
      text: 'The first competitive discipline — a sport built on consistency, breath control and relentless repetition.' },
    { no: 'Chapter II',   title: 'Brazilian Jiu-Jitsu',  img: '', word: 'Jiu-Jitsu',
      text: 'Leverage over force and calm under pressure. Part of more than five years spent on the mats.' },
    { no: 'Chapter III',  title: 'Muay Thai',            img: '', word: 'Muay Thai',
      text: 'Power generated from the ground up, and conditioning that has to hold round after round.' },
    { no: 'Chapter IV',   title: 'Boxing',               img: '', word: 'Boxing',
      text: 'Footwork, rhythm and precision — technique sharpened through repetition.' },
    { no: 'Chapter V',    title: 'Strength training',    img: 'journey-strength.jpg',
      text: 'The foundation for everything that followed: learning to move load well, then to move more of it.' },
    { no: 'Chapter VI',   title: 'Powerbuilding',        img: 'journey-powerbuilding.jpg',
      text: 'Strength and physique in one approach — heavy compound lifts alongside bodybuilding work.' },
    { no: 'Chapter VII',  title: 'HYROX',                img: 'journey-hyrox.jpg',
      text: 'Running and functional strength under race conditions. Competing in PRO divisions in 2026.' },
    { no: 'Next chapter', title: 'Powerlifting',         img: '', next: true, word: 'Lift',
      text: 'The ambition ahead: taking the strength built over the years to the powerlifting platform.' }
  ];

  const RESULTS = [
    { event: 'HYROX Birmingham', year: '2026', time: '1:18:12', division: 'Doubles Women', partner: 'Aria Antoniou' },
    { event: 'HYROX London',     year: '2026', time: '1:31:57', division: 'PRO Women', age: '25–29' },
    { event: 'HYROX Paris',      year: '2026', time: '1:21:19', division: 'PRO Doubles Women', partner: 'Aria Antoniou' }
  ];

  const JOURNAL = [
    { img: 'journal-01.jpg', cap: 'Personal training session' },
    { img: 'journal-02.jpg', cap: 'Strength training' },
    { img: 'journal-03.jpg', cap: 'The gym floor' },
    { img: 'journal-04.jpg', cap: 'HYROX competition' },
    { img: 'journal-05.jpg', cap: 'Behind the scenes' },
    { img: 'journal-06.jpg', cap: 'Athletic development' },
    { img: 'journal-07.jpg', cap: 'The StrongHER Method' },
    { img: 'journal-08.jpg', cap: 'Race day' }
  ];

  /* CONTACT — fill these in with Pasha's real details before launch.
     whatsapp: full international number, digits only (UK: 44 then the
               number without its leading 0). While empty, no WhatsApp link
               is shown and "Book a call" falls back to an Instagram DM.
     booking:  optional scheduling link (Calendly, Cal.com, etc.). */
  const CONTACT = {
    whatsapp: '',
    booking: '',
    instagram: 'pash_pmc_coaching'
  };

  const IMG = 'assets/images/';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- render content ---------- */
  $('#track').innerHTML = JOURNEY.map(c => `
    <li class="chapter${c.next ? ' next' : ''}">
      <figure class="ph">
        ${c.img ? `<img src="${IMG + esc(c.img)}" alt="Pasha George — ${esc(c.title)}" loading="lazy" decoding="async">` : ''}
        <figcaption class="ph-note" data-word="${esc(c.word || '')}">${c.img ? esc(c.title) : 'Photograph to come'}</figcaption>
      </figure>
      <span class="ch-no">${esc(c.no)}</span>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.text)}</p>
    </li>`).join('');

  const toSec = t => t.split(':').reduce((a, n) => a * 60 + +n, 0);
  const fmt = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };

  $('#results').innerHTML = RESULTS.map(r => `
    <article class="result">
      <header><h3>${esc(r.event)}</h3><span>${esc(r.year)}</span></header>
      <p class="time" data-sec="${toSec(r.time)}" aria-label="Finish time ${esc(r.time)}">${esc(r.time)}</p>
      <span class="time-unit">Finish time · h:mm:ss</span>
      <dl>
        <dt>Division</dt><dd>${esc(r.division)}</dd>
        ${r.age ? `<dt>Age group</dt><dd>${esc(r.age)}</dd>` : ''}
        ${r.partner ? `<dt>Partner</dt><dd>${esc(r.partner)}</dd>` : ''}
      </dl>
    </article>`).join('');

  $('#gallery').innerHTML = JOURNAL.map((g, i) => `
    <button class="shot g${i + 1} reveal-up" type="button" data-i="${i}" aria-label="Open image: ${esc(g.cap)}">
      <span class="ph"><img src="${IMG + esc(g.img)}" alt="${esc(g.cap)}" loading="lazy" decoding="async"><span class="ph-note">${esc(g.cap)}</span></span>
      <span class="shot-cap">${esc(g.cap)}</span>
    </button>`).join('');

  $('#year').textContent = new Date().getFullYear();

  /* ---------- photos: show when present, keep placeholder when not ---------- */
  const wireImg = img => {
    const box = img.closest('.ph'), shot = img.closest('.shot');
    const ok = () => { box.classList.add('has-img'); shot && shot.classList.add('has-img'); };
    if (img.complete && img.naturalWidth) ok();
    else if (img.complete) img.remove();
    else { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', () => img.remove(), { once: true }); }
  };
  $$('.ph img').forEach(wireImg);

  /* ---------- split headings into words for the reveal ---------- */
  let wi = 0;
  const split = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const w = document.createElement('span'), i = document.createElement('span');
          w.className = 'w'; i.textContent = part; i.style.transitionDelay = (wi++ * 0.055) + 's';
          w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) split(n);
    });
  };
  $$('.reveal-words').forEach(h => { h.setAttribute('aria-label', h.textContent.trim()); wi = 0; split(h); $$('.w', h).forEach(w => w.setAttribute('aria-hidden', 'true')); });

  /* ---------- scroll reveals ---------- */
  const revealObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
  }), { rootMargin: '0px 0px -6% 0px', threshold: 0 });
  // a fully clipped element never reports as intersecting, so masks are watched through their parent
  const maskObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    [...e.target.children].filter(c => c.classList.contains('mask')).forEach((m, k) => {
      m.style.transitionDelay = k * 0.25 + 's'; m.classList.add('in');
    });
    maskObs.unobserve(e.target);
  }), { rootMargin: '0px 0px -15% 0px' });
  new Set($$('.mask').map(m => m.parentElement)).forEach(p => maskObs.observe(p));
  // hero copy reveals with the entrance (.loaded), not on scroll
  $$('.reveal-up, .reveal-words').filter(el => !el.closest('.hero')).forEach((el, i) => {
    if (el.classList.contains('reveal-up')) {
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal-up'));
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 0.08 + 's';
    }
    revealObs.observe(el);
  });

  /* ---------- hero entrance ---------- */
  const root = document.documentElement, loader = $('#loader');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const heroReady = new Promise(r => { const i = $('#hero-slides .slide'); if (!i || i.complete) r(); else { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); } });
  const reveal = () => { root.classList.add('loaded'); startSlides(); };

  if ('introSeen' in root.dataset || !loader) {
    loader && loader.remove();
    Promise.race([fontsReady, wait(900)]).then(() => requestAnimationFrame(reveal));
  } else {
    try { sessionStorage.setItem('pmc:intro-seen', '1'); } catch (e) {}
    root.style.overflow = 'hidden';
    // finish when fonts + first hero photo are in (at least 1.4 s so the wordmark reads, at most 4.5 s)
    Promise.race([Promise.all([fontsReady, heroReady, wait(1400)]), wait(4500)]).then(async () => {
      loader.classList.add('done');          // bar runs to the end
      await wait(450);
      loader.classList.add('out');           // wipe upward
      root.style.overflow = '';
      await wait(250);
      reveal();                              // hero entrance plays under the wipe
      await wait(900);
      loader.remove();
    });
  }

  /* ---------- hero slideshow ---------- */
  const slides = $$('#hero-slides .slide'), dots = $$('#hero-dots button'), hero = $('#home');
  let si = 0, slideTimer = 0, heroVisible = true, started = false;
  const showSlide = i => {
    i = (i + slides.length) % slides.length;
    if (i !== si) {
      slides.forEach(s => s.classList.remove('was'));
      slides[si].classList.replace('on', 'was');
      slides[i].classList.add('on');
    }
    dots.forEach((d, k) => { d.classList.remove('on'); d.removeAttribute('aria-current'); });
    void dots[i].offsetWidth;                 // restart the dot's fill animation
    dots[i].classList.add('on'); dots[i].setAttribute('aria-current', 'true');
    si = i; schedule();
  };
  const schedule = () => {
    clearTimeout(slideTimer);
    if (!reduce && started && heroVisible && !document.hidden) slideTimer = setTimeout(() => showSlide(si + 1), 6000);
  };
  function startSlides() { started = true; showSlide(si); }
  dots.forEach((d, k) => d.addEventListener('click', () => showSlide(k)));
  const heroObs = new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; hero.classList.toggle('paused', !heroVisible); schedule(); });
  heroObs.observe(hero);
  document.addEventListener('visibilitychange', schedule);

  /* ---------- navigation ---------- */
  const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  let lastY = scrollY, menuOpen = false;

  const setMenu = open => {
    menuOpen = open;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    // everything behind the menu leaves the tab order and the accessibility tree
    ['main', '.foot', '.skip', '.nav-links', '.mark'].forEach(sel => { const el = $(sel); if (el) el.inert = open; });
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open')));
      setTimeout(() => $('a', menu).focus(), 300);
    } else {
      menu.classList.remove('open');
      setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 700);
    }
  };
  burger.addEventListener('click', () => setMenu(!menuOpen));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });

  const navMap = { home: 'home', about: 'about', journey: 'athlete', athlete: 'athlete', coaching: 'coaching', strongher: 'strongher', experience: 'coaching', journal: 'contact', contact: 'contact' };
  const navLinks = $$('.nav-links a');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const key = navMap[e.target.id];
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + key));
  }), { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(navMap).forEach(id => { const s = document.getElementById(id); s && secObs.observe(s); });

  /* ---------- journey: pinned horizontal scroll on desktop ---------- */
  const journey = $('#journey'), track = $('#track'), bar = $('#journey-bar'), trackWrap = $('.track-wrap');
  const wide = matchMedia('(min-width: 901px)');
  let jDist = 0;
  const hint = $('.journey-hint');
  // pinned horizontal scroll only on wide screens with motion allowed; otherwise the native swipe track is used
  const sizeJourney = () => {
    const pin = wide.matches && !reduce;
    journey.classList.toggle('pinned', pin);
    if (pin) {
      jDist = Math.max(0, track.scrollWidth - innerWidth);
      journey.style.height = (innerHeight + jDist) + 'px';
    } else { journey.style.height = ''; track.style.transform = ''; jDist = 0; }
    hint.firstChild.textContent = pin ? 'Scroll to move through the chapters ' : (matchMedia('(hover: none)').matches ? 'Swipe through the chapters ' : 'Scroll sideways through the chapters ');
  };
  trackWrap.addEventListener('scroll', () => {
    const max = trackWrap.scrollWidth - trackWrap.clientWidth;
    bar.style.transform = `scaleX(${max > 0 ? trackWrap.scrollLeft / max : 0})`;
  }, { passive: true });
  // keyboard support for the timeline when pinned
  track.addEventListener('keydown', e => {
    if (!jDist || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    scrollBy({ top: (e.key === 'ArrowRight' ? 1 : -1) * innerWidth * 0.3, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- pillars ---------- */
  const pillars = $$('.pillar'), stack = $$('#phil-stack .ph');
  const pillarObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const i = +e.target.dataset.i;
    pillars.forEach((p, k) => p.classList.toggle('is-on', k === i));
    stack.forEach((f, k) => f.classList.toggle('is-on', k === i));
  }), { rootMargin: '-40% 0px -45% 0px' });
  pillars.forEach(p => pillarObs.observe(p));

  /* ---------- animated race times ---------- */
  const countObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    countObs.unobserve(e.target);
    const el = e.target, end = +el.dataset.sec, t0 = performance.now(), dur = 1900;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), k = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(end * k);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  if (!reduce) $$('.time').forEach(t => { t.textContent = '0:00:00'; countObs.observe(t); });

  /* ---------- scroll-driven effects (nav, parallax, journey, wordmark) ---------- */
  const para = $$('[data-parallax]').map(f => ({ f, k: +f.dataset.parallax }));
  if (!reduce) para.forEach(({ f }) => f.querySelectorAll('img').forEach(i => { i.style.willChange = 'translate'; }));
  const shWord = $('.sh-word'), sh = $('#strongher');
  let ticking = false;
  const frame = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;

    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('hide', !menuOpen && y > 700 && y > lastY + 4);
    if (y < lastY - 4 || y <= 700) nav.classList.remove('hide');
    lastY = y;

    if (jDist) {
      const top = journey.offsetTop, p = Math.min(1, Math.max(0, (y - top) / jDist));
      track.style.transform = `translate3d(${-p * jDist}px,0,0)`;
      bar.style.transform = `scaleX(${p})`;
    }

    if (reduce) return;
    para.forEach(({ f, k }) => {
      const r = f.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const t = `0 ${((r.top + r.height / 2) - vh / 2) * -k}px`;
      f.querySelectorAll('img').forEach(img => { img.style.translate = t; });
    });
    const sr = sh.getBoundingClientRect();
    if (sr.bottom > 0 && sr.top < vh) shWord.style.transform = `translate3d(${(sr.top - vh) * 0.15}px,0,0)`;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { sizeJourney(); onScroll(); });
  wide.addEventListener('change', () => { sizeJourney(); onScroll(); });
  sizeJourney(); frame();
  if (document.fonts) document.fonts.ready.then(() => { sizeJourney(); onScroll(); });

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), stage = $('#lb-stage'), count = $('#lb-count');
  let cur = 0, opener = null;
  const show = i => {
    cur = (i + JOURNAL.length) % JOURNAL.length;
    const g = JOURNAL[cur];
    stage.innerHTML = `<div class="ph"><img src="${IMG + esc(g.img)}" alt="${esc(g.cap)}"><span class="ph-note">${esc(g.cap)}</span></div><figcaption class="lb-cap">${esc(g.cap)}</figcaption>`;
    wireImg($('img', stage));
    count.textContent = `${cur + 1} / ${JOURNAL.length}`;
  };
  const openLb = (i, btn) => {
    opener = btn; show(i); lb.hidden = false; document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('open')));
    $('.lb-close', lb).focus();
  };
  const closeLb = () => {
    lb.classList.remove('open'); document.body.style.overflow = '';
    setTimeout(() => { lb.hidden = true; stage.innerHTML = ''; }, 350);
    opener && opener.focus();
  };
  $('#gallery').addEventListener('click', e => { const b = e.target.closest('.shot'); if (b) openLb(+b.dataset.i, b); });
  $('.lb-close', lb).addEventListener('click', closeLb);
  $('.lb-prev', lb).addEventListener('click', () => show(cur - 1));
  $('.lb-next', lb).addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowRight') show(cur + 1);
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'Tab') { // keep focus inside the dialog
      const f = $$('button', lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let tx = 0;
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });

  /* ---------- contact: WhatsApp + book a call ---------- */
  // accepts "+44 7…", "+44 (0)7…" or a UK "07…" number and turns it into the digits wa.me needs
  const waNum = (d => d.startsWith('0') ? '44' + d.slice(1) : d)(String(CONTACT.whatsapp).replace(/\(0\)/g, '').replace(/\D/g, ''));
  const igDM = `https://ig.me/m/${CONTACT.instagram}`;
  const waLink = text => `https://wa.me/${waNum}` + (text ? `?text=${encodeURIComponent(text)}` : '');
  const hello = "Hi Pasha, I found your website and I'd like to find out more about coaching.";

  // plain WhatsApp links only exist once there is a real number
  $$('[data-wa]').forEach(a => { if (waNum) { a.href = waLink(hello); a.hidden = false; } });

  const book = $('#book'), form = $('#book-form'), status = $('#book-status'), sendBtn = $('#book-send');
  const canDialog = book && typeof book.showModal === 'function';
  sendBtn.textContent = waNum ? 'Send on WhatsApp' : 'Continue on Instagram';
  if (!waNum) $('#book-note').textContent = 'Nothing is stored on this site. Your message is copied so you can paste it into Instagram and send it yourself.';
  if (CONTACT.booking) { const c = $('#book-cal'); c.href = CONTACT.booking; c.hidden = false; }

  let bookOpener = null;
  const openBook = (goal, from) => {
    bookOpener = from || null;
    status.textContent = '';
    if (goal) { const r = $$('input[name="goal"]', form).find(i => i.value === goal); if (r) r.checked = true; }
    if (menuOpen) setMenu(false);
    book.showModal();
    if (matchMedia('(hover:hover)').matches) form.elements.name.focus(); // no surprise keyboard on phones
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => book.classList.add('open'));
  };
  const closeBook = () => {
    book.classList.remove('open');
    setTimeout(() => { if (book.open) book.close(); }, reduce ? 0 : 380);
  };
  if (canDialog) {
    $$('[data-book]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); openBook(a.dataset.book, a);
    }));
    book.addEventListener('close', () => {
      book.classList.remove('open');
      document.documentElement.style.overflow = '';
      bookOpener && bookOpener.focus();
    });
    book.addEventListener('cancel', e => { e.preventDefault(); closeBook(); }); // Escape: animate out
    $('[data-close]', book).addEventListener('click', closeBook);
    book.addEventListener('click', e => { if (e.target === book) closeBook(); }); // backdrop
  }

  const fieldErr = (id, on) => { $('#err-' + id).hidden = !on; };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = new FormData(form);
    const name = String(d.get('name') || '').trim(), goal = d.get('goal');
    fieldErr('name', !name); fieldErr('goal', !goal);
    if (!name) { form.elements.name.focus(); return; }
    if (!goal) { $('input[name="goal"]', form).focus(); return; }
    const when = d.getAll('when'), level = d.get('level'), note = String(d.get('note') || '').trim();
    const msg = [
      `Hi Pasha, I'd like to book a call about coaching.\n`,
      `Name: ${name}`,
      `Looking for help with: ${goal}`,
      level && `Training: ${level}`,
      when.length && `Best time for a call: ${when.join(', ')}`,
      note && `\n${note}`
    ].filter(Boolean).join('\n');

    if (waNum) {
      window.open(waLink(msg), '_blank', 'noopener');
      status.textContent = 'WhatsApp is opening with your message ready to send.';
    } else {
      // start the copy while this page still has focus, then open Instagram in the same gesture
      const copy = navigator.clipboard ? navigator.clipboard.writeText(msg).then(() => true, () => false) : Promise.resolve(false);
      window.open(igDM, '_blank', 'noopener');
      const copied = await copy;
      status.textContent = copied
        ? 'Your message is copied. Paste it into the Instagram chat to send it.'
        : 'Instagram is opening. Copying was blocked, so please type your message there.';
    }
  });
  $$('input, textarea', form).forEach(i => i.addEventListener('input', () => {
    if (i.name === 'name' || i.name === 'goal') fieldErr(i.name, false);
  }));

  // floating button: WhatsApp when there's a number, otherwise opens Book a call
  const fab = $('#wa-float');
  if (waNum) {
    fab.href = waLink(hello);
    fab.setAttribute('aria-label', 'Message Pasha on WhatsApp');
    $('.wa-float-label', fab).textContent = 'Chat on WhatsApp';
  } else if (canDialog) {
    fab.addEventListener('click', e => { e.preventDefault(); openBook('', fab); });
  }
  // shown after the hero, tucked away over the contact section and footer, which carry their own buttons
  const fabState = { pastHero: false, nearEnd: new Set() };
  const syncFab = () => fab.classList.toggle('show', fabState.pastHero && !fabState.nearEnd.size);
  new IntersectionObserver(([e]) => { fabState.pastHero = !e.isIntersecting; syncFab(); }, { rootMargin: '-30% 0px 0px 0px' }).observe($('#home'));
  const endObs = new IntersectionObserver(es => es.forEach(e => {
    e.isIntersecting ? fabState.nearEnd.add(e.target) : fabState.nearEnd.delete(e.target); syncFab();
  }));
  ['#contact', '.foot'].forEach(s => endObs.observe($(s)));
}
