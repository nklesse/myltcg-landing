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

  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  // La mesa. Las posiciones son fracciones de su ancho y alto, con el centro de la carta.
  {
    const mesa = $(".mesa"), tuyas = $$(".carta--tuya"), rivales = $$(".carta--rival"), nuevas = $$(".carta--nueva"), pasos = $$(".paso");
    const [tapeteA, tapeteB] = $$(".tapete--tuyo img");
    // Cada carta parte en "base" con left/top en %, y desde ahí se mueve con transform.
    const poner = (cartas, base) => gsap.set(cartas, { xPercent: -50, yPercent: -50, left: (i) => `${base(i)[0] * 100}%`, top: (i) => `${base(i)[1] * 100}%`, rotation: (i) => base(i)[2] });
    const de = (base) => (f) => ({ x: (i) => (f(i)[0] - base(i)[0]) * mesa.offsetWidth, y: (i) => (f(i)[1] - base(i)[1]) * mesa.offsetHeight, rotation: (i) => f(i)[2] });

    const coleccion = (i) => [0.14 + (i % 8) * 0.103, 0.755, 0];
    const pila = (i) => [0.9 - i * 0.0015, 0.755 - i * 0.003, 0];
    const pilaRival = (i) => [0.1 + i * 0.0015, 0.245 - i * 0.003, 180];
    // En juego: tres al frente, cuatro en la mano y una que queda en la pila
    const juego = (i) => (i === 0 ? pila(0) : i < 4 ? [0.22 + i * 0.13, 0.63, 0] : [0.27 + (i - 4) * 0.085, 0.93, (i - 5.5) * 4]);
    const juegoRival = (i) => (i === 0 ? pilaRival(0) : i < 4 ? [0.78 - i * 0.13, 0.37, 180] : [0.73 - (i - 4) * 0.085, 0.07, 180 + (i - 5.5) * 4]);

    // Los estados iniciales van con gsap.set y no con from(): al recalcular medidas, from() se revierte.
    const fueraRival = (i) => [pilaRival(i)[0], -0.35, 180], fuera = (i) => [1.25, pila(i)[1], 12];
    const mia = de(coleccion), suya = de(fueraRival), nueva = de(fuera);
    poner(tuyas, coleccion);
    poner(rivales, fueraRival);
    poner(nuevas, fuera);
    gsap.set([...rivales, ...nuevas], { autoAlpha: 0 });
    gsap.set(mesa, { transformPerspective: 1600, rotationX: 36, rotationZ: -7, yPercent: -24 });
    gsap.set(pasos.slice(1), { autoAlpha: 0, y: 40 });
    gsap.set(".tapete--rival", { yPercent: -130, autoAlpha: 0 });
    gsap.set(tapeteB, { clipPath: "inset(0 100% 0 0)" });

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: { trigger: ".prueba", start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
    });
    const texto = (n, t) => tl.to(pasos[n - 1], { autoAlpha: 0, y: -40, duration: 0.22, ease: "power2.in" }, t).to(pasos[n], { autoAlpha: 1, y: 0, duration: 0.28, ease: "power2.out" }, t + 0.2);

    // Armar
    texto(1, 0.1);
    tl.to(mesa, { rotationX: 0, rotationZ: 0, duration: 0.5 }, 0.1)
      .to(tuyas, { ...mia(pila), duration: 0.4, stagger: 0.04 }, 0.5);
    // Invitar
    texto(2, 1.2);
    tl.to(mesa, { yPercent: 0, duration: 0.4 }, 1.2)
      .to(".tapete--rival", { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "power2.out" }, 1.3)
      .to(rivales, { ...suya(pilaRival), autoAlpha: 1, duration: 0.4, stagger: 0.02, ease: "power2.out" }, 1.45);
    // Jugar
    texto(3, 2.2);
    tl.to(tuyas, { ...mia(juego), duration: 0.35, stagger: { each: 0.05, from: "end" } }, 2.3)
      .to(rivales, { ...suya(juegoRival), duration: 0.35, stagger: { each: 0.05, from: "end" } }, 2.35);
    // Ajustar: se recoge todo, sale una carta y entra un mazo distinto
    texto(4, 3.3);
    tl.to(tuyas, { ...mia(pila), duration: 0.35, stagger: 0.03 }, 3.35)
      .to(rivales, { ...suya(pilaRival), duration: 0.35, stagger: 0.03 }, 3.35)
      .to(tuyas[7], { x: () => -0.25 * mesa.offsetWidth, rotation: -14, duration: 0.25 }, 3.95)
      .to(tuyas, { ...mia(fuera), autoAlpha: 0, duration: 0.35, stagger: { each: 0.02, from: "end" } }, 4.3)
      .to(tapeteB, { clipPath: "inset(0 0% 0 0)", duration: 0.4 }, 4.4)
      .to(nuevas, { ...nueva(pila), autoAlpha: 1, duration: 0.35, stagger: 0.03 }, 4.6)
      .to({}, { duration: 0.3 });

    const titulo = SplitText.create(".paso--portada h1", { type: "lines", mask: "lines", linesClass: "linea" });
    gsap.timeline()
      .from(titulo.lines, { yPercent: 110, duration: 1, stagger: 0.1, ease: "power4.out" })
      .from(".paso--portada p, .paso--portada .boton", { y: 20, autoAlpha: 0, stagger: 0.1 }, 0.4)
      .from(".cuadro .mesa", { autoAlpha: 0, duration: 1 }, 0.2);
  }

  // Playmats que se deslizan en sentidos opuestos
  $$(".tira").forEach((tira) => {
    const sentido = +tira.dataset.corre, tramo = () => (tira.scrollWidth - innerWidth) * 0.55;
    gsap.fromTo(tira, { x: () => (sentido < 0 ? 0 : -tramo()) }, { x: () => (sentido < 0 ? -tramo() : 0), ease: "none", scrollTrigger: { trigger: tira, start: "top bottom", end: "bottom top", scrub: 1, invalidateOnRefresh: true } });
  });

  $$("[data-aparece]").forEach((el) => {
    const scrollTrigger = { trigger: el, start: "top 86%" };
    if (el.matches("h2")) SplitText.create(el, { type: "lines", mask: "lines", linesClass: "linea", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1, stagger: 0.1, ease: "power4.out", scrollTrigger }) });
    else gsap.from(el, { y: 28, autoAlpha: 0, scrollTrigger });
  });

  addEventListener("load", () => ScrollTrigger.refresh());
}
