/**
 * Comprobaciones complementarias de las tareas 1 a 3 (no requieren EVM).
 * Cubren fronteras y entradas que las 40 comprobaciones del caso no ejercitan.
 * Uso: node scripts/complementarias.mjs   → salidas/complementarias.json
 */
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { analizarRiesgos, autorizarRPC, validarDependencia } from '../src/actividad.mjs';

const esc = JSON.parse(readFileSync(new URL('../datos/escenarios.json', import.meta.url), 'utf8'));
const rpcInv = JSON.parse(readFileSync(new URL('../datos/configuraciones_rpc.json', import.meta.url), 'utf8'));
const copia = v => structuredClone(v);
const casos = [];
const caso = (tarea, nombre, fn) => casos.push({ tarea, nombre, fn });

// ---------- Tarea 1: analizarRiesgos (10) ----------
const base = () => copia(esc.mitigado);
caso(1, 'T1-01 51/49 entre dos operadores activa POW_MAYORITARIO', () => {
  const x = base(); x.poder = [{ operador: 'A', peso: 51 }, { operador: 'B', peso: 49 }];
  assert.deepEqual(analizarRiesgos(x), ['POW_MAYORITARIO']);
});
caso(1, 'T1-02 mayoría repartida en tres identidades del mismo operador', () => {
  const x = base(); x.poder = [{ operador: 'A', peso: 20 }, { operador: 'A', peso: 20 }, { operador: 'A', peso: 15 }, { operador: 'B', peso: 45 }];
  assert.deepEqual(analizarRiesgos(x), ['POW_MAYORITARIO']);
});
caso(1, 'T1-03 modelo PoS con 55 % no se etiqueta como mayoría PoW', () => {
  const x = base(); x.modelo = 'PoS'; x.poder = esc.elevado.poder;
  assert.deepEqual(analizarRiesgos(x), []);
});
caso(1, 'T1-04 peso total cero no produce división ni indicador', () => {
  const x = base(); x.poder = [{ operador: 'A', peso: 0 }, { operador: 'B', peso: 0 }];
  assert.deepEqual(analizarRiesgos(x), []);
});
caso(1, 'T1-05 un único validador no es concentración de identidades', () => {
  const x = base(); x.validadores = [{ id: 'v1', operador: 'A' }];
  assert.deepEqual(analizarRiesgos(x), []);
});
caso(1, 'T1-06 dos validadores del mismo operador sí son concentración', () => {
  const x = base(); x.validadores = [{ id: 'v1', operador: 'A' }, { id: 'v2', operador: 'A' }];
  assert.deepEqual(analizarRiesgos(x), ['IDENTIDADES_CONCENTRADAS']);
});
caso(1, 'T1-07 lista de pares vacía equivale a sin diversidad', () => {
  const x = base(); x.pares = [];
  assert.deepEqual(analizarRiesgos(x), ['PARES_SIN_DIVERSIDAD']);
});
caso(1, 'T1-08 confirmaciones por encima de la política no activan indicador', () => {
  const x = base(); x.confirmaciones = 6;
  assert.deepEqual(analizarRiesgos(x), []);
});
caso(1, 'T1-09 resultado ordenado alfabéticamente', () => {
  const r = analizarRiesgos(esc.elevado);
  assert.deepEqual(r, [...r].sort());
});
caso(1, 'T1-10 peso negativo o no numérico se rechaza', () => {
  for (const peso of [-5, '30', Number.NaN]) {
    const x = base(); x.poder = [{ operador: 'A', peso }, { operador: 'B', peso: 10 }];
    assert.throws(() => analizarRiesgos(x), TypeError);
  }
});

// ---------- Tarea 2: autorizarRPC (15) ----------
const pol = { token: 'a'.repeat(48), origen: 'https://campus.aula', metodos: rpcInv.objetivo.metodos };
const sol = (cambios = {}) => ({ autorizacion: `Bearer ${pol.token}`, origen: pol.origen, metodo: 'eth_chainId', ...cambios });
for (const metodo of rpcInv.objetivo.metodos)
  caso(2, `T2 método objetivo ${metodo} → 200`, () => assert.deepEqual(autorizarRPC(sol({ metodo }), pol), { permitido: true, codigo: 200 }));
for (const metodo of rpcInv.inicial.metodos.filter(m => !rpcInv.objetivo.metodos.includes(m)))
  caso(2, `T2 método del inventario inicial ${metodo} → 403`, () => assert.deepEqual(autorizarRPC(sol({ metodo }), pol), { permitido: false, codigo: 403 }));
caso(2, 'T2 sin cabecera de autorización → 401', () => assert.equal(autorizarRPC(sol({ autorizacion: undefined }), pol).codigo, 401));
caso(2, 'T2 token sin prefijo Bearer → 401', () => assert.equal(autorizarRPC(sol({ autorizacion: pol.token }), pol).codigo, 401));
caso(2, 'T2 prefijo en minúsculas (bearer) → 401', () => assert.equal(autorizarRPC(sol({ autorizacion: `bearer ${pol.token}` }), pol).codigo, 401));
caso(2, 'T2 token de igual longitud pero distinto → 401', () => assert.equal(autorizarRPC(sol({ autorizacion: `Bearer ${'b'.repeat(48)}` }), pol).codigo, 401));
caso(2, 'T2 credencial errónea y origen ajeno → 401 (la credencial va primero)', () =>
  assert.equal(autorizarRPC(sol({ autorizacion: 'Bearer x', origen: 'https://otro.aula' }), pol).codigo, 401));
caso(2, 'T2 origen con barra final → 403', () => assert.equal(autorizarRPC(sol({ origen: 'https://campus.aula/' }), pol).codigo, 403));
caso(2, 'T2 sin origen → 403', () => assert.equal(autorizarRPC(sol({ origen: undefined }), pol).codigo, 403));
caso(2, 'T2 política con token vacío falla cerrada → 401', () =>
  assert.equal(autorizarRPC(sol({ autorizacion: 'Bearer ' }), { ...pol, token: '' }).codigo, 401));

// ---------- Tarea 3: validarDependencia (16) ----------
const P = esc.dependencia.politica, M = esc.dependencia.mensaje;
const dep = cambios => validarDependencia({ ...M, ...cambios }, P);
caso(3, 'T3-01 entrada válida de referencia → true', () => assert.equal(dep({}), true));
caso(3, 'T3-02 nonce decimal 11.5 → false', () => assert.equal(dep({ nonce: 11.5 }), false));
caso(3, "T3-03 nonce en texto '11' → false", () => assert.equal(dep({ nonce: '11' }), false));
caso(3, 'T3-04 nonce anterior (9) → false', () => assert.equal(dep({ nonce: 9 }), false));
caso(3, 'T3-05 nonce fuera de entero seguro → false', () => assert.equal(dep({ nonce: Number.MAX_SAFE_INTEGER + 2 }), false));
caso(3, 'T3-06 edad negativa (−1) → false', () => assert.equal(dep({ edadSegundos: -1 }), false));
caso(3, 'T3-07 edad exactamente 60 s → true', () => assert.equal(dep({ edadSegundos: 60 }), true));
caso(3, 'T3-08 edad 0 s → true', () => assert.equal(dep({ edadSegundos: 0 }), true));
caso(3, 'T3-09 edad decimal 10.5 → false', () => assert.equal(dep({ edadSegundos: 10.5 }), false));
caso(3, "T3-10 pruebaValida 'true' (texto) → false", () => assert.equal(dep({ pruebaValida: 'true' }), false));
caso(3, 'T3-11 pruebaValida 1 → false', () => assert.equal(dep({ pruebaValida: 1 }), false));
caso(3, 'T3-12 fuentes [A, B, A] → false (repetición infla el recuento)', () => assert.equal(dep({ fuentes: ['fuenteA', 'fuenteB', 'fuenteA'] }), false));
caso(3, 'T3-13 tres fuentes distintas permitidas → true', () => assert.equal(dep({ fuentes: ['fuenteA', 'fuenteB', 'fuenteC'] }), true));
caso(3, 'T3-14 una sola fuente → false', () => assert.equal(dep({ fuentes: ['fuenteA'] }), false));
caso(3, 'T3-15 fuentes no es arreglo → false', () => assert.equal(dep({ fuentes: 'fuenteA,fuenteB' }), false));
caso(3, 'T3-16 dominio con mayúsculas distintas → false', () => assert.equal(dep({ redOrigen: 'Origen-Aula' }), false));

const resultados = [];
for (const c of casos) {
  try { c.fn(); resultados.push({ tarea: c.tarea, caso: c.nombre, estado: 'OK' }); }
  catch (e) { resultados.push({ tarea: c.tarea, caso: c.nombre, estado: 'FALLA', detalle: e.message }); }
  console.log(`[${resultados.at(-1).estado}] ${c.nombre}`);
}
const porTarea = t => resultados.filter(r => r.tarea === t);
const resumen = { total: resultados.length, correctas: resultados.filter(r => r.estado === 'OK').length,
  porTarea: { tarea1: porTarea(1).length, tarea2: porTarea(2).length, tarea3: porTarea(3).length }, resultados,
  alcance: 'Comprobaciones de funciones JavaScript sobre datos del caso; no ejecutan la EVM.' };
mkdirSync(new URL('../salidas/', import.meta.url), { recursive: true });
writeFileSync(new URL('../salidas/complementarias.json', import.meta.url), JSON.stringify(resumen, null, 2) + '\n');
console.log(`\nComprobaciones complementarias: ${resumen.correctas}/${resumen.total} (tarea 1: ${resumen.porTarea.tarea1}, tarea 2: ${resumen.porTarea.tarea2}, tarea 3: ${resumen.porTarea.tarea3})`);
if (resumen.correctas !== resumen.total) process.exitCode = 1;
