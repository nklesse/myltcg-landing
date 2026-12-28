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

function cine() {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });

  const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const $ = (s, en = document) => en.querySelector(s);
  const $$ = (s, en = document) => [...en.querySelectorAll(s)];
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Mueve la imagen para que el punto "foco" (0 a 1) quede al centro, sin mostrar bordes.
  const x = (img, foco) => () =>
    gsap.utils.clamp(innerWidth - img.offsetWidth, 0, innerWidth / 2 - foco * img.offsetWidth);

  // Los estados iniciales van con gsap.set y no con from(): al recalcular medidas, from() se revierte.
  const escena = (el) => gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
  });

  // 1. Subir la escalera, cruzar la bruma y ver los reinos
  {
    const umbral = $(".umbral .fondo"), reinos = $(".reinos .fondo");
    gsap.set([umbral, reinos], { transformOrigin: "50% 71%" });
    gsap.set(".texto--reinos > *", { y: 50, autoAlpha: 0 });
    escena(".puerta")
      .to(".texto--portada", { yPercent: -18, autoAlpha: 0, duration: 0.16 }, 0.03)
      .fromTo(umbral, { x: x(umbral, 0.17) }, { x: x(umbral, 0.5), duration: 0.3, ease: "power1.inOut" }, 0)
      .fromTo(umbral, { scale: 1 }, { scale: 3.4, duration: 0.5, ease: "power2.in" }, 0.02)
      .to(".niebla", { opacity: 0.9, duration: 0.14 }, 0.36)
      .set(".umbral", { autoAlpha: 0 }, 0.5)
      .to(".niebla", { opacity: 0, duration: 0.16 }, 0.5)
      .fromTo(reinos, { scale: 1.45 }, { scale: 1, duration: 0.5, ease: "power2.out" }, 0.48)
      .fromTo(reinos, { x: x(reinos, 0.3) }, { x: x(reinos, 0.72), duration: 0.52 }, 0.48)
      .to(".texto--reinos > *", { y: 0, autoAlpha: 1, duration: 0.09, stagger: 0.03, ease: "power2.out" }, 0.64);

    const titulo = SplitText.create(".texto--portada h1", { type: "lines", linesClass: "linea", mask: "lines" });
    gsap.timeline()
      .from(".umbral", { autoAlpha: 0, duration: 1.6, ease: "power2.out" })
      .from(titulo.lines, { yPercent: 110, duration: 1.1, stagger: 0.11, ease: "power4.out" }, 0.35)
      .from(".texto--portada p, .texto--portada .boton", { y: 24, autoAlpha: 0, stagger: 0.12 }, 0.95);
  }

  // 2. Un mazo tras otro: el borde del playmat nuevo pasa mientras la carta se da vuelta
  {
    const mazos = $$(".mazo"), giro = $(".naipe__giro"), caras = $$("img", giro);
    const tl = escena(".mazos");
    mazos.forEach((mazo, i) => {
      const img = $(".fondo", mazo), texto = $(".texto", mazo).children;
      if (i) {
        gsap.set(mazo, { clipPath: "inset(0 0 0 100%)" });
        gsap.set(texto, { x: 80, autoAlpha: 0 });
      }
      tl.fromTo(img, { x: x(img, +mazo.dataset.desde) }, { x: x(img, +mazo.dataset.hasta), duration: 1.25 }, i ? i - 0.25 : 0);
      if (i) {
        tl.to(mazo, { clipPath: "inset(0 0 0 0%)", duration: 0.35, ease: "power1.inOut" }, i - 0.25)
          .to(giro, { rotationY: 180 * i, duration: 0.42, ease: "power2.inOut" }, i - 0.29)
          .to(texto, { x: 0, autoAlpha: 1, duration: 0.16, stagger: 0.05, ease: "power2.out" }, i - 0.02);
      }
    });
    tl.to({}, { duration: 0.1 });
    tl.eventCallback("onUpdate", () => {
      const r = gsap.getProperty(giro, "rotationY");
      caras.forEach((c, i) => (c.style.visibility = i === Math.round(r / 180) ? "visible" : "hidden"));
      $(".naipe__brillo").style.backgroundPosition = `${100 - ((r % 180) / 180) * 100}% 0`;
    });

    const inicioTexto = $(".texto", mazos[0]).children;
    gsap.from(inicioTexto, { y: 60, autoAlpha: 0, stagger: 0.12, scrollTrigger: { trigger: ".mazos", start: "top 45%" } });
    gsap.from(".naipe", { yPercent: 40, rotation: 14, autoAlpha: 0, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: ".mazos", start: "top 45%" } });

    if (mouse) {
      const naipe = $(".naipe");
      const rx = gsap.quickTo(naipe, "rotationX", { duration: 0.8 }), ry = gsap.quickTo(naipe, "rotationY", { duration: 0.8 });
      gsap.set(naipe, { transformPerspective: 1400 });
      $(".mazos").addEventListener("pointermove", (e) => {
        rx((0.5 - e.clientY / innerHeight) * 12);
        ry((e.clientX / innerWidth - 0.5) * 16);
      });
    }
  }

  // 3. El abanico se abre y cada ventaja se enciende al pasar por el centro
  gsap.from(".abanico img", { rotation: 0, y: 60, ease: "none", scrollTrigger: { trigger: ".abanico", start: "top 95%", end: "top 35%", scrub: 1 } });
  $$(".ventajas li").forEach((li) =>
    gsap.from(li, { opacity: 0.25, x: 40, ease: "none", scrollTrigger: { trigger: li, start: "top 92%", end: "top 58%", scrub: 0.8 } }));

  // 4. De vuelta en la puerta, ahora alejándose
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
