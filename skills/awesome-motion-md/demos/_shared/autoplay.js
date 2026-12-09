/* awesome-motion-md · autoplay helper
   Lets a demo play its own showcase when opened with ?autoplay=1 (used to record the README GIFs).
   It draws a visible fake cursor and dispatches real pointer/mouse events, so effects that listen
   for pointermove / mouseenter / pointerdown react exactly as they would to a person.

   Without ?autoplay=1 it does nothing, and the demo works with a real mouse and scroll.

   CSS :hover can't be triggered by synthetic events. Elements under the fake cursor get the class
   `is-hover`, so style hover states as `.thing:is(:hover, .is-hover)`.

   API (all async, all no-ops when autoplay is off):
     Autoplay.enabled                 true when ?autoplay=1
     Autoplay.wait(ms)
     Autoplay.moveTo(x, y, ms = 800, ease = 'inOut')    x/y in viewport px; numbers 0..1 mean fractions of the viewport
     Autoplay.path([[x,y],...], ms)                      smooth Catmull-Rom path through the points
     Autoplay.hoverEl(selector, ms = 700, {dx, dy})      move to the center of an element (+ offset)
     Autoplay.down() / Autoplay.up() / Autoplay.click()
     Autoplay.drag([[x,y],...], ms)                      down, path, up
     Autoplay.scrollTo(y, ms = 1200)                     uses window.lenis if present; y can be a selector
     Autoplay.wheel(deltaY, steps = 10, ms = 600)        synthetic wheel events (for wheel-driven effects)
     Autoplay.key(key)
     Autoplay.loop(async () => {...}, {reset})           run the showcase forever
     Autoplay.cursor(show = true)
*/
(function () {
  const params = new URLSearchParams(location.search);
  const enabled = params.get('autoplay') === '1';
  let cx = innerWidth / 2, cy = innerHeight / 2, isDown = false;
  let chain = [];
  let cursorEl = null;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const px = (v, total) => (v >= 0 && v <= 1 && !Number.isInteger(v) ? v * total : v);
  const eases = {
    linear: (t) => t,
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
  };

  function ensureCursor() {
    if (cursorEl || !enabled) return;
    cursorEl = document.createElement('div');
    cursorEl.setAttribute('aria-hidden', 'true');
    cursorEl.style.cssText = [
      'position:fixed', 'left:0', 'top:0', 'width:22px', 'height:22px', 'margin:-11px 0 0 -11px',
      'border-radius:50%', 'border:2px solid #fff', 'background:rgba(255,255,255,.25)',
      'box-shadow:0 0 0 1px rgba(0,0,0,.35), 0 2px 10px rgba(0,0,0,.25)',
      'z-index:2147483647', 'pointer-events:none', 'transition:transform .15s, background .15s',
    ].join(';');
    document.body.appendChild(cursorEl);
    place();
  }
  function place() {
    if (cursorEl) cursorEl.style.transform = `translate(${cx}px, ${cy}px) scale(${isDown ? 0.75 : 1})`;
  }

  function ancestors(el) {
    const out = [];
    while (el && el.nodeType === 1) { out.push(el); el = el.parentElement; }
    return out;
  }
  function fire(target, type, extra = {}) {
    if (!target) return;
    const base = { bubbles: true, cancelable: true, composed: true, clientX: cx, clientY: cy, screenX: cx, screenY: cy,
      pageX: cx + scrollX, pageY: cy + scrollY, buttons: isDown ? 1 : 0, button: 0, view: window, ...extra };
    const isPointer = type.startsWith('pointer');
    const Ctor = isPointer && window.PointerEvent ? PointerEvent : MouseEvent;
    const init = isPointer ? { pointerId: 1, pointerType: 'mouse', isPrimary: true, ...base } : base;
    target.dispatchEvent(new Ctor(type, init));
  }
  function updateHover() {
    if (cursorEl) cursorEl.style.display = 'none';
    const el = document.elementFromPoint(cx, cy);
    if (cursorEl) cursorEl.style.display = '';
    const next = ancestors(el);
    const left = chain.filter((n) => !next.includes(n));
    const entered = next.filter((n) => !chain.includes(n));
    if (chain[0] && chain[0] !== next[0]) { fire(chain[0], 'pointerout'); fire(chain[0], 'mouseout'); }
    left.forEach((n) => { n.classList.remove('is-hover'); fire(n, 'pointerleave', { bubbles: false }); fire(n, 'mouseleave', { bubbles: false }); });
    if (next[0] && chain[0] !== next[0]) { fire(next[0], 'pointerover'); fire(next[0], 'mouseover'); }
    entered.reverse().forEach((n) => { n.classList.add('is-hover'); fire(n, 'pointerenter', { bubbles: false }); fire(n, 'mouseenter', { bubbles: false }); });
    chain = next;
    const t = next[0] || document.body;
    fire(t, 'pointermove'); fire(t, 'mousemove');
  }
  function setPos(x, y) { cx = x; cy = y; place(); updateHover(); }

  function animate(ms, ease, step) {
    return new Promise((resolve) => {
      const start = performance.now();
      const fn = eases[ease] || eases.inOut;
      function tick(now) {
        // rAF timestamps can be slightly earlier than performance.now(): clamp to [0, 1]
        const t = Math.max(0, Math.min(1, (now - start) / Math.max(1, ms)));
        step(fn(t));
        if (t < 1) requestAnimationFrame(tick); else resolve();
      }
      requestAnimationFrame(tick);
    });
  }
  function catmull(pts, t) {
    const n = pts.length - 1, f = Math.max(0, Math.min(1, t)) * n, i = Math.max(0, Math.min(n - 1, Math.floor(f))), u = f - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
    const c = (a, b, c2, d) => 0.5 * ((2 * b) + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u);
    return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
  }

  const A = {
    enabled,
    wait: (ms) => (enabled ? sleep(ms) : Promise.resolve()),
    cursor(show = true) { if (!enabled) return; ensureCursor(); cursorEl.style.opacity = show ? '1' : '0'; },
    async moveTo(x, y, ms = 800, ease = 'inOut') {
      if (!enabled) return; ensureCursor();
      const x0 = cx, y0 = cy, x1 = px(x, innerWidth), y1 = px(y, innerHeight);
      await animate(ms, ease, (k) => setPos(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k));
    },
    async path(points, ms = 2000) {
      if (!enabled) return; ensureCursor();
      const pts = [[cx, cy], ...points.map(([x, y]) => [px(x, innerWidth), px(y, innerHeight)])];
      await animate(ms, 'linear', (k) => { const [x, y] = catmull(pts, k); setPos(x, y); });
    },
    async hoverEl(selector, ms = 700, { dx = 0, dy = 0 } = {}) {
      if (!enabled) return;
      const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
      if (!el) return;
      const r = el.getBoundingClientRect();
      await A.moveTo(r.left + r.width / 2 + dx, r.top + r.height / 2 + dy, ms);
    },
    async down() { if (!enabled) return; isDown = true; place(); const t = chain[0] || document.body; fire(t, 'pointerdown'); fire(t, 'mousedown'); },
    async up() { if (!enabled) return; isDown = false; place(); const t = chain[0] || document.body; fire(t, 'pointerup'); fire(t, 'mouseup'); },
    async click() { if (!enabled) return; await A.down(); await sleep(90); await A.up(); const t = chain[0] || document.body; fire(t, 'click'); },
    async drag(points, ms = 1200) { if (!enabled) return; await A.down(); await A.path(points, ms); await A.up(); },
    async scrollTo(y, ms = 1200) {
      if (!enabled) return;
      let target = y;
      if (typeof y === 'string') { const el = document.querySelector(y); target = el ? el.getBoundingClientRect().top + scrollY : 0; }
      if (window.lenis && typeof window.lenis.scrollTo === 'function') {
        window.lenis.scrollTo(target, { duration: ms / 1000, easing: eases.inOut, force: true });
        await sleep(ms + 60);
      } else {
        const y0 = scrollY;
        await animate(ms, 'inOut', (k) => window.scrollTo(0, y0 + (target - y0) * k));
      }
      updateHover();
    },
    async wheel(deltaY, steps = 10, ms = 600) {
      if (!enabled) return;
      for (let i = 0; i < steps; i++) {
        const t = chain[0] || document.body;
        t.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: deltaY / steps, clientX: cx, clientY: cy }));
        await sleep(ms / steps);
      }
    },
    async key(key) {
      if (!enabled) return;
      document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      document.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
    },
    async loop(fn, { reset } = {}) {
      if (!enabled) return;
      ensureCursor();
      // eslint-disable-next-line no-constant-condition
      while (true) {
        if (reset) await reset();
        await fn();
      }
    },
  };
  window.Autoplay = A;
  if (enabled) {
    document.documentElement.classList.add('is-autoplay');
    if (document.body) ensureCursor(); else addEventListener('DOMContentLoaded', ensureCursor);
  }
})();
