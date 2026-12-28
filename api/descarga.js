// Revisa el código de invitación y entrega el instalador de la última versión.
// El archivo vive en un repositorio privado: GitHub responde con una dirección temporal
// y mandamos ahí al navegador, así los 167 MB no pasan por Vercel.
// Variables en Vercel: INVITACION (el código) y GITHUB_TOKEN (solo lectura de myl_tcg).
const { createHash, timingSafeEqual } = require("node:crypto");

const API = "https://api.github.com/repos/nklesse/myl_tcg/releases";
const huella = (t) => createHash("sha256").update(t).digest();

module.exports = async (req, res) => {
  const { INVITACION, GITHUB_TOKEN } = process.env;
  res.setHeader("Cache-Control", "no-store");
  if (!INVITACION || !GITHUB_TOKEN) return res.status(503).send("La descarga todavía no está configurada.");

  const codigo = String(req.query.invitacion || "").trim();
  if (!timingSafeEqual(huella(codigo), huella(INVITACION.trim()))) return res.status(403).send("El código de invitación no es válido.");

  const pedir = (url, accept) => fetch(url, {
    headers: { Authorization: `Bearer ${GITHUB_TOKEN.trim()}`, Accept: accept, "User-Agent": "myltcg-landing" },
    redirect: "manual",
  });
  try {
    const r = await pedir(`${API}/latest`, "application/vnd.github+json");
    if (!r.ok) throw new Error(`GitHub respondió ${r.status} al buscar la versión`);
    const version = await r.json();
    const instalador = version.assets.find((a) => a.name.endsWith("Setup.exe"));
    if (!instalador) throw new Error(`${version.tag_name} no tiene instalador`);

    if ("consulta" in req.query) {
      return res.status(200).json({ version: version.tag_name.replace(/^v/, ""), megas: Math.round(instalador.size / 1048576) });
    }
    const archivo = await pedir(`${API}/assets/${instalador.id}`, "application/octet-stream");
    const destino = archivo.headers.get("location");
    if (!destino) throw new Error(`GitHub respondió ${archivo.status} al pedir el archivo`);
    return res.redirect(302, destino);
  } catch (e) {
    console.error(e.message);
    return res.status(502).send("No pudimos preparar la descarga. Prueba de nuevo en unos minutos.");
  }
};
