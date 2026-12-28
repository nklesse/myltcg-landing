// node prueba-reporte.js: revisa quién puede reportar y qué se anota, sin salir a internet.
const assert = require("node:assert");
const { generateKeyPairSync, sign } = require("node:crypto");
const reporte = require("./api/reporte.js");

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const ajena = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const bueno = { iss: "https://player-auth.services.api.unity.com", project_id: "2577197f-e378-47ab-8faf-20f7b82152e7", exp: Date.now() / 1000 + 60, sub: "jugador1" };
const llave = (cambios = {}, con = privateKey, alg = "RS256") => {
  const t = `${b64({ alg, kid: "k" })}.${b64({ ...bueno, ...cambios })}`;
  return `${t}.${sign("RSA-SHA256", Buffer.from(t), con).toString("base64url")}`;
};
const pedir = async (token, body = { texto: "Se cayó el juego", datos: "x" }, method = "POST") => {
  const r = {};
  const res = { setHeader() {}, status(c) { r.c = c; return res; }, send(b) { r.b = b; }, json(b) { r.b = b; } };
  await reporte({ method, headers: { authorization: `Bearer ${token}` }, body }, res);
  return r;
};
(async () => {
  let anotado, github = 201;
  global.fetch = async (url, o) => {
    if (url.endsWith("jwks.json")) return Response.json({ keys: [{ ...publicKey.export({ format: "jwk" }), kid: "k" }] });
    anotado = { url, ...JSON.parse(o.body) };
    return Response.json({ number: 5 }, { status: github });
  };
  console.error = () => {};
  assert.equal((await pedir(llave())).c, 503);
  process.env.GITHUB_REPORTES = "x";
  assert.equal((await pedir(llave(), undefined, "GET")).c, 405);
  for (const malo of ["", "a.b.c", llave({}, ajena), llave({ exp: 1 }), llave({ exp: undefined }), llave({ project_id: "otro" }), llave({ iss: "otro" }), llave({ sub: "" }), llave({}, privateKey, "none")])
    assert.equal((await pedir(malo)).c, 401);
  for (const body of [undefined, {}, { texto: "hola!" }, { texto: "   a  ", datos: "" }, { texto: ["hola!"], datos: "" }]) assert.equal((await pedir(llave({ sub: "otro" }), body === undefined ? null : body)).c, 400);
  assert.equal(anotado, undefined);

  assert.deepEqual(await pedir(llave(), { texto: "Hola @alguien\n```\n![x](y)", datos: "z".repeat(90000) }), { c: 201, b: { numero: 5 } });
  assert.ok(anotado.url.endsWith("/nklesse/myl_tcg/issues"));
  assert.ok(!anotado.title.includes("@") && anotado.body.startsWith("````text\nHola @alguien\n```\n![x](y)\n````"));
  assert.ok(anotado.body.length < 65536 && anotado.body.includes("jugador1"));
  for (let i = 1; i < 10; i++) assert.equal((await pedir(llave())).c, 201);
  assert.equal((await pedir(llave())).c, 429);
  assert.equal((await pedir(llave({ sub: "jugador2" }))).c, 201);
  github = 403;
  assert.equal((await pedir(llave({ sub: "jugador3" }))).c, 502);
  console.log("Todo bien");
})();
