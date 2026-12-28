// Recibe los reportes de bug del juego y los anota como Issues en el repositorio privado del juego.
// Solo acepta a quien entró a su cuenta: el juego manda la llave que le dio Unity y aquí se comprueba su firma.
// Variable en Vercel: GITHUB_REPORTES (clave de GitHub que solo puede escribir Issues en myl_tcg).
const { createPublicKey, verify } = require("node:crypto");

const ISSUES = "https://api.github.com/repos/nklesse/myl_tcg/issues";
const UNITY = "https://player-auth.services.api.unity.com";
const PROYECTO = "2577197f-e378-47ab-8faf-20f7b82152e7";
const POR_HORA = 10;

// ponytail: la cuenta vive en la memoria de esta copia de la función; si alguien abusa, contar en una base de datos.
const envios = new Map();
let llaves;

async function jugador(token) {
  const [cabeza, cuerpo, firma] = token.split(".");
  const leer = (t) => JSON.parse(Buffer.from(t, "base64url").toString());
  const { kid, alg } = leer(cabeza);
  if (alg !== "RS256") throw new Error("firma de otro tipo");
  const buscar = () => llaves?.find((k) => k.kid === kid);
  if (!buscar()) {
    const r = await fetch(`${UNITY}/.well-known/jwks.json`);
    if (!r.ok) throw new Error(`Unity respondió ${r.status}`);
    llaves = (await r.json()).keys;
  }
  const llave = buscar();
  if (!llave || !verify("RSA-SHA256", Buffer.from(`${cabeza}.${cuerpo}`), createPublicKey({ key: llave, format: "jwk" }), Buffer.from(firma, "base64url"))) throw new Error("firma no válida");
  const d = leer(cuerpo);
  if (d.iss !== UNITY || d.project_id !== PROYECTO || !(d.exp * 1000 > Date.now()) || !d.sub) throw new Error("llave vencida o de otro juego");
  return d.sub;
}

// En un bloque de código GitHub no interpreta nada: ni menciones, ni enlaces, ni imágenes.
const bloque = (t) => {
  const cerca = "`".repeat(Math.max(3, ...(t.match(/`+/g) || []).map((x) => x.length + 1)));
  return `${cerca}text\n${t}\n${cerca}`;
};

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).send("Aquí solo llegan reportes del juego.");
  const { GITHUB_REPORTES } = process.env;
  if (!GITHUB_REPORTES) return res.status(503).send("Los reportes todavía no están configurados.");

  let quien;
  try {
    quien = await jugador(String(req.headers.authorization || "").replace(/^Bearer /, ""));
  } catch (e) {
    console.error(`Reporte rechazado: ${e.message}`);
    return res.status(401).send("Hay que entrar a la cuenta del juego.");
  }

  let texto, datos;
  try { ({ texto, datos } = req.body); } catch { /* JSON mal escrito */ }
  if (typeof texto !== "string" || typeof datos !== "string" || texto.trim().length < 5) return res.status(400).send("Falta contar qué pasó.");
  texto = texto.trim().slice(0, 2000);
  datos = datos.slice(0, 50000);

  const hora = Date.now() - 3600000;
  const recientes = (envios.get(quien) || []).filter((t) => t > hora);
  if (recientes.length >= POR_HORA) return res.status(429).send("Demasiados reportes seguidos.");
  envios.set(quien, [...recientes, Date.now()]);

  try {
    const r = await fetch(ISSUES, {
      method: "POST",
      headers: { Authorization: `Bearer ${GITHUB_REPORTES.trim()}`, Accept: "application/vnd.github+json", "User-Agent": "myltcg-landing" },
      body: JSON.stringify({
        title: `Reporte: ${texto.replace(/\s+/g, " ").replace(/@/g, "").slice(0, 80)}`,
        body: `${bloque(texto)}\n\n<details><summary>Datos del juego</summary>\n\n${bloque(datos)}\n\n</details>\n\nCuenta: \`${quien}\``,
        labels: ["reporte"],
      }),
    });
    if (!r.ok) throw new Error(`GitHub respondió ${r.status} al anotar el reporte`);
    return res.status(201).json({ numero: (await r.json()).number });
  } catch (e) {
    console.error(e.message);
    return res.status(502).send("No se pudo guardar el reporte.");
  }
};
