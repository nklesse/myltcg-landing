// node prueba.js: revisa quién puede descargar y quién no, sin salir a internet.
const assert = require("node:assert");
const descarga = require("./api/descarga.js");
const pedir = async (query) => {
  const r = { h: {} };
  const res = { setHeader() {}, status(c) { r.c = c; return res; }, send(b) { r.b = b; }, json(b) { r.b = b; }, redirect(c, u) { r.c = c; r.u = u; } };
  await descarga({ query }, res);
  return r;
};
(async () => {
  let llamadas = 0;
  global.fetch = async (url) => (llamadas++, url.endsWith("/latest")
    ? Response.json({ tag_name: "v1.2.3", assets: [{ id: 1, name: "x-full.nupkg", size: 1 }, { id: 7, name: "MYLTCG-win-Setup.exe", size: 174845551 }] })
    : new Response(null, { status: 302, headers: { location: `https://temporal/${url.split("/").pop()}` } }));
  assert.equal((await pedir({ invitacion: "" })).c, 503);
  Object.assign(process.env, { INVITACION: "bueno", GITHUB_TOKEN: "x" });
  for (const invitacion of [undefined, "", "malo", ["bueno", "malo"]]) assert.equal((await pedir({ invitacion })).c, 403);
  assert.equal(llamadas, 0);
  assert.deepEqual((await pedir({ invitacion: "bueno", consulta: "" })).b, { version: "1.2.3", megas: 167 });
  assert.equal((await pedir({ invitacion: "bueno" })).u, "https://temporal/7");
  global.fetch = async () => new Response(null, { status: 401 });
  console.error = () => {};
  assert.equal((await pedir({ invitacion: "bueno" })).c, 502);
  console.log("Todo bien");
})();
