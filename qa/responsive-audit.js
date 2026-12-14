/*
  Responsive audit — run in the page (browser console or an automation tool):
    await (await import('/qa/responsive-audit.js')).audit()
  Scrolls the whole page so every scroll-triggered animation fires, then reports:
  page-level horizontal overflow (with the body's overflow guard switched off), elements escaping
  the viewport, text overflowing its box, animated content still hidden, broken images,
  tap targets under 44px, overlapping controls and overlapping text blocks.
  No dependencies.
*/
export async function audit({ step = 0.6, settle = 1600 } = {}) {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const W = document.documentElement.clientWidth, H = innerHeight;
  const name = el => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const c = [...el.classList].filter(x => !['in', 'is-on', 'on', 'was', 'has-img'].includes(x)).slice(0, 2);
    if (c.length) s += '.' + c.join('.');
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28);
    return t ? `${s} "${t}"` : s;
  };
  const visible = el => {
    if (el.closest('[hidden], .loader, .skip, [aria-hidden="true"]')) return false;
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const clipsX = el => /hidden|clip|auto|scroll/.test(getComputedStyle(el).overflowX);
  const clippedAncestor = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (clipsX(p)) return p; return null; };

  // 0. first screen: anything inside the initial viewport must be visible without scrolling
  scrollTo({ top: 0, behavior: 'instant' }); await sleep(2600);
  const firstScreen = [];
  for (const el of document.querySelectorAll('h1,h2,p,.btn,.ctas,.kicker')) {
    const r = el.getBoundingClientRect();
    if (!visible(el) || r.top >= H || r.bottom <= 0) continue;
    let o = 1; for (let p = el; p && p !== document.documentElement; p = p.parentElement) o *= +getComputedStyle(p).opacity;
    if (o < 0.99) firstScreen.push(name(el));
  }

  // 1. walk the page so reveals / counters / lazy images all trigger
  const max = () => document.documentElement.scrollHeight - H;
  for (let y = 0; y <= max(); y += H * step) { scrollTo({ top: y, behavior: 'instant' }); await sleep(90); }
  scrollTo({ top: max(), behavior: 'instant' }); await sleep(settle);

  const out = { firstScreenHidden: firstScreen, viewport: `${innerWidth}x${innerHeight}`, docWidth: 0, overflowX: false, escaping: [], textOverflow: [], stillHidden: [], brokenImages: [], smallTargets: [], overlappingControls: [], overlappingText: [] };

  // 2. page-level overflow, measured with the body's overflow-x guard disabled
  const b = document.body, prev = b.style.overflowX;
  b.style.overflowX = 'visible';
  out.docWidth = document.documentElement.scrollWidth;
  out.overflowX = out.docWidth > W;
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el) || el.closest('.lightbox, .menu')) continue;
    const r = el.getBoundingClientRect();
    if ((r.right > W + 0.5 || r.left < -0.5) && !clippedAncestor(el)) out.escaping.push(`${name(el)} [${Math.round(r.left)}→${Math.round(r.right)}]`);
  }
  b.style.overflowX = prev;

  // 3. text overflowing its own box (scroll containers and reveal masks excluded)
  for (const el of document.querySelectorAll('h1,h2,h3,h4,p,li,dd,dt,b,address,figcaption,.btn,a,button,small,.time')) {
    if (!visible(el) || el.closest('.track-wrap .ph, .lightbox, .menu[hidden]')) continue;
    const s = getComputedStyle(el);
    if (s.display.startsWith('inline') && s.display !== 'inline-block' && s.display !== 'inline-flex') continue;
    if (el.scrollWidth > el.clientWidth + 1) out.textOverflow.push(`${name(el)} (${el.scrollWidth}>${el.clientWidth})`);
  }

  // 3b. text cut off by a clipping container (vertical always; horizontal unless it is a designed scroller)
  out.clippedText = [];
  for (const el of document.querySelectorAll('h1,h2,h3,p,dd,dt,.ch-no,.btn,.time,address,li')) {
    if (!visible(el) || el.closest('.lightbox, .menu, .ph, .loader')) continue;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (!clipsX(p) || p.matches('.line, .w, .btn, .reveal-words')) continue;
      const a = el.getBoundingClientRect(), c = p.getBoundingClientRect();
      const horiz = !p.matches('.journey-pin, .track-wrap') && (a.left < c.left - 1 || a.right > c.right + 1);
      if (a.bottom > c.bottom + 1 || a.top < c.top - 1 || horiz) { out.clippedText.push(`${name(el)} cut by ${name(p).split(' ')[0]}`); break; }
    }
  }

  // 4. anything an animation was meant to reveal but did not
  for (const el of document.querySelectorAll('.reveal-up, .reveal-words, .mask')) {
    if (!visible(el)) continue;
    const s = getComputedStyle(el);
    if ((el.matches('.reveal-words') && !el.classList.contains('in')) || +s.opacity < 0.99 || (s.clipPath !== 'none' && s.clipPath !== 'inset(0px)')) out.stillHidden.push(name(el));
  }
  if (!document.documentElement.classList.contains('loaded')) out.stillHidden.push('html.loaded missing (hero entrance never ran)');

  // 5. images
  for (const img of document.images) if (img.isConnected && img.complete && !img.naturalWidth) out.brokenImages.push(img.getAttribute('src'));

  // 6. tap targets + overlaps (document coordinates)
  const ctrls = [...document.querySelectorAll('a[href], button')].filter(el => visible(el) && !el.closest('.lightbox, .menu'));
  const rect = el => { const r = el.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
  const R = ctrls.map(rect);
  ctrls.forEach((el, i) => { if (R[i].w < 43.5 || R[i].h < 43.5) out.smallTargets.push(`${name(el)} ${Math.round(R[i].w)}x${Math.round(R[i].h)}`); });
  const hit = (a, c) => Math.max(0, Math.min(a.r, c.r) - Math.max(a.l, c.l)) * Math.max(0, Math.min(a.b, c.b) - Math.max(a.t, c.t));
  for (let i = 0; i < ctrls.length; i++) for (let j = i + 1; j < ctrls.length; j++) {
    if (ctrls[i].contains(ctrls[j]) || ctrls[j].contains(ctrls[i])) continue;
    if (getComputedStyle(ctrls[i]).position === 'fixed' || getComputedStyle(ctrls[j]).position === 'fixed' || ctrls[i].closest('.nav') || ctrls[j].closest('.nav')) continue;
    if (hit(R[i], R[j]) > 4) out.overlappingControls.push(`${name(ctrls[i])} × ${name(ctrls[j])}`);
  }
  const texts = [...document.querySelectorAll('h1,h2,h3,p,dt,dd,.btn,.time,address,.focus li,.facts li,.sh-points li')].filter(el => visible(el) && !el.closest('.lightbox, .menu, .track-wrap, .nav'));
  const T = texts.map(rect);
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    if (texts[i].contains(texts[j]) || texts[j].contains(texts[i])) continue;
    if (hit(T[i], T[j]) > 30) out.overlappingText.push(`${name(texts[i])} × ${name(texts[j])}`);
  }

  // 7. navigation mode for this width
  const burger = document.getElementById('burger');
  out.nav = getComputedStyle(burger).display !== 'none' ? 'burger' : 'links';
  scrollTo({ top: 0, behavior: 'instant' });
  return out;
}
