/* Liquid Glass Kit: the motion. No libraries, no build step.
   Load it with: <script src="glass.js" defer></script>
   Everything here is optional. Without it the page still shows all of its content. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = v => Math.min(1, Math.max(0, v));
  root.classList.add('g-js');

  /* ---------- Bar: phone menu, darker once you scroll ---------- */
  const nav = document.querySelector('.g-nav'), sheet = document.querySelector('.g-sheet'), menu = document.querySelector('.g-nav__menu');
  if (sheet && menu) {
    const set = open => { sheet.hidden = !open; menu.setAttribute('aria-expanded', open); };
    menu.addEventListener('click', () => set(sheet.hidden));
    sheet.addEventListener('click', e => { if (e.target.closest('a,button')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  /* ---------- Pop-ups: <button data-g-open="#id">, a click outside closes ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-g-open]');
    if (b) document.querySelector(b.dataset.gOpen).showModal();
    else if (e.target.matches('dialog.g-dialog')) {
      const r = e.target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
    }
  });

  /* ---------- Big names: measure the words once, so any name fills the width and is never cut off ---------- */
  const ratio = (el, text) => {
    const p = document.createElement('span'), c = getComputedStyle(el);
    p.textContent = c.textTransform === 'uppercase' ? text.toUpperCase() : text;
    p.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${c.fontStyle} ${c.fontWeight} 100px ${c.fontFamily};letter-spacing:${parseFloat(c.letterSpacing) / parseFloat(c.fontSize)}em`;
    document.body.append(p);
    const w = p.getBoundingClientRect().width / 100;
    p.remove();
    return w + 0.12; // room for the slant of the last letter
  };
  const names = $$('.g-name__t, .g-mark span').map(el => ({ el, text: el.textContent.trim() }));
  const fit = () => names.forEach(({ el, text }) => {
    el.style.setProperty('--fit', ratio(el, text).toFixed(3));
    el.style.setProperty('--fit-word', Math.max(...text.split(/\s+/).map(w => ratio(el, w))).toFixed(3));
  });
  fit();
  document.fonts?.ready.then(fit);

  // Letters of the top name get their own box, for the rise, the shine and the ripple
  const letters = [];
  $$('.g-name__t').forEach(el => {
    const text = el.textContent.trim();
    const read = document.createElement('span');
    read.textContent = text;
    read.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
    el.textContent = '';
    text.split(/\s+/).forEach((word, k, all) => {
      const w = document.createElement('span');
      w.className = k === all.length - 1 ? 'w is-tone' : 'w';
      w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const s = document.createElement('span');
        s.textContent = ch;
        s.style.setProperty('--i', letters.length);
        letters.push(s);
        w.append(s);
      }
      el.append(k ? ' ' : '', w);
    });
    el.append(read);
  });
  const ripple = dir => {
    if (!reduce) letters.forEach((s, i) => s.animate([{ translate: '0 0' }, { translate: '0 -5%' }, { translate: '0 0' }], { duration: 600, delay: (dir > 0 ? i : letters.length - 1 - i) * 22, easing: 'ease-in-out' }));
  };

  /* ---------- Headings rise word by word: data-g-split ---------- */
  $$('[data-g-split]').forEach(h => {
    let i = 0;
    [h, ...$$('.g-tone', h)].flatMap(el => [...el.childNodes]).filter(n => n.nodeType === 3 && n.data.trim()).forEach(n => {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).filter(Boolean).forEach(word => {
        if (!word.trim()) return frag.append(' ');
        const w = document.createElement('span'), s = document.createElement('span');
        w.className = 'w';
        s.textContent = word;
        s.style.setProperty('--i', i++);
        w.append(s);
        frag.append(w);
      });
      n.replaceWith(frag);
    });
  });

  /* ---------- Rise in, strictly one at a time, top to bottom: data-g-in ---------- */
  let turn = 0;
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    const now = Date.now(), wait = Math.max(0, turn - now);
    turn = now + wait + 120;
    setTimeout(() => e.target.classList.add('in'), wait);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-g-in], [data-g-split]').forEach(el => reduce ? el.classList.add('in') : seen.observe(el));

  /* ---------- Words that light up: data-g-scrub ---------- */
  const scrubs = $$('[data-g-scrub]').map(el => {
    const words = el.textContent.trim().split(/\s+/).map(t => Object.assign(document.createElement('span'), { textContent: t }));
    el.textContent = '';
    words.forEach((w, i) => el.append(i ? ' ' : '', w));
    return { el, words };
  });

  /* ---------- Moving row: the items are copied once so the loop has no gap ---------- */
  $$('[data-g-marquee]').forEach(m => {
    if (reduce) return;
    const track = m.querySelector('.g-marquee__track');
    [...track.children].forEach(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.append(c); });
    // big words: a second, colored row runs exactly on top and only shows in the middle
    if (m.matches('.g-marquee--words')) {
      const lit = document.createElement('div');
      lit.className = 'g-marquee__lit';
      lit.setAttribute('aria-hidden', 'true');
      lit.append(track.cloneNode(true));
      m.append(lit);
    }
    m.classList.add('is-moving');
  });

  /* ---------- Shows: the section stays put, its steps take turns ---------- */
  const tall = matchMedia('(min-height: 480px)');
  const shows = reduce ? [] : $$('[data-g-show]').map(sec => {
    const pin = sec.querySelector('.g-show__pin'), steps = $$('.g-step', sec), last = steps.length - 1;
    let at = null;
    const top = () => sec.getBoundingClientRect().top + scrollY;
    const travel = () => sec.offsetHeight - pin.offsetHeight;
    const spot = i => top() + (last ? travel() * i / last : 0);
    const dots = document.createElement('ol');
    dots.className = 'g-dots';
    const marks = steps.map((s, i) => {
      const li = document.createElement('li'), b = document.createElement('button'), mark = document.createElement('i');
      b.type = 'button';
      b.setAttribute('aria-label', s.querySelector('h2,h3')?.textContent || `Step ${i + 1}`);
      b.addEventListener('click', () => scrollTo({ top: spot(i), behavior: 'smooth' }));
      li.append(b);
      dots.append(li);
      mark.className = 'g-stop';
      mark.style.top = `calc(${i} * 70svh)`;
      return mark;
    });
    if (last) { (sec.matches('.g-show--pairs') && sec.querySelector('.g-head') || pin).append(dots); sec.append(...marks); }
    sec.style.setProperty('--n', last);

    const place = () => {
      if (!tall.matches) return;
      const r = sec.getBoundingClientRect();
      // a section further down waits until it is well in view, so nobody misses the first entrance
      const k = r.top > innerHeight * 0.55 ? -1 : last && travel() > 0 ? Math.round(clamp(-r.top / travel()) * last) : 0;
      if (k === at) return;
      if (at !== null && at > -1 && k > -1 && sec.querySelector('.g-name')) ripple(k > at ? 1 : -1);
      steps.forEach((s, i) => {
        s.classList.toggle('on', i === k);
        s.classList.toggle('out', i === at && k > -1);
        s.classList.toggle('past', i < k);
        s.inert = i !== k;
      });
      [...dots.children].forEach((d, i) => d.firstChild.setAttribute('aria-current', i === k));
      at = k;
    };
    const mode = () => {
      sec.classList.toggle('is-pinned', tall.matches);
      at = null;
      if (!tall.matches) steps.forEach(s => { s.inert = false; });
      place();
    };
    tall.addEventListener('change', mode);
    mode();

    // Phones: a swipe of any length is one step. Past the first or last step it is the phone's own scroll again
    let from = null, busy = 0;
    if (last) {
      sec.addEventListener('touchstart', e => {
        const r = sec.getBoundingClientRect();
        from = tall.matches && e.touches.length === 1 && r.top <= 1 && r.bottom >= pin.offsetHeight - 1 ? e.touches[0].clientY : null;
      }, { passive: true });
      sec.addEventListener('touchmove', e => {
        if (from === null) return;
        const dy = from - e.touches[0].clientY;
        if (e.touches.length > 1 || (Date.now() > busy && (dy > 0 ? at === last : dy < 0 && at === 0))) { from = null; return; }
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      sec.addEventListener('touchend', e => {
        if (from === null) return;
        const dy = from - e.changedTouches[0].clientY, k = at + (dy > 0 ? 1 : -1);
        from = null;
        if (Math.abs(dy) < 30 || Date.now() < busy || k < 0 || k > last) return;
        busy = Date.now() + 450;
        scrollTo({ top: spot(k), behavior: 'smooth' });
      }, { passive: true });
    }
    return { place, stops: () => tall.matches && last ? steps.map((_, i) => spot(i)) : [] };
  });
  // A hard flick that starts outside a show stops at its first mark instead of flying past
  if (coarse && shows.length) root.style.scrollSnapType = 'y proximity';

  /* Mouse wheel and touchpad: inside a show, one push is one step. Everywhere else the page scrolls as usual.
     The whole page has to go through here, because browsers won't hand over a scroll that began outside the section.
     To turn this off: <html data-g-wheel="off"> */
  if (shows.length && !coarse && root.dataset.gWheel !== 'off') {
    let goal = null, pos = 0, then = 0, pace = 90, lock = 0, lastT = 0, lastSize = 0, held = false;
    const glide = now => {
      if (goal === null) return;
      pos += (goal - pos) * (1 - Math.exp(-Math.min(50, now - then) / pace));
      then = now;
      if (Math.abs(goal - pos) < 0.6) pos = goal;
      scrollTo({ top: pos, behavior: 'instant' });
      if (pos === goal) goal = null; else requestAnimationFrame(glide);
    };
    ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { goal = null; }, { passive: true }));
    addEventListener('wheel', e => {
      if (e.defaultPrevented || !e.cancelable || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || document.querySelector('dialog[open]')) return;
      // boxes with their own scroll keep it
      for (let n = e.target; n && n !== document.body && n !== root; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return;
      e.preventDefault();
      // the event's own clock, so a busy moment on the page never looks like a pause
      const now = e.timeStamp, d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1), size = Math.abs(d);
      // a mouse sends whole clicks; a touchpad sends a stream that fades out, so there a new push is a pause or a jump in size
      const click = !!e.deltaMode || (e.wheelDeltaY && e.wheelDeltaY % 120 === 0);
      const fresh = click || now - lastT > 150 || size > lastSize * 1.5 + 8;
      lastT = now;
      lastSize = size;
      if (now < lock || (held && !fresh)) return;
      held = false;
      const y = goal === null ? scrollY : goal;
      let to = y + d, step = false, inside = false;
      for (const { stops } of shows) {
        const s = stops(), ahead = s.filter(v => d > 0 ? v > y + 2 : v < y - 2);
        if (!ahead.length) continue;
        const a = s[0], b = s[s.length - 1];
        if (y >= a - 2 && y <= b + 2) { to = d > 0 ? ahead[0] : ahead[ahead.length - 1]; inside = true; }
        else if (d > 0 ? to >= a : to <= b) to = d > 0 ? a : b;
        else continue;
        step = true;
        break;
      }
      if (step) { lock = now + 600; held = true; }
      // the section stays put between its stops, so jump there and let the pictures do the moving
      if (inside) { goal = null; scrollTo({ top: to, behavior: 'instant' }); return; }
      if (goal === null) { pos = scrollY; then = performance.now(); requestAnimationFrame(glide); }
      pace = step || click ? 90 : 25;
      goal = Math.max(0, Math.min(root.scrollHeight - innerHeight, to));
    }, { passive: false });
  }

  /* ---------- Everything that follows the scroll ---------- */
  const lines = $$('[data-g-line]'), bar = document.querySelector('.g-progress'), markNames = $$('[data-g-mark] span'), photos = $$('.g-tile > :first-child');
  const fill = (el, v) => el.style.setProperty('--fill', (reduce ? 1 : clamp(v)).toFixed(3));
  const onScroll = () => {
    nav?.classList.toggle('is-scrolled', scrollY > 30);
    bar?.style.setProperty('--fill', clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
    shows.forEach(s => s.place());
    scrubs.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect(), n = reduce ? words.length : Math.round(clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)) * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    });
    lines.forEach(el => fill(el, (innerHeight * 0.95 - el.getBoundingClientRect().top) / (innerHeight * 0.5)));
    // full exactly when the page ends, on every screen size
    markNames.forEach(el => { const top = el.getBoundingClientRect().top + scrollY; fill(el, (scrollY + innerHeight - top) / (root.scrollHeight - top - 2)); });
    if (!reduce) photos.forEach(p => {
      const r = p.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) p.style.translate = `0 ${((r.top + r.height / 2 - innerHeight / 2) * -0.05).toFixed(1)}px`;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Mouse only: a soft light follows it, data-g-magnet buttons lean toward it, g-lit cards glow under it ---------- */
  if (fine && !reduce) {
    const light = document.createElement('div');
    light.className = 'g-cursor';
    document.body.append(light);
    let x = null, y = 0, tx = 0, ty = 0, raf = 0;
    const follow = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      light.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(follow) : 0;
    };
    addEventListener('pointermove', e => {
      tx = e.clientX;
      ty = e.clientY;
      if (x === null) { x = tx; y = ty; }
      raf ||= requestAnimationFrame(follow);
      const b = e.target.closest?.('[data-g-magnet]'), c = e.target.closest?.('.g-lit');
      if (b) {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px)`;
      }
      if (c) {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', `${e.clientX - r.left}px`);
        c.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    }, { passive: true });
    document.addEventListener('pointerout', e => {
      const b = e.target.closest?.('[data-g-magnet]');
      if (b && !b.contains(e.relatedTarget)) b.style.transform = '';
    });
  }

  /* ---------- Drawn parts: they only run while they are on screen ---------- */
  // Any CSS color works: paint one dot with it and read the dot back
  const rgb = (el, name) => {
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    c.fillStyle = getComputedStyle(el).getPropertyValue(name).trim();
    c.fillRect(0, 0, 1, 1);
    return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const mix = (a, b, f) => a.map((v, k) => Math.round(v + (b[k] - v) * f));
  const live = (cv, sharp, make) => {
    const ctx = cv.getContext('2d'), part = make(ctx), step = cv.closest('.g-step');
    let w = 0, h = 0, inView = true, running = false;
    const paint = () => part.paint(['--g-brand', '--g-hot', '--g-second'].map(n => rgb(cv, n)), w);
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, sharp);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * d);
      cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      paint();
    };
    const draw = ms => { if (w && h) { ctx.clearRect(0, 0, w, h); part.draw(ms / 1000, w, h); } };
    const loop = ms => {
      if (!inView || document.hidden) { running = false; return; }
      // a step that is not showing costs nothing
      if (!step || step.matches('.on,.out') || !step.closest('.is-pinned')) draw(ms);
      requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduce) draw(0);
      else if (!running && inView) { running = true; requestAnimationFrame(loop); }
    };
    size();
    start();
    new ResizeObserver(() => { size(); draw(reduce ? 0 : performance.now()); }).observe(cv);
    document.addEventListener('visibilitychange', start);
    new IntersectionObserver(e => { inView = e[e.length - 1].isIntersecting; start(); }).observe(cv);
    return () => { paint(); if (reduce) draw(0); };
  };

  /* Glowing line waves, from your second light to your brightest color: <canvas data-g-wave> */
  const wave = ctx => {
    let n = 44, colors = [];
    return {
      paint([brand, hot, second], w) {
        n = w < 700 ? 28 : 44; // fewer lines on phones, to stay smooth
        colors = Array.from({ length: n }, (_, i) => {
          const f = i / (n - 1), c = f < 0.5 ? mix(second, brand, f * 2) : mix(brand, hot, f * 2 - 1);
          return `rgba(${c},${(0.12 + 0.42 * Math.sin(Math.PI * f)).toFixed(3)})`;
        });
      },
      draw(sec, w, h) {
        const t = sec * 0.35 + scrollY / innerHeight * 0.6;
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < n; i++) {
          const f = i / (n - 1);
          ctx.strokeStyle = colors[i];
          ctx.beginPath();
          for (let x = 0; x <= w + 8; x += 8) {
            const u = x / w, bell = Math.sin(Math.PI * Math.min(u, 1));
            ctx.lineTo(x, h * 0.62 + (f - 0.5) * h * 0.55 * (0.25 + 0.75 * bell) * Math.cos(u * 3 + t * 0.6) + Math.sin(u * 7 + t + f * 2.4) * h * 0.07 * bell);
          }
          ctx.stroke();
        }
      }
    };
  };

  /* A turning glass globe with small glass balls going around it: <canvas data-g-globe> */
  const globe = ctx => {
    let brand, hot, second;
    const TAU = Math.PI * 2, lean = 0.42, tilt = -0.36;
    const ball = (x, y, r, glow) => {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.35, `rgba(${hot},.85)`);
      g.addColorStop(1, `rgba(${mix(brand, second, 0.5)},.55)`);
      ctx.shadowColor = `rgba(${brand},.9)`;
      ctx.shadowBlur = glow;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
    };
    return {
      paint(c) { [brand, hot, second] = c; },
      draw(sec, w, h) {
        const R = Math.min(w * 0.3, h * 0.43), cx = w / 2, cy = h / 2, spin = sec * 0.22;
        // one point on the globe, leaning toward you
        const at = (lat, lon, k = R) => {
          const x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon);
          return [cx + x * k, cy - (y * Math.cos(lean) - z * Math.sin(lean)) * k, y * Math.sin(lean) + z * Math.cos(lean)];
        };
        const rings = front => {
          [[1.34, 0.36, 3, 0.5], [1.58, 0.44, 2, -0.34]].forEach(([k, flat, count, speed], ring) => {
            const spot = a => {
              const x = Math.cos(a) * R * k, y = Math.sin(a) * R * k * flat, s = ring ? -tilt : tilt;
              return [cx + x * Math.cos(s) - y * Math.sin(s), cy + x * Math.sin(s) + y * Math.cos(s)];
            };
            ctx.strokeStyle = `rgba(${hot},${front ? 0.42 : 0.16})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i <= 48; i++) ctx.lineTo(...spot((front ? 0 : Math.PI) + Math.PI * i / 48));
            ctx.stroke();
            for (let i = 0; i < count; i++) {
              const a = ((sec * speed + i * TAU / count + ring) % TAU + TAU) % TAU;
              if (a < Math.PI === front) ball(...spot(a), R * (ring ? 0.045 : 0.065) * (1 + 0.25 * Math.sin(a)), 16);
            }
          });
        };
        rings(false);
        const body = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.45, R * 0.05, cx, cy, R);
        body.addColorStop(0, `rgba(${mix(second, hot, 0.45)},.95)`);
        body.addColorStop(0.45, `rgba(${mix(second, brand, 0.25)},.86)`);
        body.addColorStop(0.86, `rgba(${mix(second, [4, 6, 14], 0.62)},.94)`);
        body.addColorStop(1, `rgba(${mix(second, brand, 0.7)},.95)`);
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.fill();
        // lines around and across, bright in front and faint behind
        const lines = [];
        for (let i = 0; i < 12; i++) lines.push(k => [-Math.PI / 2 + Math.PI * k, i * TAU / 12 + spin]);
        for (let i = -2; i <= 2; i++) lines.push(k => [i * 0.5, k * TAU]);
        lines.forEach(line => [false, true].forEach(front => {
          ctx.strokeStyle = `rgba(${hot},${front ? 0.5 : 0.12})`;
          ctx.lineWidth = front ? 1.2 : 0.8;
          ctx.beginPath();
          let pen = false;
          for (let i = 0; i <= 56; i++) {
            const [x, y, z] = at(...line(i / 56));
            if (z >= 0 !== front) { pen = false; continue; }
            if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y);
            pen = true;
          }
          ctx.stroke();
        }));
        // the glass: a bright rim, strong at the top left, and a soft window of light
        const rim = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        rim.addColorStop(0, 'rgba(255,255,255,.95)');
        rim.addColorStop(0.45, 'rgba(255,255,255,.1)');
        rim.addColorStop(1, `rgba(${hot},.75)`);
        ctx.strokeStyle = rim;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.stroke();
        ctx.save();
        ctx.translate(cx - R * 0.36, cy - R * 0.56);
        ctx.rotate(-0.55);
        ctx.scale(1, 0.46);
        const shine = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.46);
        shine.addColorStop(0, 'rgba(255,255,255,.62)');
        shine.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = shine;
        ctx.fillRect(-R / 2, -R / 2, R, R);
        ctx.restore();
        rings(true);
      }
    };
  };
  const drawn = [...$$('canvas[data-g-wave]').map(cv => live(cv, 1.5, wave)), ...$$('canvas[data-g-globe]').map(cv => live(cv, 2, globe))];

  // Call this after changing the colors from a script, so the waves and the globe follow
  window.LiquidGlass = { recolor: () => drawn.forEach(f => f()) };
})();
