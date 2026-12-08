/* Vértice — recorrido de cámara por scroll (GSAP ScrollTrigger + Lenis) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);

  // Lenis movido por el ticker de GSAP: un solo driver
  const lenis = new Lenis({ autoRaf: false, anchors: { offset: -72 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Navegación
  const nav = document.querySelector('[data-nav]');
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.getElementById('menu');
  lenis.on('scroll', ({ scroll }) => nav.classList.toggle('is-solid', scroll > 40));
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.hidden = !open;
    open ? lenis.stop() : lenis.start();
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  // Entrada de la portada
  gsap.from('[data-enter]', { y: 28, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09, delay: 0.15 });
  gsap.fromTo('[data-scene]:first-child img', { scale: reduce ? 1 : 1.08 }, { scale: 1, duration: 2.2, ease: 'power2.out' });

  // El recorrido
  const world = document.querySelector('[data-world]');
  const scenes = gsap.utils.toArray('[data-scene]');
  const pics = scenes.map((el) => el.querySelector('img'));
  const chapters = gsap.utils.toArray('[data-chapter]');
  const portal = document.querySelector('[data-portal]');
  const scan = document.querySelector('[data-scan]');
  const grid = document.querySelector('[data-grid]');
  const stage = document.querySelector('.world__stage');
  const rail = gsap.utils.toArray('[data-rail] li');
  const bar = document.querySelector('[data-progress]');

  const HOLD = 1, PASS = 0.95;
  const push = reduce ? 1 : 1.12; // la cámara avanza despacio dentro de cada escena

  // La ventana por la que pasa la cámara: vertical, centrada, a escala de la pantalla
  const win = () => {
    const phone = innerWidth < 600;
    const w = phone ? innerWidth * 0.46 : Math.min(innerWidth * 0.24, 300);
    const h = phone ? innerHeight * 0.42 : Math.min(innerHeight * 0.52, 460);
    return { x: ((1 - w / innerWidth) / 2) * 100, y: ((1 - h / innerHeight) / 2) * 100 };
  };

  // Tablones de fachada: copias de la escena siguiente cortadas en franjas verticales
  const makeBoards = (src, n) => {
    const box = document.createElement('div');
    box.className = 'boards';
    box.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < n; k++) {
      const strip = document.createElement('div');
      strip.className = 'board';
      strip.style.left = (k * 100) / n + '%';
      strip.style.width = `calc(${100 / n}% + 1px)`;
      const img = document.createElement('img');
      img.src = src; img.alt = '';
      img.style.width = n * 100 + '%';
      img.style.left = -k * 100 + '%';
      strip.appendChild(img);
      box.appendChild(strip);
    }
    portal.before(box);
    return box;
  };

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  gsap.set(scenes.slice(1), { autoAlpha: 0 });
  if (!reduce) scenes.slice(1).forEach((el) => el.classList.add('is-clipped'));
  gsap.set(chapters.slice(1), { autoAlpha: 0, y: 24 });
  gsap.set([portal, scan, grid], { autoAlpha: 0 });

  // Una transición distinta para cada paso, elegida por lo que muestra la imagen
  const T = {
    // Casa → Terreno (vuelta a 1987): la casa se convierte en plano y una línea de
    // replanteo barre la pantalla de arriba abajo descubriendo el solar vacío
    survey(cur, next, pc, pn, t) {
      tl.set(next, { autoAlpha: 1, '--b': '100%' }, t)
        .set(pn, { scale: 1.06 }, t)
        .to(pc, { scale: 1.2, filter: 'saturate(0.15) brightness(0.7) sepia(0.35)', duration: PASS * 0.5, ease: 'power1.in' }, t)
        .fromTo(grid, { autoAlpha: 0 }, { autoAlpha: 1, duration: PASS * 0.3, immediateRender: false }, t)
        .fromTo(scan, { top: '0%', autoAlpha: 0 }, { top: '100%', autoAlpha: 1, duration: PASS * 0.8, ease: 'power2.inOut', immediateRender: false }, t + PASS * 0.15)
        .to(next, { '--b': '0%', duration: PASS * 0.8, ease: 'power2.inOut' }, t + PASS * 0.15)
        .to(pn, { scale: 1, duration: PASS * 0.85, ease: 'power2.out' }, t + PASS * 0.15)
        .to([grid, scan], { autoAlpha: 0, duration: PASS * 0.2 }, t + PASS * 0.8);
    },
    // Terreno → Estructura: la obra crece desde el suelo; la cámara sube como una grúa
    rise(cur, next, pc, pn, t) {
      tl.set(next, { autoAlpha: 1, '--t': '100%' }, t)
        .set(pn, { scale: 1.04, yPercent: -8 }, t)
        .to(pc, { yPercent: 10, scale: 1.18, duration: PASS, ease: 'power2.in' }, t)
        .fromTo(scan, { top: '100%', autoAlpha: 0 }, { top: '0%', autoAlpha: 1, duration: PASS * 0.8, ease: 'power3.inOut', immediateRender: false }, t + PASS * 0.1)
        .to(next, { '--t': '0%', duration: PASS * 0.8, ease: 'power3.inOut' }, t + PASS * 0.1)
        .to(pn, { yPercent: 0, scale: 1, duration: PASS * 0.9, ease: 'power2.out' }, t + PASS * 0.1)
        .to(scan, { autoAlpha: 0, duration: PASS * 0.15 }, t + PASS * 0.85);
    },
    // Estructura → Obra: la escena nueva se coloca tablón a tablón, como el revestimiento de roble
    boards(cur, next, pc, pn, t) {
      const box = makeBoards(pn.getAttribute('src'), innerWidth < 600 ? 6 : 10);
      const strips = box.children;
      gsap.set(box, { autoAlpha: 0 });
      gsap.set(strips, { yPercent: -102 });
      tl.set(box, { autoAlpha: 1 }, t)
        .to(pc, { scale: 1.2, filter: 'brightness(0.72)', duration: PASS, ease: 'power1.in' }, t)
        .to(strips, { yPercent: 0, duration: PASS * 0.45, ease: 'power3.out', stagger: { each: PASS * 0.045, from: 'edges' } }, t + PASS * 0.1)
        .set(next, { autoAlpha: 1 }, t + PASS * 0.98)
        .set(pn, { scale: 1 }, t)
        .set(box, { autoAlpha: 0 }, t + PASS);
    },
    // Obra → Salón: se abre una ventana en la fachada de vidrio y la cámara la atraviesa
    window(cur, next, pc, pn, t) {
      const OPEN = t + PASS * 0.3;
      const atWin = { top: () => win().y + '%', bottom: () => win().y + '%', left: () => win().x + '%', right: () => win().x + '%' };
      tl.set(next, { autoAlpha: 1, '--t': '50%', '--b': '50%', '--l': '50%', '--r': '50%', '--rad': '3px' }, t)
        .set(pn, { scale: 1.45 }, t)
        .to(next, { '--t': () => win().y + '%', '--b': () => win().y + '%', '--l': () => win().x + '%', '--r': () => win().x + '%', duration: PASS * 0.3, ease: 'power2.out' }, t)
        .fromTo(portal, { top: '50%', bottom: '50%', left: '50%', right: '50%', autoAlpha: 0, '--dim': 0 }, { ...atWin, autoAlpha: 1, '--dim': 0.55, duration: PASS * 0.3, ease: 'power2.out', immediateRender: false }, t)
        .to(pc, { scale: 2.3, duration: PASS, ease: 'power2.in' }, t)
        .to(next, { '--t': '0%', '--b': '0%', '--l': '0%', '--r': '0%', '--rad': '0px', duration: PASS * 0.7, ease: 'power3.inOut' }, OPEN)
        .to(pn, { scale: 1, duration: PASS * 0.7, ease: 'power2.out' }, OPEN)
        .to(portal, { top: '0%', bottom: '0%', left: '0%', right: '0%', duration: PASS * 0.7, ease: 'power3.inOut' }, OPEN)
        .to(portal, { autoAlpha: 0, '--dim': 0, duration: PASS * 0.25 }, t + PASS * 0.75);
    },
    // Salón → Cocina: la cámara gira y cruza a la estancia contigua, de izquierda a derecha
    pan(cur, next, pc, pn, t) {
      next.classList.add('is-pan');
      tl.set(next, { autoAlpha: 1, xPercent: 100 }, t)
        .set(pn, { scale: 1.1, xPercent: -12 }, t)
        .to(cur, { xPercent: -38, duration: PASS * 0.9, ease: 'power3.inOut' }, t + PASS * 0.05)
        .to(pc, { filter: 'brightness(0.62)', duration: PASS * 0.9, ease: 'power2.in' }, t + PASS * 0.05)
        .to(next, { xPercent: 0, duration: PASS * 0.9, ease: 'power3.inOut' }, t + PASS * 0.05)
        .to(pn, { xPercent: 0, scale: 1, duration: PASS * 0.95, ease: 'power2.out' }, t + PASS * 0.05);
    },
  };
  const order = ['survey', 'rise', 'boards', 'window', 'pan'];

  scenes.forEach((scene, i) => {
    const at = i * (HOLD + PASS);
    tl.addLabel('c' + i, at);
    tl.to(pics[i], { scale: push, duration: HOLD }, at);
    if (i === scenes.length - 1) return;

    const next = scenes[i + 1];
    const t = at + HOLD;
    tl.to(chapters[i], { autoAlpha: 0, y: -24, duration: PASS * 0.25, ease: 'power1.in' }, t);

    if (reduce) {
      tl.to(next, { autoAlpha: 1, duration: PASS * 0.6 }, t + PASS * 0.2);
    } else {
      T[order[i]](scene, next, pics[i], pics[i + 1], t);
    }
    tl.set(scene, { autoAlpha: 0 }, t + PASS)
      .to(chapters[i + 1], { autoAlpha: 1, y: 0, duration: PASS * 0.3, ease: 'power2.out' }, t + PASS * 0.8);
  });
  tl.to({}, { duration: 0.35 }); // pausa final antes de soltar la pantalla
  tl.fromTo('.rail', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.55);

  const segs = scenes.length;
  const st = ScrollTrigger.create({
    trigger: world,
    invalidateOnRefresh: true,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    animation: tl,
    onUpdate(self) {
      const time = tl.time();
      const idx = Math.min(segs - 1, Math.floor((time + PASS * 0.25) / (HOLD + PASS)));
      rail.forEach((li, k) => li.classList.toggle('is-on', k === idx));
      bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
    },
  });
  rail[0].classList.add('is-on');

  // Enlaces a capítulos: van al punto del recorrido, no al elemento fijado
  const goTo = (i) => lenis.scrollTo(st.labelToScroll('c' + i) + 2, { duration: 1.6 });
  document.querySelectorAll('a[href="#historia"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); goTo(1); }));
  document.querySelectorAll('a[href="#top"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); lenis.scrollTo(0, { duration: 1.4 }); }));
  rail.forEach((li, i) => {
    const el = li.querySelector('a, span');
    if (el.tagName === 'SPAN') {
      el.setAttribute('role', 'link');
      el.tabIndex = 0;
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') goTo(i); });
    }
    el.style.cursor = 'pointer';
    el.addEventListener('click', (e) => { e.preventDefault(); goTo(i); });
  });
})();
