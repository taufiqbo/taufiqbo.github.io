/* Motion layer for the portfolio.
 * GSAP (core, ScrollTrigger, SplitText, ScrambleText, DrawSVG, Flip) + Lenis.
 * Everything here is optional: if a library fails to load, or the visitor
 * prefers reduced motion, the page shows its final state with no animation.
 */
(function () {
  'use strict';
  const root = document.documentElement;
  const hasGsap = !!(window.gsap && window.ScrollTrigger && window.SplitText &&
    window.ScrambleTextPlugin && window.DrawSVGPlugin && window.Flip);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionOK = () => hasGsap && !reduced();
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&';

  function ready() { root.classList.remove('m-pending'); }

  if (!hasGsap) {
    ready();
    window.Motion = {
      init() {}, panel() {}, lock() {},
      moveInd(ind, target) { target.append(ind); },
      scrollTo(el) { el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); }
    };
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin, Flip);

  /* ---------- Lenis smooth scroll, driven by the GSAP ticker ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ autoRaf: false, anchors: true }); // honours scroll-padding-top
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- hero intro: terminal types, statuses decrypt ---------- */
  let intro = null;
  function heroIntro() {
    const hero = document.querySelector('.hero');
    if (!hero || !motionOK()) { ready(); return; }
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro = tl;

    // split into words as well as letters, so a line can only break between words
    const split = SplitText.create('#name', { type: 'words, chars', mask: 'chars' });
    tl.eventCallback('onComplete', () => split.revert()); // back to plain text once the intro is done
    tl.from('.portrait img', { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'power2.inOut' }, 0)
      .from('.portrait', { autoAlpha: 0, scale: 0.96, duration: 0.6 }, 0)
      .from('.hero .status', { autoAlpha: 0, y: 10, duration: 0.4 }, 0.15)
      .from(split.chars, { yPercent: 110, duration: 0.6, stagger: 0.025 }, 0.2)
      .from(['.hero .sub', '.hero .intro', '.hero .actions'], { autoAlpha: 0, y: 14, duration: 0.5, stagger: 0.08 }, 0.45)
      .from('.hero .term', { autoAlpha: 0, y: 18, duration: 0.5 }, 0.3);

    // terminal: type each command, then reveal output
    const body = hero.querySelector('.term-body');
    let at = 0.8;
    body.querySelectorAll(':scope > div').forEach((line) => {
      const cmd = line.querySelector('.tl-type');
      if (cmd) {
        const s = SplitText.create(cmd, { type: 'chars' });
        tl.from(line, { autoAlpha: 0, duration: 0.01 }, at);
        tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.045 }, at + 0.1);
        at += 0.1 + s.chars.length * 0.045 + 0.15;
      } else if (line.classList.contains('log')) {
        const cells = [...line.children];
        for (let i = 0; i < cells.length; i += 3) {
          const [id, label, st] = cells.slice(i, i + 3);
          tl.from([id, label], { autoAlpha: 0, duration: 0.01 }, at);
          tl.fromTo(st, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at + 0.05);
          tl.to(st, { duration: 0.45, ease: 'none', scrambleText: { text: st.textContent, chars: UPPER, speed: 0.8 } }, at + 0.05);
          at += 0.18;
        }
        at += 0.3;
      } else {
        tl.from(line, { autoAlpha: 0, duration: 0.01 }, at);
        at += 0.15;
      }
    });

    // let a visitor skip the intro
    const skip = () => { if (tl.progress() < 1) tl.progress(1); };
    hero.addEventListener('pointerdown', skip, { once: true });
    addEventListener('keydown', skip, { once: true });
    if (/^#projects\//.test(location.hash)) skip();
    ready();
  }

  /* ---------- stats count up ---------- */
  function countUps() {
    document.querySelectorAll('.stat strong').forEach((el) => {
      // numbers may contain thousands separators, e.g. "10,000+"
      const parts = el.textContent.split(/(\d[\d,]*)/);
      const targets = parts.map((p, i) => (i % 2 ? +p.replace(/,/g, '') : null));
      const commas = parts.map((p, i) => i % 2 && p.includes(','));
      const fmt = (v, i) => { const n = Math.round(v); return commas[i] ? n.toLocaleString('en-US') : String(n); };
      const obj = {};
      targets.forEach((t, i) => { if (t != null) obj[i] = 0; });
      const paint = () => { el.textContent = parts.map((p, i) => (i % 2 ? fmt(obj[i], i) : p)).join(''); };
      paint();
      const to = {};
      targets.forEach((t, i) => { if (t != null) to[i] = t; });
      ScrollTrigger.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: () => gsap.to(obj, { ...to, duration: 1.4, ease: 'power2.out', delay: intro && intro.isActive() ? 1.2 : 0.1, onUpdate: paint })
      });
    });
  }

  /* ---------- section reveals ---------- */
  function reveals() {
    const sel = '.xp .card, .gallery .shot, .sgroup, .lower > .card, .contact, footer';
    gsap.set(sel, { autoAlpha: 0, y: 24 });
    ScrollTrigger.batch(sel, {
      start: 'top 90%', once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08, overwrite: true })
    });
    gsap.set('.chips .cchip, .tags li', { autoAlpha: 0, y: 8 });
    ScrollTrigger.batch('.chips .cchip, .tags li', {
      start: 'top 92%', once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.03, delay: 0.15, overwrite: true })
    });
  }

  /* ---------- spotlight hover (cursor-following glow) ---------- */
  function spotlight() {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let last = null;
    const clear = () => { if (last) { last.style.removeProperty('--mx'); last.style.removeProperty('--my'); last = null; } };
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('.spot');
      if (el !== last) clear();
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      last = el;
    }, { passive: true });
    document.addEventListener('pointerleave', clear);
  }

  /* ---------- project panel ---------- */
  let panelTl = null, panelST = null;
  function panel(el, { projectChanged = false, user = false } = {}) {
    if (panelTl) panelTl.progress(1).kill();
    if (panelST) panelST.kill();
    panelTl = panelST = null;
    if (!motionOK()) return;

    const scope = projectChanged ? [...el.children] : [el.querySelector('.case')];
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    tl.from(scope, { autoAlpha: 0, y: 12, duration: 0.4, stagger: 0.06 }, 0);

    const caseEl = el.querySelector('.case') || el;
    tl.from(caseEl.querySelectorAll('.shot, .icard, .wrow'), { autoAlpha: 0, y: 10, duration: 0.4, stagger: 0.05 }, 0.12);

    // terminal rows (M365 case): one row at a time, statuses decrypt
    const rows = {};
    caseEl.querySelectorAll('.cterm [data-row]').forEach((c) => (rows[c.dataset.row] ||= []).push(c));
    let t = 0.2;
    Object.values(rows).forEach((cells) => {
      tl.from(cells, { autoAlpha: 0, x: -6, duration: 0.25 }, t);
      const st = cells.find((c) => c.dataset.st);
      if (st) tl.to(st, { duration: 0.4, ease: 'none', scrambleText: { text: st.textContent, chars: UPPER, speed: 0.8 } }, t);
      t += 0.14;
    });
    const end = caseEl.querySelector('.cterm .end');
    if (end) { tl.from(end.parentNode, { autoAlpha: 0, duration: 0.2 }, t); t += 0.2; }

    // attack chain: node, then the line drawing to the next node
    const chain = caseEl.querySelector('.chain');
    if (chain) {
      tl.from(chain.querySelector('.chain-lbl'), { autoAlpha: 0, duration: 0.3 }, t);
      chain.querySelectorAll('.cnode, .conn').forEach((n) => {
        if (n.classList.contains('cnode')) {
          tl.from(n, { autoAlpha: 0, y: 10, scale: 0.96, duration: 0.35 }, t);
          tl.from(n, { borderColor: 'rgba(40,70,58,1)', boxShadow: 'none', duration: 0.5, ease: 'power1.out' }, t + 0.15);
          t += 0.3;
        } else {
          tl.from(n.querySelector('.line'), { drawSVG: 0, duration: 0.35, ease: 'power1.inOut' }, t);
          tl.from(n.querySelector('.ah'), { autoAlpha: 0, duration: 0.1 }, t + 0.3);
          t += 0.35;
        }
      });
    }

    // side boxes: mapping rows slide in, statuses decrypt, takeaways stagger
    const side = caseEl.querySelectorAll('.mrow');
    tl.from(side, { autoAlpha: 0, x: -10, duration: 0.35, stagger: 0.07 }, 0.25);
    side.forEach((r, i) => {
      const st = r.querySelector('.st');
      if (st) tl.to(st, { duration: 0.5, ease: 'none', scrambleText: { text: st.textContent, chars: UPPER, speed: 0.7 } }, 0.3 + i * 0.07);
    });
    tl.from(caseEl.querySelectorAll('.take li'), { autoAlpha: 0, y: 8, duration: 0.35, stagger: 0.07 }, 0.45);

    panelTl = tl;
    if (user) tl.play();
    else panelST = ScrollTrigger.create({ trigger: el, start: 'top 75%', once: true, onEnter: () => tl.play() });
  }

  /* ---------- Flip: slide the selected-item indicator ---------- */
  function moveInd(ind, target) {
    if (ind.parentNode === target) return;
    if (!motionOK() || !ind.parentNode) { target.append(ind); return; }
    const state = Flip.getState(ind);
    target.append(ind);
    Flip.from(state, { duration: 0.4, ease: 'power3.inOut' });
  }

  function scrollTo(el) {
    if (lenis) lenis.scrollTo(el, { immediate: reduced() });
    else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
  }

  /* lightbox open/close: stop Lenis so the page doesn't scroll behind it */
  function lock(on) { if (lenis) on ? lenis.stop() : lenis.start(); }

  function init() {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      countUps();
      reveals();
    });
    spotlight();
    // fonts change text metrics; re-measure once they're in
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  // the hero waits briefly for web fonts so SplitText measures the real glyphs
  const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : Promise.resolve();
  fontsReady.then(heroIntro);

  window.Motion = { init, panel, moveInd, scrollTo, lock };
})();
