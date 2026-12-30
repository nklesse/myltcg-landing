// Botón de descarga: solo aparece si el enlace trae un código de invitación válido
const invitacion = new URLSearchParams(location.search).get("invitacion");
if (invitacion) {
  const estado = document.getElementById("estado");
  const enlace = `/api/descarga?invitacion=${encodeURIComponent(invitacion)}`;
  estado.textContent = "Revisando tu invitación…";
  fetch(`${enlace}&consulta`)
    .then(async (r) => {
      if (r.status === 403) return (estado.textContent = "Este enlace de invitación ya no sirve. Pídele uno nuevo a quien te invitó.");
      if (!r.ok) throw new Error(r.status);
      const { version, megas } = await r.json();
      const bajar = document.getElementById("bajar");
      bajar.href = enlace;
      bajar.hidden = false;
      estado.textContent = `Versión ${version}, ${megas} MB. Necesitas Windows de 64 bits.`;
    })
    .catch(() => (estado.textContent = "No pudimos preparar la descarga. Recarga la página en unos minutos."));
}

if (document.documentElement.classList.contains("cine")) {
  if (window.gsap && window.ScrollTrigger && window.SplitText && window.Lenis) document.fonts.ready.then(cine);
  else document.documentElement.classList.remove("cine");
}

if (!document.documentElement.classList.contains("cine")) document.querySelectorAll("[data-animada]").forEach((v) => (v.controls = true));

// Los videos corren solos al verse; sin animación, quedan con sus controles
document.querySelectorAll("[data-video]").forEach((v) => {
  if (!document.documentElement.classList.contains("cine")) return Object.assign(v, { controls: true, poster: v.dataset.quieto });
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return v.pause();
    if (v.ended) v.currentTime = 0;
    v.play().catch(() => {});
  }, { threshold: 0.55 }).observe(v);
});

function cine() {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });

  const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const $ = (s, en = document) => en.querySelector(s);
  const $$ = (s, en = document) => [...en.querySelectorAll(s)];
  const angosto = matchMedia("(max-width: 760px), (max-aspect-ratio: 1/1)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Mueve la imagen para que el punto "foco" (0 a 1) quede al centro, sin mostrar bordes.
  const x = (img, foco) => () =>
    gsap.utils.clamp(innerWidth - img.offsetWidth, 0, innerWidth / 2 - foco * img.offsetWidth);

  // Los estados iniciales van con gsap.set y no con from(): al recalcular medidas, from() se revierte.
  const escena = (el) => gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
  });

  // 1. La mano se abre, las cartas pasan hacia los lados al cruzar la puerta y aparece la colección
  {
    const umbral = $(".umbral .fondo"), reinos = $(".reinos .fondo"), sueltas = $$(".armar__suelta");
    gsap.set([umbral, reinos], { transformOrigin: "50% 71%" });
    gsap.set(".texto--reinos > *", { y: 50, autoAlpha: 0 });
    escena(".puerta")
      .to(".baja", { autoAlpha: 0, duration: 0.06 }, 0)
      .to(".mano--portada", { y: () => -innerHeight * 0.3, "--abre": () => (angosto.matches ? 0.8 : 1.25), duration: 0.2, ease: "power1.inOut" }, 0)
      .to(".texto--portada", { yPercent: -18, autoAlpha: 0, duration: 0.1 }, 0.03)
      .to(".mano--portada", { "--vuela": 1, duration: 0.24, ease: "power2.in" }, 0.2)
      .to(".mano--portada", { autoAlpha: 0, duration: 0.05 }, 0.4)
      .fromTo(umbral, { x: x(umbral, 0.5) }, { x: x(umbral, 0.5), duration: 0.3 }, 0)
      .fromTo(umbral, { scale: 1 }, { scale: 3.4, duration: 0.5, ease: "power2.in" }, 0.02)
      .to(".niebla", { opacity: 0.9, duration: 0.14 }, 0.36)
      .set(".umbral", { autoAlpha: 0 }, 0.5)
      .to(".niebla", { opacity: 0, duration: 0.16 }, 0.5)
      .fromTo(reinos, { scale: 1.45 }, { scale: 1, duration: 0.5, ease: "power2.out" }, 0.48)
      .fromTo(reinos, { x: x(reinos, 0.4) }, { x: x(reinos, 0.6), duration: 0.52 }, 0.48)
      .to(".texto--reinos > *", { y: 0, autoAlpha: 1, duration: 0.09, stagger: 0.03, ease: "power2.out" }, 0.6)
      .fromTo(".armar__captura", { xPercent: 60, rotationY: -46, autoAlpha: 0 }, { xPercent: 0, rotationY: -13, autoAlpha: 1, duration: 0.22, ease: "power2.out" }, 0.56)
      .fromTo(sueltas, { y: () => innerHeight * 0.7, rotation: -40 }, { y: 0, rotation: (i) => [-9, 4][i], duration: 0.16, stagger: 0.05, ease: "power2.out" }, 0.7);

    const titulo = SplitText.create(".texto--portada h1", { type: "lines", linesClass: "linea", mask: "lines" });
    gsap.timeline()
      .from(".umbral", { autoAlpha: 0, duration: 1.6, ease: "power2.out" })
      .from(titulo.lines, { yPercent: 110, duration: 1.1, stagger: 0.11, ease: "power4.out" }, 0.35)
      .from(".texto--portada p", { y: 24, autoAlpha: 0 }, 0.95)
      .from(".mano--portada img", { y: () => innerHeight * 0.6, duration: 1.3, stagger: 0.07, ease: "power4.out" }, 0.7)
      .from(".baja > *, .baja", { autoAlpha: 0, duration: 0.8 }, 1.7);
  }

  // 2. Las dos mesas se juntan, cada uno toma su mano y baja una carta
  {
    gsap.set(".jugada", { autoAlpha: 0 });
    escena(".duelo")
      .fromTo(".lado--rival", { xPercent: -100 }, { xPercent: 0, duration: 1, ease: "power2.out" }, 0)
      .fromTo(".lado--tu", { xPercent: 100 }, { xPercent: 0, duration: 1, ease: "power2.out" }, 0)
      .fromTo(".lado__playmat", { scale: 1.25 }, { scale: 1, duration: 3 }, 0)
      .fromTo(".mano--rival", { y: () => -innerHeight * 0.45, "--abre": 0.1 }, { y: 0, "--abre": () => (angosto.matches ? 0.8 : 1), duration: 0.9, ease: "power2.out" }, 0.8)
      .fromTo(".mano--tu", { y: () => innerHeight * 0.45, "--abre": 0.1 }, { y: 0, "--abre": () => (angosto.matches ? 0.8 : 1), duration: 0.9, ease: "power2.out" }, 0.9)
      .to(".jugada", { autoAlpha: 1, duration: 0.05, stagger: 0.5 }, 1.8)
      .fromTo(".lado--rival .jugada", { y: () => -innerHeight * 0.4, rotation: 30 }, { y: 0, rotation: -3, duration: 0.6, ease: "power2.out" }, 1.8)
      .fromTo(".jugada__giro", { rotationY: 180 }, { rotationY: 0, duration: 0.5, ease: "power1.inOut" }, 2)
      .fromTo(".lado--tu .jugada", { y: () => innerHeight * 0.4, rotation: -30 }, { y: 0, rotation: 3, duration: 0.6, ease: "power2.out" }, 2.3)
      .to({}, { duration: 0.35 });
    gsap.from(".franja > *", { y: 40, autoAlpha: 0, stagger: 0.12, scrollTrigger: { trigger: ".duelo", start: "top 30%" } });
  }

  // 3. La partida se levanta como quien se sienta a la mesa
  escena(".partida")
    .fromTo(".tablero", { rotationX: 58, scale: 0.72, y: () => innerHeight * 0.3 }, { rotationX: 0, scale: 1, y: 0, duration: 1.1, ease: "power1.inOut" }, 0.15)
    .to(".partida__texto", { y: -70, autoAlpha: 0, duration: 0.45 }, 0.5)
    .to({}, { duration: 0.9 });

  // 4. Una carta sale de la mano y otra toma su lugar
  {
    const sale = $(".mano--cambio li:nth-child(3) img");
    gsap.set(".cambio__nueva", { autoAlpha: 0 });
    escena(".cambio")
      .fromTo(".cambio__fondo", { scale: 1.2 }, { scale: 1, duration: 2.6 }, 0)
      .to(sale, { yPercent: -34, duration: 0.5, ease: "power2.out" }, 0.3)
      .to(sale, { filter: "grayscale(1) brightness(.6)", duration: 0.3 }, 0.8)
      .to(sale, { y: () => innerHeight, rotation: 28, duration: 0.7, ease: "power2.in" }, 1)
      .set(".cambio__nueva", { autoAlpha: 1 }, 1.35)
      .fromTo(".cambio__nueva", { y: () => -innerHeight, rotation: -24, scale: 1.3 }, { y: 0, rotation: 0, scale: 1, duration: 0.75, ease: "power2.out" }, 1.35)
      .to({}, { duration: 0.5 });
    gsap.from(".texto--cambio > *", { y: 50, autoAlpha: 0, stagger: 0.12, scrollTrigger: { trigger: ".cambio", start: "top 40%" } });
  }

  // 5. Cada carta se agranda hasta volverse su animación
  {
    const filas = $$(".animadas__fila img"), paneles = $$(".animada"), videos = $$("[data-animada]"), orden = [1, 0, 2];
    const recorte = (img) => () => {
      const l = img.offsetLeft + img.offsetParent.offsetLeft, t = img.offsetTop + img.offsetParent.offsetTop;
      return `inset(${t}px ${innerWidth - l - img.offsetWidth}px ${img.closest(".cuadro").offsetHeight - t - img.offsetHeight}px ${l}px)`;
    };
    let activo = -1;
    const tl = escena(".animadas");
    tl.fromTo(filas, { y: () => innerHeight * 0.5, rotation: (i) => (i - 1) * 14 }, { y: 0, rotation: 0, duration: 0.7, stagger: 0.12, ease: "power2.out" }, 0);
    paneles.forEach((p, i) => {
      const t = 1.3 + i * 1.7, carta = $(".animada__carta", p);
      tl.set(p, { autoAlpha: 1 }, t)
        .fromTo(p, i ? { clipPath: "circle(0% at 50% 50%)" } : { clipPath: recorte(filas[orden[0]]) }, i ? { clipPath: "circle(75% at 50% 50%)", duration: 0.5, ease: "power1.in" } : { clipPath: "inset(0px 0px 0px 0px)", duration: 0.55, ease: "power1.inOut" }, t)
        .fromTo(carta, { y: () => innerHeight * 0.5, rotation: 24 }, { y: 0, rotation: 4, duration: 0.4, ease: "power2.out" }, t + 0.45);
    });
    tl.to({}, { duration: 0.9 });
    const toca = () => {
      const st = tl.scrollTrigger, n = st.isActive ? Math.min(2, Math.floor((tl.time() - 1.3) / 1.7 + 0.001)) : -1;
      if (n === activo) return;
      activo = n;
      videos.forEach((v, i) => {
        if (i !== n) return v.pause();
        v.currentTime = 0;
        v.play().catch(() => {});
      });
      if (videos[n + 1]) videos[n + 1].preload = "auto";
    };
    tl.eventCallback("onUpdate", toca);
    ScrollTrigger.create({ trigger: ".animadas", start: "top bottom", end: "bottom top", onToggle: toca });
  }

  // 6. La mesa: la captura crece y otros dos pares de playmats se desenrollan encima
  {
    const capas = $$(".ventana__capa"), rollos = $$(".rollo");
    gsap.set(".ventana", { scale: 0.74, y: () => innerHeight * 0.24 });
    gsap.set(capas, { clipPath: "inset(0 100% 0 0)" });
    gsap.set(rollos, { autoAlpha: 0 });
    const tl = escena(".mesa")
      .to(".mesa__texto", { y: -60, autoAlpha: 0, duration: 0.5 }, 0.35)
      .to(".ventana", { scale: 1, y: 0, duration: 0.9, ease: "power1.inOut" }, 0.25);
    capas.forEach((capa, i) => {
      const t = 1.6 + i * 1.2;
      tl.set(rollos[i], { autoAlpha: 1 }, t)
        .to(capa, { clipPath: "inset(0 0% 0 0)", duration: 0.8 }, t)
        .to(rollos[i], { left: "100%", duration: 0.8 }, t);
    });
    tl.to({}, { duration: 0.45 });
  }

  // 7. El final: el video se ve entero mientras el texto sube
  gsap.from(".texto--victoria > *", { y: 60, autoAlpha: 0, duration: 1.1, stagger: 0.12, scrollTrigger: { trigger: ".victoria", start: "top 25%" } });

  // 8. El huevo baja al altar, late, se quiebra y suelta tres cartas
  {
    const cuadro = $(".recompensas .cuadro"), huevo = $(".huevo"), cartas = $$(".carta"), giros = $$(".carta__giro"), alto = angosto;
    const roto = { t: 0 }, pintar = trozos($(".trozos"), $(".huevo__vivo"), huevo);
    const centro = (c) => () => innerWidth / 2 - (c.offsetLeft + c.offsetWidth / 2);
    gsap.set(giros, { rotationY: 180 });
    gsap.set(".premio__texto > *", { y: 40, autoAlpha: 0 });
    const tl = escena(".recompensas")
      .fromTo(huevo, { x: () => (alto.matches ? 0 : innerWidth * 0.24), y: () => innerHeight * (alto.matches ? -0.16 : -0.06), rotation: 9, scale: 0.92 }, { x: 0, rotation: 0, duration: 1.5, ease: "power1.inOut" }, 0.7)
      .to(huevo, { y: 0, duration: 1.5, ease: "power2.in" }, 0.7)
      .to(".texto--huevo", { autoAlpha: 0, duration: 0.4 }, 1)
      .to(cuadro, { "--velo": 0, duration: 0.5 }, 1)
      .to(".altar--vivo", { opacity: 1, duration: 1 }, 1.2)
      .to(".huevo__vivo", { opacity: 1, duration: 1.5, ease: "power1.in" }, 2.3)
      .to(huevo, { scale: 1.14, duration: 1.6, ease: "power2.in" }, 2.2)
      .to(huevo, { keyframes: { rotation: [0, -2, 2, -4, 4, -6, 6, -8, 8, -5, 0] }, duration: 1.4 }, 2.4)
      .to(".haces", { opacity: 1, rotation: 25, duration: 1.5, ease: "power1.in" }, 2.3)
      .to(".destello", { opacity: 1, duration: 0.12, ease: "power2.in" }, 3.72)
      .set(huevo, { autoAlpha: 0 }, 3.84)
      .set(".haces", { "--luz": "#ff5a68" }, 3.84)
      .to(".destello", { opacity: 0, duration: 0.5, ease: "power2.out" }, 3.84)
      .to(roto, { t: 1, duration: 1.2, onUpdate: () => pintar(roto.t) }, 3.8)
      .to(".haces", { rotation: 60, duration: 4 }, 3.84)
      .to(".altar--vivo", { opacity: 0.15, duration: 0.9 }, 4)
      .to(".altar:not(.altar--vivo)", { opacity: 0.55, duration: 0.9 }, 4);
    cartas.forEach((c, i) => tl.fromTo(c, { x: centro(c), scale: 0, autoAlpha: 0 }, { x: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: "power2.out" }, 4.05 + i * 0.08));
    [0, 2, 1].forEach((n, i) => tl.to(giros[n], { rotationY: 0, duration: 0.5, ease: "power1.inOut" }, 5 + i * 0.5));
    tl.to([cartas[0], cartas[2]], { autoAlpha: 0, scale: 0.9, duration: 0.4 }, 6.9)
      .to(cartas[1], { scale: 1.12, autoAlpha: 0, duration: 0.5 }, 7.05)
      .to([".altar--vivo", ".haces"], { opacity: 0, duration: 0.6 }, 7)
      .to(".altar:not(.altar--vivo)", { opacity: 0.3, duration: 0.6 }, 7)
      .fromTo(".premio", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 7.1)
      .fromTo(".premio__dorso", { x: () => (alto.matches ? 0 : innerWidth / 2 - $(".premio__dorso").offsetLeft - $(".premio__dorso").offsetWidth / 2), scale: 0.6 }, { x: 0, scale: 1, duration: 0.8, ease: "power2.out" }, 7.1)
      .to(".premio__texto > *", { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.08, ease: "power2.out" }, 7.55)
      .to({}, { duration: 0.8 });
  }
  gsap.fromTo(".riel ul", { x: 0 }, { x: () => Math.min(0, innerWidth - $(".riel ul").offsetWidth), ease: "none", scrollTrigger: { trigger: ".riel", start: "top 85%", end: "bottom 15%", scrub: 1, invalidateOnRefresh: true } });

  // 9. Las filas del muro corren en sentidos opuestos y se oscurecen al llegar el texto
  $$(".muro__fila").forEach((f, i) => gsap.fromTo(f, { xPercent: i % 2 ? -9 : 6 }, { xPercent: i % 2 ? 6 : -9, ease: "none", scrollTrigger: { trigger: ".muro", start: "top bottom", end: "bottom top", scrub: 1 } }));
  gsap.fromTo(".muro__fijo", { "--tapa": 0.35 }, { "--tapa": 0.86, ease: "none", scrollTrigger: { trigger: ".ventajas", start: "top bottom", end: "top 55%", scrub: true } });
  $$(".ventajas li").forEach((li) =>
    gsap.from(li, { opacity: 0.25, x: 40, ease: "none", scrollTrigger: { trigger: li, start: "top 92%", end: "top 58%", scrub: 0.8 } }));

  // 10. De vuelta en la puerta, ahora alejándose
  {
    const img = $(".final .fondo");
    gsap.set(img, { transformOrigin: "50% 71%" });
    gsap.set(".texto--final > *", { y: 50, autoAlpha: 0 });
    escena(".final")
      .fromTo(img, { scale: 2.6 }, { scale: 1, duration: 0.9, ease: "power2.out" }, 0)
      .fromTo(img, { x: x(img, 0.5) }, { x: x(img, 0.84), duration: 0.9, ease: "power1.inOut" }, 0)
      .to(".texto--final > *", { y: 0, autoAlpha: 1, duration: 0.25, stagger: 0.08, ease: "power2.out" }, 0.4)
      .to({}, { duration: 0.05 });
  }

  // Títulos por líneas y textos de apoyo
  $$("[data-aparece]").forEach((el) => {
    const scrollTrigger = { trigger: el, start: "top 84%" };
    if (el.matches("h2")) SplitText.create(el, { type: "lines", linesClass: "linea", mask: "lines", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1.1, stagger: 0.11, ease: "power4.out", scrollTrigger }) });
    else gsap.from(el, { y: 36, autoAlpha: 0, scrollTrigger });
  });

  if (mouse) $$(".boton").forEach((b) => {
    const bx = gsap.quickTo(b, "x", { duration: 0.45 }), by = gsap.quickTo(b, "y", { duration: 0.45 });
    b.addEventListener("pointermove", (e) => { bx((e.offsetX - b.offsetWidth / 2) * 0.15); by((e.offsetY - b.offsetHeight / 2) * 0.25); });
    b.addEventListener("pointerleave", () => { bx(0); by(0); });
  });

  $$(".brasas").forEach(brasas);
  addEventListener("load", () => ScrollTrigger.refresh());
}

// Chispas que suben desde los braseros, solo mientras se ven
function brasas(canvas) {
  const c = canvas.getContext("2d");
  let ancho, alto, visible = false;
  const nueva = (p = {}) => Object.assign(p, { x: Math.random(), y: 1.05, v: 0.03 + Math.random() * 0.06, r: 0.7 + Math.random() * 1.6, f: Math.random() * 6 });
  const chispas = Array.from({ length: 46 }, () => Object.assign(nueva(), { y: Math.random() }));
  const medir = () => { ancho = canvas.width = canvas.offsetWidth; alto = canvas.height = canvas.offsetHeight; };
  new ResizeObserver(medir).observe(canvas);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  gsap.ticker.add((t, ms) => {
    if (!visible) return;
    c.clearRect(0, 0, ancho, alto);
    for (const p of chispas) {
      p.y -= p.v * Math.min(ms, 50) / 1000;
      if (p.y < 0.15) nueva(p);
      c.globalAlpha = Math.max(0, Math.min(1, (p.y - 0.15) * 1.6)) * (0.55 + 0.45 * Math.sin(t * 3 + p.f));
      c.fillStyle = "#ffb45e";
      c.beginPath();
      c.arc((p.x + Math.sin(t * 0.5 + p.f) * 0.012) * ancho, p.y * alto, p.r, 0, 7);
      c.fill();
    }
  });
}

// La cáscara: la imagen del huevo cortada en pedazos que salen volando, como en el juego. t va de 0 a 1.
function trozos(canvas, imagen, huevo) {
  const c = canvas.getContext("2d"), cols = 6, filas = 8;
  let semilla = 11;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const corte = Array.from({ length: filas + 1 }, (_, y) => Array.from({ length: cols + 1 }, (_, x) =>
    [(x + (x % cols ? azar() * 0.3 : 0)) / cols, (y + (y % filas ? azar() * 0.3 : 0)) / filas]));
  const piezas = [];
  for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) {
    const p = [corte[y][x], corte[y][x + 1], corte[y + 1][x + 1], corte[y + 1][x]];
    piezas.push({ p, mx: (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, my: (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4, dx: azar() * 0.45, dy: azar() * 0.45, v: 3.2 + azar() * 1.2, g: azar() * 8, plano: azar() * 7 });
  }
  return (t) => {
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    c.clearRect(0, 0, w, h);
    if (t <= 0 || t >= 1 || !imagen.complete || !imagen.naturalWidth) return;
    const a = huevo.offsetWidth * 1.14, b = huevo.offsetHeight * 1.14, vuela = (1 - Math.exp(-3 * t)) / 3 * a;
    c.globalAlpha = Math.min(1, (1 - t) / 0.6);
    for (const { p, mx, my, dx, dy, v, g, plano } of piezas) {
      const x = (mx - 0.5) * a, y = (my - 0.5) * b, largo = Math.hypot(x, y) || 1;
      c.save();
      c.translate(w / 2 + x + (x / largo + dx) * v * vuela, h / 2 + y + (y / largo + dy) * v * vuela + a * 1.6 * t * t);
      c.rotate(g * t);
      c.scale(Math.max(0.2, Math.abs(Math.cos(plano * t))), 1);
      c.beginPath();
      p.forEach(([px, py]) => c.lineTo((px - mx) * a, (py - my) * b));
      c.clip();
      c.drawImage(imagen, -mx * a, -my * b, a, b);
      c.restore();
    }
  };
}
