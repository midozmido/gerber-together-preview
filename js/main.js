/* Gerber Together — موقع متعدد الصفحات: كل جزء بيشتغل بس لو القسم بتاعه موجود في الصفحة (GSAP + ScrollTrigger) */
(() => {
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const has = (...s) => s.every((x) => !!document.querySelector(x));
  const root = document.documentElement;
  const q = new URLSearchParams(location.search);
  // للفحص والتصوير: ?flat=1 صفحة ثابتة، ?intro=ثواني، ?scroll=0..1
  const flat = q.has('flat');
  if (flat) root.classList.add('flat');
  const seekIntro = q.has('intro') ? +q.get('intro') : null;
  const seekScroll = q.has('scroll') ? +q.get('scroll') : null;
  const still = flat || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 600px)').matches;
  const hdr = $('#hdr'), hero = $('#hero'), fig = $('.fig'), pen = $('.pen');
  const st = $('#st'), pc = $('#pc');
  const wa = $('.wa'), pre = $('#pre'), veil = $('#veil');

  /* ================= الهيدر والمنيو ================= */
  // شفاف فوق الهيرو، زجاجي بعد كده، وبيستخبى وانت نازل ويرجع أول ما تطلع
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle('top', y < 30);
    if (!root.classList.contains('menu-open')) {
      if (y > 420 && y > lastY + 6) hdr.classList.add('hide');
      else if (y < lastY - 6 || y < 420) hdr.classList.toggle('hide', false);
    }
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const prog = $('.hdr-prog');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => (prog.style.transform = `scaleX(${s.progress})`) });

  const menu = $('#menu'), burger = $('#burger');
  const menuTl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
    .to(menu, { autoAlpha: 1, duration: 0.25 }, 0)
    .from('.menu nav a', { x: 40, autoAlpha: 0, duration: 0.55, stagger: 0.06 }, 0.06)
    .from('.menu-foot > *', { y: 16, autoAlpha: 0, duration: 0.4, stagger: 0.06 }, 0.26);
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    if (open) hdr.classList.toggle('hide', false);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    menu.setAttribute('aria-hidden', !open);
    open ? menuTl.timeScale(1).play() : menuTl.timeScale(1.8).reverse();
  };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
  matchMedia('(min-width: 1025px)').addEventListener('change', (e) => e.matches && setMenu(false));

  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const t = id.length > 1 && $(id);
    if (!t) return;
    e.preventDefault();
    setMenu(false);
    const top = id === '#hero' ? 0 : t.getBoundingClientRect().top + scrollY - hdr.offsetHeight + 1;
    scrollTo({ top, behavior: still ? 'auto' : 'smooth' });
  }));

  // مؤشر دهبي بيتزحلق تحت الرابط النشط، ويتبع الماوس
  const nav = $('.nav'), ind = $('.nav-ind'), links = $$('.nav > a, .nav > .nav-dd > a');
  let indReady = false;
  const moveInd = (a) => {
    if (!a) { ind.style.opacity = 0; return; }
    const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
    // أول مرة: المؤشر يظهر مكانه على طول من غير ما يتزحلق من الطرف
    if (!indReady) { ind.style.transition = 'none'; }
    ind.style.left = r.left - n.left + 'px'; ind.style.width = r.width + 'px'; ind.style.opacity = 1;
    if (!indReady) { void ind.offsetWidth; ind.style.transition = ''; indReady = true; }
  };
  moveInd(links.find((l) => l.classList.contains('on')));
  const activeLink = () => links.find((l) => l.classList.contains('on'));
  links.forEach((l) => l.addEventListener('mouseenter', () => moveInd(l)));
  nav.addEventListener('mouseleave', () => moveInd(activeLink()));
  addEventListener('resize', () => moveInd(activeLink()));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => moveInd(activeLink()));
  addEventListener('load', () => moveInd(activeLink()));
  $$('main section[id]').forEach((sec) => ScrollTrigger.create({
    trigger: sec, start: 'top 50%', end: 'bottom 50%',
    onToggle: (self) => { links.forEach((l) => { if (l.getAttribute('href') === '#' + sec.id) l.classList.toggle('on', self.isActive); }); moveInd(activeLink()); },
  }));

  /* ================= الفيديوهات: تحميل وتشغيل عند الظهور ================= */
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '200px 0px' });
  $$('video[data-src]').forEach((v) => vio.observe(v));

  /* ================= الخدمات: قائمة تفاعلية ================= */
  const svc = $('#svc');
  if (svc) {
  const items = $$('.svc-item'), simgs = $$('.svc-stage img'), scount = $('.svc-count b');
  let cur = 0, timer = null;
  const wide = matchMedia('(min-width: 1025px)');
  const setSvc = (i) => {
    cur = (i + items.length) % items.length;
    items.forEach((it, k) => it.classList.toggle('on', k === cur));
    simgs.forEach((im, k) => im.classList.toggle('on', k === cur));
    scount.textContent = String(cur + 1).padStart(2, '0');
  };
  const play = () => { clearInterval(timer); svc.classList.remove('auto'); if (still || !wide.matches) return; void svc.offsetWidth; svc.classList.add('auto'); timer = setInterval(() => setSvc(cur + 1), 6000); };
  const stop = () => { clearInterval(timer); svc.classList.remove('auto'); };
  let refreshT;
  const softRefresh = () => { clearTimeout(refreshT); refreshT = setTimeout(() => ScrollTrigger.refresh(), 600); };
  items.forEach((it, i) => {
    $('button', it).addEventListener('click', () => { setSvc(i); play(); if (!wide.matches) softRefresh(); });
    it.addEventListener('mouseenter', () => { if (wide.matches && i !== cur) { setSvc(i); play(); } });
  });
  // التبديل التلقائي بيشتغل بس والقسم ظاهر
  ScrollTrigger.create({ trigger: svc, start: 'top 80%', end: 'bottom 20%', onToggle: (self) => (self.isActive ? play() : stop()) });
  wide.addEventListener('change', () => (wide.matches ? play() : stop()));
  }

  /* ================= الشرايط المتحركة (RTL: الزيادة ناحية الشمال) ================= */
  const loops = [];
  const loop = (track, dir, speed) => {
    track.innerHTML += track.innerHTML;
    const make = () => {
      const w = track.scrollWidth / 2;
      if (!w) return;
      const p = track._tw ? track._tw.progress() : 0;
      track._tw && track._tw.kill();
      track._tw = (dir > 0 ? gsap.fromTo(track, { x: 0 }, { x: w, duration: w / speed, ease: 'none', repeat: -1 })
                           : gsap.fromTo(track, { x: w }, { x: 0, duration: w / speed, ease: 'none', repeat: -1 })).progress(p);
    };
    make(); loops.push({ track, make });
  };
  if (!still) {
    $('.bigmq-track') && loop($('.bigmq-track'), 1, 60);
    $('.mq-track') && loop($('.mq-track'), -1, 42);
    addEventListener('load', () => loops.forEach((l) => l.make()));
    document.fonts && document.fonts.ready.then(() => loops.forEach((l) => l.make()));
    ScrollTrigger.create({ onUpdate: (self) => {
      const v = 1 + Math.min(3.5, Math.abs(self.getVelocity()) / 800);
      loops.forEach((l) => l.track._tw && gsap.to(l.track._tw, { timeScale: v, duration: 0.2, overwrite: true, onComplete: () => gsap.to(l.track._tw, { timeScale: 1, duration: 0.9 }) }));
    } });
  }

  /* ================= الهيرو ================= */
  // نقطة الضوء اللي بترسم: إحداثياتها بمقاس الرسمة 1040×694
  let renderPen = () => {}, intro = null;
  if (fig) {
  const P = { x: 1100, y: -40, o: 0 };
  renderPen = () => { const s = fig.clientWidth / 1040; gsap.set(pen, { x: P.x * s - 6, y: P.y * s - 6, opacity: P.o }); };

  const strokes = $$('#inkmask path');
  strokes.forEach((p) => { p._L = p.getTotalLength(); p.style.strokeDasharray = p._L; p.style.strokeDashoffset = p._L; });
  const total = strokes.reduce((a, p) => a + p._L, 0);
  const lbls = $$('.lbl');
  lbls.forEach((t) => (t.style.transform = 'none'));
  gsap.set(lbls, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
  gsap.set('.call path', { strokeDashoffset: 1 });
  gsap.set('.call circle', { scale: 0, transformOrigin: '50% 50%' });

  const nums = $$('.hstats .n'), counter = { v: 0 };
  const renderCount = () => nums.forEach((n) => (n.textContent = (n.dataset.pre || '') + Math.round(n.dataset.v * counter.v) + (n.dataset.suf || '')));

  // الرسم
  const DRAW = 2.6;
  const draw = gsap.timeline();
  const first = strokes[0].getPointAtLength(0);
  draw.to(P, { o: 1, x: first.x, y: first.y, duration: 0.4, ease: 'power2.out', onUpdate: renderPen });
  let done = 0;
  strokes.forEach((p) => {
    const a = p.getPointAtLength(0), o = { v: 0 }, base = done;
    draw
      .to(P, { x: a.x, y: a.y, duration: 0.08, ease: 'power2.inOut', onUpdate: renderPen })
      .to(o, {
        v: 1, duration: Math.max(0.13, (DRAW * p._L) / total), ease: 'sine.inOut',
        onUpdate() {
          p.style.strokeDashoffset = p._L * (1 - o.v);
          const pt = p.getPointAtLength(p._L * o.v);
          P.x = pt.x; P.y = pt.y; renderPen();
          pc.textContent = Math.round(((base + p._L * o.v) / total) * 100) + '%';
        },
      });
    done += p._L;
  });
  draw.addLabel('drawn');
  draw.to('.mfull', { opacity: 1, duration: 0.35, ease: 'none' }, 'drawn');
  draw.to(P, { o: 0, duration: 0.4, ease: 'power2.in', onUpdate: renderPen }, 'drawn');

  // المقدمة: النص والأزرار بيظهروا بدري والرسم شغال جنبهم
  const T = 0.9, D = T + draw.labels.drawn;
  intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  intro
    .from('.hdr-in', { y: -30, autoAlpha: 0, duration: 0.9 }, 0)
    .from('.hero-bg .grid, .hero-bg .glow', { autoAlpha: 0, duration: 1.4, ease: 'none' }, 0)
    .from('.pc', { autoAlpha: 0, scale: 0.8, duration: 1.4, stagger: 0.2 }, 0.4)
    .from('h1 .in', { yPercent: 120, duration: 1, stagger: 0.14 }, 0.4)
    .from('.tagline', { autoAlpha: 0, x: 30, duration: 0.8 }, 0.75)
    .from('.sub', { autoAlpha: 0, y: 18, duration: 0.8 }, 0.9)
    .from('.cta-row .btn', { autoAlpha: 0, y: 18, duration: 0.6, stagger: 0.1 }, 1.1)
    .from('.trust li', { autoAlpha: 0, y: 22, duration: 0.6, stagger: 0.07 }, 1.2)
    .from('.dstat', { autoAlpha: 0, duration: 0.5 }, T)
    .add(draw, T)
    .call(() => { st.textContent = 'جاري الطباعة'; pc.textContent = '0%'; }, null, D);

  // مشهد السكرول: خط المسح بيحوّل الرسمة لصورة حقيقية
  const buildReveal = () => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl.to('.scan', { opacity: 1, duration: 0.04 }, 0)
      .to(fig, { '--hx': '104%', '--photo': '120%', duration: 0.6, ease: 'power1.inOut' }, 0.02)
      .to('.floor', { opacity: 1, duration: 0.4 }, 0.15)
      .to('.inked', { opacity: 0, duration: 0.3 }, 0.34)
      .to('.scan', { opacity: 0, duration: 0.05 }, 0.62)
      .to('.call path', { strokeDashoffset: 0, duration: 0.16, stagger: 0.04, ease: 'power1.out' }, 0.62)
      .to('.call circle', { scale: 1, duration: 0.1, stagger: 0.04, ease: 'back.out(3)' }, 0.62)
      .to(lbls, { autoAlpha: 1, duration: 0.12, stagger: 0.04 }, 0.72)
      .to(fig, { scale: 1.04, duration: 0.25, ease: 'power1.inOut' }, 0.75)
      .to('.dstat', { autoAlpha: 0, duration: 0.12 }, 0.88);
    // حالة الطباعة تحت الماكينة بتمشي مع خط المسح
    tl.eventCallback('onUpdate', () => {
      if (intro.progress() < 1) return;
      const p = tl.progress();
      if (p < 0.62) { st.textContent = 'جاري الطباعة'; pc.textContent = Math.round((p / 0.62) * 100) + '%'; }
      else { st.textContent = 'جاهزة للإنتاج'; pc.textContent = '✓'; }
    });
    return tl;
  };

  // الهيرو بيكمّل لوحده: رسم ← خط مسح ← الصورة الحقيقية، من غير سكرول ومن غير تثبيت
  const reveal = buildReveal();
  const playReveal = () => gsap.to(reveal, { progress: 1, duration: 3.2, ease: 'power1.inOut', delay: 0.25 });
  if (still) reveal.progress(1, false);
  else if (seekScroll !== null) reveal.progress(seekScroll, false);
  else if (seekIntro === null) intro.eventCallback('onComplete', playReveal);

  // عمق: الطبقات بتتحرك مع الماوس على الديسكتوب
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1025px) and (pointer: fine)', () => {
    if (still) return;
    const layers = $$('[data-depth]', hero).map((el) => ({
      d: +el.dataset.depth,
      x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3.out' }),
    }));
    const move = (e) => { const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; layers.forEach((l) => { l.x(-nx * 44 * l.d); l.y(-ny * 30 * l.d); }); };
    hero.addEventListener('mousemove', move);
    return () => hero.removeEventListener('mousemove', move);
  });
  }

  const waIn = () => {
    gsap.from('.wa', { scale: 0, autoAlpha: 0, duration: 0.7, delay: 1.2, ease: 'back.out(2)', transformOrigin: '30px 50%' });
    gsap.delayedCall(2, () => wa.classList.add('open'));
    gsap.delayedCall(7, () => wa.classList.remove('open'));
  };
  const innerStart = () => {
    if (veil && veil.classList.contains('in')) {
      if (still) { veil.classList.remove('in'); gsap.set(veil, { autoAlpha: 0 }); }
      else gsap.to(veil, { autoAlpha: 0, duration: 0.7, ease: 'power2.inOut', onComplete: () => veil.classList.remove('in') });
    }
    if (still) return;
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hdr-in', { y: -30, autoAlpha: 0, duration: 0.8 }, 0.1)
      .from('.phero-bg', { scale: 1.12, duration: 1.8, ease: 'power2.out' }, 0)
      .from('.phero h1 .in', { yPercent: 115, duration: 1, stagger: 0.12 }, 0.3)
      .from('.phero [data-in]', { y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.45)
      .from('.ph-facts li', { y: 26, autoAlpha: 0, duration: 0.7, stagger: 0.07 }, 0.75);
    waIn();
  };
  const start = () => {
    if (!fig) return innerStart();
    gsap.set(hero, { visibility: 'visible' });
    renderPen();
    if (still || seekScroll !== null) { intro.progress(1, false); renderPen(); if (still || seekScroll > 0.06) gsap.set('.dstat', { autoAlpha: 0 }); return; }
    if (seekIntro !== null) { intro.time(seekIntro, false); renderPen(); return; }
    intro.play();
    addEventListener('scroll', () => { if (intro.progress() < 1) intro.timeScale(9); }, { once: true, passive: true });
    // زرار واتساب: يدخل بعد البريلودر، ويفتح اسمه شوية وبعدين يقفل
    waIn();
  };

  /* ================= البريلودر: دخول وخروج ناعم ================= */
  const runPre = (assets) => new Promise((resolve) => {
    let finished = false;
    const finish = () => { if (finished) return; finished = true; root.classList.remove('is-loading'); pre && pre.remove(); resolve(); };
    if (!pre || still) return finish();
    const bar = $('.pre-bar i', pre), head = $('.pre-head', pre), big = $('.pre-big', pre);
    let loaded = 0;
    assets.forEach((a) => Promise.resolve(a).then(() => loaded++, () => loaded++));
    const t0 = performance.now(), MIN = 2300, MAX = 6500, shown = { v: 0 };
    // علامة اللوجو بتترسم بخط واحد، وبعدين تتملي بألوان الهوية والاسم يظهر تحتها
    const mp = $$('.pre-mark path', pre);
    mp.forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
    const enter = gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.pre-mark', { autoAlpha: 0, scale: 0.92, duration: 0.6 })
      .to(mp, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut', stagger: 0.12 }, 0.1)
      .to(mp, { fillOpacity: 1, duration: 0.6, stagger: 0.06 }, 1.15)
      .to(mp, { strokeOpacity: 0, duration: 0.5 }, 1.5)
      .from('.pre-word', { autoAlpha: 0, y: 14, filter: 'blur(8px)', duration: 0.9 }, 1.25)
      .from('.pre-meta', { autoAlpha: 0, duration: 0.6 }, 0.35)
      .from(big, { autoAlpha: 0, x: -30, duration: 0.9 }, 0.2);
    const tick = () => {
      const el = performance.now() - t0;
      let goal = Math.min(assets.length ? loaded / assets.length : 1, el / MIN);
      if (el > MAX) goal = 1;
      shown.v += (goal - shown.v) * 0.09;
      if (goal === 1 && 1 - shown.v < 0.004) shown.v = 1;
      bar.style.transform = `scaleX(${shown.v})`;
      head.style.right = shown.v * 100 + '%';
      big.textContent = String(Math.round(shown.v * 100)).padStart(2, '0');
      // مانخرجش غير لما العلامة تكمل رسم وتتملي
      if (shown.v === 1 && (enter.progress() === 1 || el > MAX)) { gsap.ticker.remove(tick); exit(); }
    };
    const exit = () => gsap.timeline({ onComplete: finish })
      .to('.pre-in, .pre-big', { autoAlpha: 0, y: -24, duration: 0.55, ease: 'power2.in', stagger: 0.05 })
      .call(() => { root.classList.remove('is-loading'); resolve(); })
      .to(pre, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'power4.inOut' }, '<');
    gsap.ticker.add(tick);
    setTimeout(() => { if (!finished && document.visibilityState === 'hidden') finish(); }, MAX + 2500);
  });

  // الخروج من الصفحة: ستارة كحلي بتغطي بنعومة
  const leave = (href) => { if (still) { location.href = href; return; } gsap.to(veil, { autoAlpha: 1, duration: 0.45, ease: 'power2.inOut', onComplete: () => { location.href = href; } }); };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (/^(#|tel:|mailto:|javascript:)/.test(href)) return;
    const url = new URL(a.href, location.href);
    if (url.origin === location.origin && url.pathname === location.pathname) return;
    e.preventDefault(); leave(a.href);
  });
  addEventListener('beforeunload', () => { veil && (veil.style.transition = 'opacity .3s', veil.style.visibility = 'visible', veil.style.opacity = '1'); });
  addEventListener('pageshow', (e) => { if (e.persisted && veil) gsap.set(veil, { autoAlpha: 0 }); });
  const imgs = $$('.fig img').map((i) => (i.decode ? i.decode().catch(() => {}) : 0));
  if (flat) { pre && pre.remove(); root.classList.remove('is-loading'); start(); }
  else if (!pre) { root.classList.remove('is-loading'); start(); }
  else runPre([document.fonts ? document.fonts.ready : 0, ...imgs, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]).then(start);
  addEventListener('resize', renderPen);


  /* ================= فورم طلب عرض السعر: بتجهّز رسالة واتساب مرتبة ================= */
  const qf = $('#qf');
  if (qf) {
    const WA = '201020007966';
    const types = $$('input[name="type"]', qf), levelSel = $('select[name="level"]', qf);
    types.forEach((c) => c.addEventListener('change', () => $('.qf-types', qf).classList.remove('bad')));
    const qt = q.get('track');
    if (qt && qt !== 'level') { const c = types.find((x) => x.dataset.k === qt); if (c) c.checked = true; }
    $$('.qf-f input, .qf-f textarea', qf).forEach((f) => f.addEventListener('input', () => f.closest('.qf-f').classList.remove('bad')));
    // أزرار "سجّل في هذا المسار" و"اطلب عرض سعر" بتختار الطلب في الفورم وتنزل لها
    $$('[data-track]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.track;
      if (k !== 'level') { const c = types.find((x) => x.dataset.k === k); if (c) c.checked = true; }
      if (typeof go === 'function' && step !== 1) go(1);
      $('.qf-types', qf).classList.remove('bad');
      setTimeout(() => (k === 'level' ? levelSel : $('input[name="name"]', qf)).focus({ preventScroll: true }), 900);
    }));
    const stepsEl = $$('.qf-step', qf), dots = $$('.qf-steps li', qf), back = $('.qf-back', qf), next = $('.qf-next', qf), bar = $('.qf-bar', qf);
    let step = 1;
    const val = (n) => (qf.elements[n].value || '').trim();
    const checkStep = (n) => {
      let good = true;
      const mark = (el, bad) => { el.classList.toggle('bad', bad); if (bad) good = false; };
      if (n === 1) mark($('.qf-types', qf), !types.some((c) => c.checked));
      if (n === 2) {
        mark(qf.elements.name.closest('.qf-f'), val('name').length < 2);
        mark(qf.elements.phone.closest('.qf-f'), val('phone').replace(/[^\d]/g, '').length < 8);
      }
      if (!good) { const first = $('.qf-step:not([hidden]) .bad', qf); first && first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      return good;
    };
    const fillSum = () => {
      const rows = [['المسار / الطلب', types.filter((c) => c.checked).map((c) => c.value).join('، ')], ['المستوى', levelSel.value],
        ['الاسم', val('name')], ['المصنع / الشركة', val('company')], ['الجوال', val('phone')], ['المدينة', val('city')]].filter((r) => r[1]);
      const dl = $('.qf-sum', qf); dl.textContent = '';
      rows.forEach(([k, v]) => { const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; d.append(dt, dd); dl.append(d); });
    };
    const go = (n) => {
      const dir = n > step ? 1 : -1; step = n;
      stepsEl.forEach((s) => (s.hidden = +s.dataset.step !== n));
      dots.forEach((d) => { const s = +d.dataset.s; d.classList.toggle('on', s === n); d.classList.toggle('done', s < n); });
      bar.style.setProperty('--qp', (n - 1) / 2);
      back.hidden = n === 1; next.hidden = n === 3;
      if (n === 3) fillSum();
      const cur = stepsEl[n - 1];
      if (!still) gsap.fromTo(cur, { x: dir * -40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out' });
      const f = $('input:not([type=checkbox]):not([type=radio]), textarea', cur); f && setTimeout(() => f.focus({ preventScroll: true }), 300);
      const top = qf.getBoundingClientRect().top; if (top < 0) qf.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    next.addEventListener('click', () => { if (checkStep(step)) go(step + 1); });
    back.addEventListener('click', () => go(step - 1));
    // Enter في الخطوات الأولى = التالي (مش إرسال)
    qf.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.tagName === 'INPUT' && step < 3) { ev.preventDefault(); next.click(); } });
    let lastUrl = '';
    qf.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (n) => (qf.elements[n].value || '').trim();
      const picked = types.filter((c) => c.checked).map((c) => c.value);
      const phone = v('phone').replace(/[^\d+]/g, '');
      let ok = true;
      const mark = (el, bad) => { el.classList.toggle('bad', bad); if (bad) ok = false; };
      mark($('.qf-types', qf), !picked.length);
      mark(qf.elements.name.closest('.qf-f'), v('name').length < 2);
      mark(qf.elements.phone.closest('.qf-f'), phone.replace('+', '').length < 8);
      if (!ok) { go($('.qf-types', qf).classList.contains('bad') ? 1 : 2); return; }
      const lines = ['طلب جديد من موقع جربر توجيذر', '', 'الاسم: ' + v('name')];
      if (v('company')) lines.push('المصنع / الشركة: ' + v('company'));
      lines.push('الجوال: ' + v('phone'));
      if (v('city')) lines.push('المدينة: ' + v('city'));
      lines.push('المسار / نوع الطلب: ' + picked.join('، '));
      if (levelSel.value) lines.push('المستوى الحالي: ' + levelSel.value);
      lines.push('طريقة التواصل المفضلة: ' + qf.elements.pref.value);
      if (v('msg')) lines.push('', 'التفاصيل: ' + v('msg'));
      lastUrl = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(lastUrl, '_blank', 'noopener');
      $('#qf-again').href = lastUrl;
      $('.qf-done', qf).hidden = false;
    });
    $('#qf-new').addEventListener('click', () => { qf.reset(); $('.qf-done', qf).hidden = true; go(1); });
  }


  /* ================= المسارات: تابات بلوحة تفاصيل ================= */
  const trk = $('#trk');
  if (trk) {
    const tbs = $$('.trk-tab', trk), pns = $$('.trk-panel', trk);
    const show = (i, focus) => {
      tbs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      pns.forEach((pn, k) => { pn.hidden = k !== i; pn.classList.toggle('on', k === i); });
      if (focus) tbs[i].focus();
      if (!still) gsap.fromTo(pns[i].children, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out', overwrite: true });
      ScrollTrigger.refresh();
    };
    tbs.forEach((b, i) => {
      b.addEventListener('click', () => show(i));
      b.addEventListener('keydown', (ev) => {
        const d = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: 1, ArrowRight: -1 }[ev.key];
        if (d) { ev.preventDefault(); show((i + d + tbs.length) % tbs.length, true); }
      });
    });
  }

  if (still) return;

  /* ================= موشن السكرول: بيشتغل وانت نازل، ويرجع بالعكس وانت طالع ================= */
  const TA = 'play none none reverse';
  const desk = matchMedia('(min-width: 1025px)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  // العناوين بتتقسم لكلمات وتطلع كلمة كلمة — من غير أي قص للحروف
  const splitWords = (el) => {
    const walk = (node) => [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((s) => {
          if (!s) return;
          if (/^\s+$/.test(s)) { frag.append(s); return; }
          const w = document.createElement('span'), i = document.createElement('span');
          w.className = 'w'; i.className = 'wi'; i.textContent = s; w.append(i); frag.append(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
    walk(el);
    return $$('.wi', el);
  };
  $$('.rh').forEach((el) => {
    gsap.from(splitWords(el), { yPercent: 80, autoAlpha: 0, rotate: -5, filter: 'blur(8px)', duration: 0.95, stagger: 0.06, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: TA } });
  });

  $$('.sec .tag').forEach((el) => gsap.from(el, { x: 34, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: TA } }));
  $$('[data-r]').forEach((el) => gsap.from(el, { y: 34, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: TA } }));
  $$('[data-rs]').forEach((el) => {
    if (desk && el.matches('.thumbs')) return;
    gsap.from(el.children, { y: 34, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: TA } });
  });

  // الصور والفيديوهات: بتتفتح من جوه للبرا مع السكرول، وجواها بارالاكس
  $$('[data-clip]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(14% 10% 14% 10% round 34px)' }, { clipPath: 'inset(-45% -45% -45% -45% round 0px)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 42%', scrub: 0.6 } });
    const media = $('video, img', el);
    media && gsap.fromTo(media, { scale: 1.18, yPercent: -4 }, { scale: 1.02, yPercent: 4, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-par]').forEach((el) => gsap.fromTo(el, { y: +el.dataset.par }, { y: -el.dataset.par, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }));

  // صور الماكينات الصغيرة: موجة بسرعات مختلفة على الديسكتوب، وميلان 3D مع الماوس
  if (desk && has('.thumbs')) {
    $$('.thumbs li').forEach((li, i) => gsap.fromTo(li, { y: 60 + (i % 3) * 45, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: '.thumbs', start: 'top 98%', end: 'top 55%', scrub: 0.8 } }));
  }
  if (fine) $$('.thumbs li').forEach((li) => {
    li.addEventListener('mousemove', (ev) => { const r = li.getBoundingClientRect(); gsap.to(li, { rotateY: ((ev.clientX - r.left) / r.width - 0.5) * 14, rotateX: -((ev.clientY - r.top) / r.height - 0.5) * 14, transformPerspective: 700, duration: 0.4 }); });
    li.addEventListener('mouseleave', () => gsap.to(li, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'power3.out' }));
  });

  // الأرقام بتعدّ وانت نازل، وترجع للصفر وانت طالع
  const countUp = (el) => {
    const m = el.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m || m[2].startsWith(':')) return;
    const to = +m[1], suf = m[2], o = { v: 0 };
    gsap.fromTo(o, { v: 0 }, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v) + suf),
      scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: TA } });
  };
  $$('.facts b > span, .pstats b > span, .acad-stats b, #counts b').forEach(countUp);

  if (has('#svc')) {
  gsap.from('.svc-item', { y: 30, autoAlpha: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '#svc', start: 'top 80%', toggleActions: TA } });
  gsap.fromTo('.svc-stage', { clipPath: 'inset(12% 12% 12% 12% round 34px)', scale: 0.94 }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', scale: 1, ease: 'none',
    scrollTrigger: { trigger: '#svc', start: 'top 90%', end: 'top 30%', scrub: 0.6 } });
  }

  // "لماذا نحن": الخطوط بتترسم، والخلفية بارالاكس
  if (has('.pts')) gsap.fromTo('.pts li', { '--s': 0 }, { '--s': 1, duration: 1.1, stagger: 0.12, ease: 'power3.inOut', scrollTrigger: { trigger: '.pts', start: 'top 86%', toggleActions: TA } });
  if (has('#counts')) gsap.from('#counts', { y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '#counts', start: 'top 92%', toggleActions: TA } });
  if (has('.why-bg', '#why')) gsap.fromTo('.why-bg', { yPercent: -8, scale: 1.14 }, { yPercent: 8, scale: 1.14, ease: 'none', scrollTrigger: { trigger: '#why', start: 'top bottom', end: 'bottom top', scrub: true } });

  // آلية التأهيل: الخط المتقطع بيتمد بين الخطوات مع السكرول، والخطوات بتطلع ورا بعض
  $$('.steps').forEach((st) => {
    gsap.fromTo(st, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 85%', end: 'bottom 55%', scrub: true } });
    gsap.from($$('.step', st), { y: 60, autoAlpha: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: st, start: 'top 85%', toggleActions: TA } });
    gsap.from($$('.step-ic', st), { scale: 0.4, rotate: -30, duration: 0.8, stagger: 0.14, ease: 'back.out(2)', scrollTrigger: { trigger: st, start: 'top 85%', toggleActions: TA } });
  });
  if (has('.b2b')) gsap.fromTo('.b2b', { clipPath: 'inset(0 0 0 100% round 28px)' }, { clipPath: 'inset(0 0 0 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.b2b', start: 'top 95%', end: 'top 55%', scrub: 0.6 } });

  // خطوط الباترون الدهبي بتترسم مع السكرول
  $$('.seam').forEach((sv) => {
    const m = $('.seam-m', sv), L = m.getTotalLength();
    gsap.fromTo(m, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: sv.parentElement, start: 'top 85%', end: 'center 35%', scrub: true } });
  });

  // ديكور الهوية (علامة اللوجو والمانيكان) بيطفو بسرعات مختلفة
  if (has('.d1', '#machines')) gsap.fromTo('.d1', { yPercent: 30, rotate: 8 }, { yPercent: -70, rotate: -10, ease: 'none', scrollTrigger: { trigger: '#machines', start: 'top bottom', end: 'bottom top', scrub: true } });
  if (has('.d2', '#academy')) gsap.fromTo('.d2', { yPercent: 60, rotate: -10 }, { yPercent: -90, rotate: 12, ease: 'none', scrollTrigger: { trigger: '#academy', start: 'top bottom', end: 'bottom top', scrub: true } });
  if (has('.d3', '#why')) gsap.fromTo('.d3', { yPercent: 30, rotate: 6 }, { yPercent: -45, rotate: -6, ease: 'none', scrollTrigger: { trigger: '#why', start: 'top bottom', end: 'bottom top', scrub: true } });

  // الهيرو وانت خارج منه: الكلام يطلع لفوق ويبهت، والماكينة تقرّب
  if (desk && hero) {
    gsap.fromTo('.hero-copy', { yPercent: 0, autoAlpha: 1 }, { yPercent: -16, autoAlpha: 0.15, ease: 'none', immediateRender: false, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.stage', { y: 0, scale: 1 }, { y: -70, scale: 1.06, ease: 'none', immediateRender: false, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }

  // شريط الكلمات الكبير بيميل مع سرعة السكرول
  if (has('.bigmq-track')) {
    const skew = gsap.quickTo('.bigmq-track', 'skewX', { duration: 0.5, ease: 'power3' });
    ScrollTrigger.create({ onUpdate: (s) => skew(gsap.utils.clamp(-8, 8, s.getVelocity() / -260)) });
  }

  // تواصل: الصورة في الخلفية بتتحرك أبطأ، والفورم بتطلع لفوق
  if (has('.cx-bg img', '#contact')) gsap.fromTo('.cx-bg img', { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom top', scrub: true } });
  if (has('.qf')) gsap.from('.qf-chip', { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: '.qf', start: 'top 75%', toggleActions: TA } });

  // المسارات: التابات بتطلع ورا بعض، واللوحة بتتفتح
  if (has('#trk')) {
  gsap.from('.trk-tab', { x: 40, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '#trk', start: 'top 80%', toggleActions: TA } });
  gsap.fromTo('.trk-panels', { clipPath: 'inset(8% 6% 8% 6% round 30px)', autoAlpha: 0 }, { clipPath: 'inset(-20% -20% -20% -20% round 30px)', autoAlpha: 1, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '#trk', start: 'top 80%', toggleActions: TA } });
  }

  // قطع الباترون بتطفو وتلف مع السكرول، والمازورة بتتسحب
  $$('.pp').forEach((el, i) => gsap.fromTo(el, { yPercent: 40 + (i % 3) * 20, rotate: (i % 2 ? -1 : 1) * (10 + i * 3) },
    { yPercent: -60 - (i % 2) * 30, rotate: (i % 2 ? 1 : -1) * (14 + i * 2), ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  if (has('.tape-s', '#pattern')) gsap.fromTo('.tape-s', { x: 0 }, { x: () => innerWidth * 0.35, ease: 'none', scrollTrigger: { trigger: '#pattern', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  gsap.from('.ftr-grid > *', { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.ftr', start: 'top 92%', toggleActions: TA } });

  // هيرو الصفحات الداخلية: الخلفية بتتحرك أبطأ من الكلام
  if (has('.phero')) {
    gsap.to('.phero-bg', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.phero-in', { yPercent: -10, autoAlpha: 0.3, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  // كروت الصفحات (مسارات، مميزات، مهارات): بتطلع ورا بعض
  $$('[data-cards]').forEach((g) => gsap.from(g.children, { y: 50, autoAlpha: 0, duration: 0.85, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 85%', toggleActions: TA } }));
  // شريط الدعوة في آخر كل صفحة: بيكبر لمكانه
  $$('.cta-band').forEach((c) => gsap.fromTo(c, { scale: 0.94, autoAlpha: 0.4 }, { scale: 1, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top 95%', end: 'top 60%', scrub: 0.6 } }));

  // الأزرار الكبيرة بتنجذب للماوس شوية (ديسكتوب)
  if (desk && fine) $$('.btn.lg, .hdr-cta').forEach((b) => {
    const xT = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), yT = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
    b.addEventListener('mousemove', (ev) => { const r = b.getBoundingClientRect(); xT((ev.clientX - r.left - r.width / 2) * 0.22); yT((ev.clientY - r.top - r.height / 2) * 0.3); });
    b.addEventListener('mouseleave', () => { xT(0); yT(0); });
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
