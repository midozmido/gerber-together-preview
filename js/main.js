/* Gerber Together — النسخة التانية: الهيرو + الهيدر + حركة الأقسام (GSAP + ScrollTrigger) */
(() => {
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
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

  /* ================= الهيدر والمنيو ================= */
  const onScroll = () => hdr.classList.toggle('solid', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menu = $('#menu'), burger = $('#burger');
  const menuTl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
    .to(menu, { autoAlpha: 1, duration: 0.25 }, 0)
    .from('.menu nav a', { y: 24, autoAlpha: 0, duration: 0.45, stagger: 0.05 }, 0.06)
    .from('.menu-foot > *', { y: 16, autoAlpha: 0, duration: 0.4, stagger: 0.06 }, 0.26);
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    menu.setAttribute('aria-hidden', !open);
    open ? menuTl.timeScale(1).play() : menuTl.timeScale(1.8).reverse();
  };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
  matchMedia('(min-width: 901px)').addEventListener('change', (e) => e.matches && setMenu(false));

  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const t = id.length > 1 && $(id);
    if (!t) return;
    e.preventDefault();
    setMenu(false);
    const top = id === '#hero' ? 0 : t.getBoundingClientRect().top + scrollY - hdr.offsetHeight + 1;
    scrollTo({ top, behavior: still ? 'auto' : 'smooth' });
  }));

  const links = $$('.nav a');
  $$('main section[id]').forEach((sec) => ScrollTrigger.create({
    trigger: sec, start: 'top 50%', end: 'bottom 50%',
    onToggle: (self) => links.forEach((l) => { if (l.getAttribute('href') === '#' + sec.id) l.classList.toggle('on', self.isActive); }),
  }));

  /* ================= الفيديوهات: تحميل وتشغيل عند الظهور ================= */
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '200px 0px' });
  $$('video[data-src]').forEach((v) => vio.observe(v));

  /* ================= الخدمات: قائمة تفاعلية ================= */
  const svc = $('#svc'), items = $$('.svc-item'), simgs = $$('.svc-stage img'), scount = $('.svc-count b');
  let cur = 0, timer = null;
  const wide = matchMedia('(min-width: 901px)');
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
  $$('.courses details').forEach((d) => d.addEventListener('toggle', softRefresh));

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
    loop($('.bigmq-track'), 1, 60);
    loop($('.mq-track'), -1, 42);
    addEventListener('load', () => loops.forEach((l) => l.make()));
    document.fonts && document.fonts.ready.then(() => loops.forEach((l) => l.make()));
    ScrollTrigger.create({ onUpdate: (self) => {
      const v = 1 + Math.min(3.5, Math.abs(self.getVelocity()) / 800);
      loops.forEach((l) => l.track._tw && gsap.to(l.track._tw, { timeScale: v, duration: 0.2, overwrite: true, onComplete: () => gsap.to(l.track._tw, { timeScale: 1, duration: 0.9 }) }));
    } });
  }

  /* ================= الهيرو ================= */
  // نقطة الضوء اللي بترسم: إحداثياتها بمقاس الرسمة 1040×694
  const P = { x: 1100, y: -40, o: 0 };
  const renderPen = () => { const s = fig.clientWidth / 1040; gsap.set(pen, { x: P.x * s - 6, y: P.y * s - 6, opacity: P.o }); };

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
  const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  intro
    .from(hdr, { yPercent: -100, duration: 0.8 }, 0)
    .from('.hero-bg .grid, .hero-bg .glow', { autoAlpha: 0, duration: 1.4, ease: 'none' }, 0)
    .from('.pc', { autoAlpha: 0, scale: 0.8, duration: 1.4, stagger: 0.2 }, 0.4)
    .from('.chip', { autoAlpha: 0, y: 16, duration: 0.7 }, 0.3)
    .from('h1 .in', { yPercent: 120, duration: 1, stagger: 0.14 }, 0.4)
    .from('.sub', { autoAlpha: 0, y: 18, duration: 0.8 }, 0.9)
    .from('.cta-row .btn', { autoAlpha: 0, y: 18, duration: 0.6, stagger: 0.1 }, 1.1)
    .from('.hstats li', { autoAlpha: 0, y: 18, duration: 0.6, stagger: 0.1 }, 1.3)
    .fromTo(counter, { v: 0 }, { v: 1, duration: 1.4, ease: 'power2.out', onUpdate: renderCount }, 1.3)
    .from('.trust li', { autoAlpha: 0, y: 22, duration: 0.6, stagger: 0.07 }, 1.2)
    .from('.dstat', { autoAlpha: 0, duration: 0.5 }, T)
    .add(draw, T)
    .call(() => { const w = matchMedia('(min-width: 901px)').matches; st.textContent = w ? 'اكتملت الرسمة — انزل لتظهر الماكينة' : 'اكتملت الرسمة'; pc.textContent = w ? '↓' : ''; }, null, D);

  // مشهد السكرول: خط المسح بيحوّل الرسمة لصورة حقيقية
  const buildReveal = () => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl.to('.dstat', { autoAlpha: 0, duration: 0.06 }, 0)
      .to('.scan', { opacity: 1, duration: 0.04 }, 0)
      .to(fig, { '--hx': '104%', '--photo': '120%', duration: 0.6, ease: 'power1.inOut' }, 0.02)
      .to('.floor', { opacity: 1, duration: 0.4 }, 0.15)
      .to('.inked', { opacity: 0, duration: 0.3 }, 0.34)
      .to('.scan', { opacity: 0, duration: 0.05 }, 0.62)
      .to('.call path', { strokeDashoffset: 0, duration: 0.16, stagger: 0.04, ease: 'power1.out' }, 0.62)
      .to('.call circle', { scale: 1, duration: 0.1, stagger: 0.04, ease: 'back.out(3)' }, 0.62)
      .to(lbls, { autoAlpha: 1, duration: 0.12, stagger: 0.04 }, 0.72)
      .to(fig, { scale: 1.04, duration: 0.25, ease: 'power1.inOut' }, 0.75);
    return tl;
  };

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const tl = buildReveal();
    if (still) { tl.progress(1, false); return; }
    if (seekScroll !== null) { tl.progress(seekScroll, false); return; }
    if (seekIntro !== null) return;
    ScrollTrigger.create({ trigger: hero, start: () => 'top ' + hdr.offsetHeight, end: '+=110%', pin: true, scrub: 0.8, animation: tl, anticipatePin: 1, invalidateOnRefresh: true });
    if (!matchMedia('(pointer: fine)').matches) return;
    const layers = $$('[data-depth]', hero).map((el) => ({
      d: +el.dataset.depth,
      x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3.out' }),
    }));
    const move = (e) => { const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; layers.forEach((l) => { l.x(-nx * 44 * l.d); l.y(-ny * 30 * l.d); }); };
    hero.addEventListener('mousemove', move);
    return () => hero.removeEventListener('mousemove', move);
  });
  mm.add('(max-width: 900px)', () => {
    const tl = buildReveal();
    if (still) { tl.progress(1, false); return; }
    if (seekScroll !== null) { tl.progress(seekScroll, false); return; }
    if (seekIntro !== null) return;
    const go = () => gsap.to(tl, { progress: 1, duration: 3, ease: 'power1.inOut', delay: 0.3 });
    if (intro.progress() === 1) go(); else intro.eventCallback('onComplete', go);
  });

  const start = () => {
    gsap.set(hero, { visibility: 'visible' });
    renderPen();
    if (still || seekScroll !== null) { intro.progress(1, false); renderPen(); if (still || seekScroll > 0.06) gsap.set('.dstat', { autoAlpha: 0 }); return; }
    if (seekIntro !== null) { intro.time(seekIntro, false); renderPen(); return; }
    intro.play();
    addEventListener('scroll', () => { if (intro.progress() < 1) intro.timeScale(9); }, { once: true, passive: true });
  };
  const imgs = $$('.fig img').map((i) => (i.decode ? i.decode().catch(() => {}) : 0));
  if (flat) start(); else Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, ...imgs]), new Promise((r) => setTimeout(r, 2500))]).then(start);
  addEventListener('resize', renderPen);

  if (still) return;

  /* ================= ظهور الأقسام ================= */
  $$('.sec .tag').forEach((el) => gsap.from(el, { x: 24, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  $$('.rh').forEach((el) => gsap.from(el, { y: 44, autoAlpha: 0, clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  $$('[data-r]').forEach((el) => gsap.from(el, { y: 28, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));
  $$('[data-rs]').forEach((el) => gsap.from(el.children, { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  $$('[data-clip]').forEach((el) => {
    gsap.from(el, { clipPath: 'inset(12% 9% 12% 9% round 28px)', autoAlpha: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    const media = $('video, img', el);
    media && gsap.fromTo(media, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-par]').forEach((el) => gsap.fromTo(el, { y: +el.dataset.par }, { y: -el.dataset.par, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }));

  gsap.from('.svc-item', { y: 26, autoAlpha: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '#svc', start: 'top 80%' } });
  gsap.from('.svc-stage', { clipPath: 'inset(10% 10% 10% 10% round 28px)', autoAlpha: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '#svc', start: 'top 78%' } });

  $$('#counts b').forEach((b) => {
    const o = { v: 0 }, to = +b.dataset.count;
    gsap.to(o, { v: to, duration: 1.8, ease: 'power2.out', onUpdate: () => (b.textContent = Math.round(o.v)), scrollTrigger: { trigger: '#counts', start: 'top 90%' } });
  });
  gsap.from('#counts', { y: 34, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '#counts', start: 'top 92%' } });
  gsap.fromTo('.why-bg', { yPercent: -7, scale: 1.12 }, { yPercent: 7, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '#why', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.panel-c > *', { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: '.panel', start: 'top 78%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
