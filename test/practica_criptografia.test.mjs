import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const archivoActual = fileURLToPath(import.meta.url);
const raizRepositorio = resolve(dirname(archivoActual), "..");
const programa = resolve(
  raizRepositorio,
  "src",
  "practica_criptografia.mjs"
);

test("el laboratorio produce las verificaciones esperadas", () => {
  const resultado = spawnSync(process.execPath, [programa], {
    cwd: raizRepositorio,
    encoding: "utf8"
  });

  assert.equal(resultado.status, 0, resultado.stderr);
  assert.match(resultado.stdout, /Prueba original válida\s+: true/);
  assert.match(resultado.stdout, /Prueba alterada válida\s+: false/);
  assert.match(resultado.stdout, /Firma válida original\s+: true/);
  assert.match(resultado.stdout, /Firma válida alterada\s+: false/);
  assert.match(resultado.stdout, /Clave privada impresa\s+: no/);
});
