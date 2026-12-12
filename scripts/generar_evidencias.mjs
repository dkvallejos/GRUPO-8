/**
 * Ejecuta toda la práctica en orden y deja las evidencias en evidencias/:
 *  - consola/NN_*.txt: cada archivo empieza con el comando y termina con su código de salida.
 *  - resultados.json, almacenamiento.json, demostracion.json y recibos.json de UNA misma ejecución.
 *  - complementarias.json, grupos/resultados-*.json, LECTURA.md, verificacion_evidencias.json.
 *  - MANIFIESTO.json: SHA-256 de cada archivo y resultado del control de secretos.
 * Uso: node scripts/generar_evidencias.mjs
 *      node scripts/generar_evidencias.mjs --solo-manifiesto   (recalcula MANIFIESTO.json, p. ej. tras añadir capturas)
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Interface } from 'ethers';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const EVID = join(RAIZ, 'evidencias');
const SAL = join(RAIZ, 'salidas');
const soloManifiesto = process.argv.includes('--solo-manifiesto');
const resumen = [];
if (!soloManifiesto) {
// Se conserva evidencias/capturas/ (imágenes de la consola); el resto se regenera.
for (const n of (() => { try { return readdirSync(EVID); } catch { return []; } })()) if (n !== 'capturas') rmSync(join(EVID, n), { recursive: true, force: true });
rmSync(SAL, { recursive: true, force: true });
mkdirSync(join(EVID, 'consola'), { recursive: true });
mkdirSync(join(EVID, 'grupos'), { recursive: true });

const pasos = [
  ['01_version', 'node', ['--version']],
  ['02_diagnostico', 'node', ['scripts/diagnostico.mjs']],
  ['03_pruebas_base', 'node', ['--test', 'test/base.test.mjs']],
  ['04_grupo_red', 'node', ['scripts/ejecutar.mjs', '--grupo=red']],
  ['05_grupo_rpc', 'node', ['scripts/ejecutar.mjs', '--grupo=rpc']],
  ['06_grupo_dependencias', 'node', ['scripts/ejecutar.mjs', '--grupo=dependencias']],
  ['07_grupo_contrato', 'node', ['scripts/ejecutar.mjs', '--grupo=contrato']],
  ['08_grupo_actualizacion', 'node', ['scripts/ejecutar.mjs', '--grupo=actualizacion']],
  ['09_ejecucion_completa', 'node', ['scripts/ejecutar.mjs']],
  ['10_pruebas_48', 'node', ['--test', 'test/base.test.mjs', 'test/actividad.test.mjs']],
  ['11_complementarias', 'node', ['scripts/complementarias.mjs']],
];
function correr(nombre, cmd, args) {
  const r = spawnSync(cmd, args, { cwd: RAIZ, encoding: 'utf8', env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' } });
  const texto = `$ ${[cmd, ...args].join(' ')}\n\n${(r.stdout ?? '') + (r.stderr ?? '')}\n[código de salida: ${r.status}]\n`;
  writeFileSync(join(EVID, 'consola', `${nombre}.txt`), texto);
  resumen.push({ paso: nombre, comando: [cmd, ...args].join(' '), codigoSalida: r.status });
  console.log(`${r.status === 0 ? 'OK   ' : 'FALLA'} ${nombre}`);
  return r.status;
}
for (const [n, c, a] of pasos) correr(n, c, a);

// Productos de la ejecución completa (paso 09): una misma sesión EVM.
for (const f of ['resultados.json', 'almacenamiento.json', 'demostracion.json', 'recibos.json', 'complementarias.json'])
  cpSync(join(SAL, f), join(EVID, f));
for (const f of readdirSync(SAL).filter(f => f.startsWith('resultados-')))
  cpSync(join(SAL, f), join(EVID, 'grupos', f));

// LECTURA.md: interpretación de recibos y estado.
const demo = JSON.parse(readFileSync(join(EVID, 'demostracion.json'), 'utf8'));
const res = JSON.parse(readFileSync(join(EVID, 'resultados.json'), 'utf8'));
const iface = new Interface([
  'event OperacionRegistrada(bytes32 indexed referencia, address indexed operador, uint256 cantidad, uint256 acumulado, uint256 dia)',
  'event Paused(address account)', 'event Unpaused(address account)',
  'event Upgraded(address indexed implementation)', 'event Initialized(uint64 version)',
]);
const fmt = n => Number(n).toLocaleString('es-ES');
const filas = demo.recibos.map(r => {
  const ev = r.logs.map(l => { try { return iface.parseLog(l); } catch { return null; } }).filter(Boolean)[0];
  let detalle = '—';
  if (ev?.name === 'OperacionRegistrada') detalle = `cantidad ${fmt(ev.args.cantidad)}, acumulado ${fmt(ev.args.acumulado)}, día UTC ${ev.args.dia}`;
  else if (ev?.name === 'Initialized') detalle = `versión ${ev.args.version}`;
  return `| ${r.bloque} | ${r.etapa} | ${r.status} | ${fmt(r.gasUsado)} | ${r.logs.length} | ${ev?.name ?? 'ninguno'} | ${detalle} |`;
});
const a = demo.antesActualizacion, d = demo.despuesActualizacion, f = demo.final;
const igual = (x, y) => (x === y ? 'se conserva' : 'cambia');
const c01 = res.resultados.find(r => r.caso.startsWith('C01'))?.evidencia;
const c03 = res.resultados.find(r => r.caso.startsWith('C03'))?.evidencia;
const lectura = `# Lectura de recibos y estado

Generado por \`node scripts/generar_evidencias.mjs\` a partir de \`demostracion.json\` y \`recibos.json\` (misma ejecución que \`resultados.json\`).

## Consulta, transacción aceptada y transacción revertida

| Tipo | Ejemplo | ¿Entra en un bloque? | Gas | Logs | Estado |
|---|---|---|---|---|---|
| Consulta \`view\` (\`eth_call\`) | C02 y H04 | No: \`eth_blockNumber\` igual antes y después | No se paga | — | Sin cambios (total 0) |
| Transacción aceptada | C01 | Sí, status 1 | ${fmt(c01?.gasUsado ?? 0)} | 1 (${c01?.evento ?? ''}) | Cambia total y referencia |
| Transacción revertida | C03 (cuenta externa) | Sí, status 0 | ${fmt(c03?.gasUsado ?? 0)} | ${c03?.logs ?? 0} | Sin cambios |

## Recibos de la demostración final

| Bloque | Etapa | Status | Gas | Logs | Evento | Detalle |
|---:|---|:---:|---:|---:|---|---|
${filas.join('\n')}

El bloque que falta entre la reanudación y el primer registro de V2 es el bloque vacío que se mina al avanzar un día (\`evm_increaseTime\` + \`evm_mine\`).

## Estado del proxy antes y después de actualizar

| Dato | Antes (V1) | Después (V2) | Lectura |
|---|---|---|---|
| Dirección del proxy | \`${a.proxy}\` | \`${d.proxy}\` | ${igual(a.proxy, d.proxy)} |
| Versión | ${a.version} | ${d.version} | cambia (esperado) |
| Slot ERC-1967 de implementación | \`…${a.implementacionSlot.slice(-40)}\` | \`…${d.implementacionSlot.slice(-40)}\` | cambia (esperado) |
| Slot 0 totalProcesado | ${fmt(BigInt(a.slots[0]))} | ${fmt(BigInt(d.slots[0]))} | ${igual(a.slots[0], d.slots[0])} |
| Slot 1 limitePorOperacion | ${fmt(BigInt(a.slots[1]))} | ${fmt(BigInt(d.slots[1]))} | ${igual(a.slots[1], d.slots[1])} |
| Slot 2 limiteDiario | ${fmt(BigInt(a.slots[2]))} | ${fmt(BigInt(d.slots[2]))} | ${igual(a.slots[2], d.slots[2])} |
| Slots 3 y 4 (mappings) | base del mapping | base del mapping | ${igual(a.slots[3] + a.slots[4], d.slots[3] + d.slots[4])} |
| Slot 5 limiteGlobal | ${fmt(BigInt(a.slots[5]))} | ${fmt(BigInt(d.slots[5]))} | nuevo valor (initializeV2) |
| Pausado | ${a.pausado} | ${d.pausado} | reanudado |

Antes de la frontera global el total era ${fmt(demo.antesFrontera.total)}; al final es ${fmt(f.total)}.
`;
writeFileSync(join(EVID, 'LECTURA.md'), lectura);

correr('12_verificacion_evidencias', 'node', ['scripts/verificar_evidencias.mjs']);

}
// MANIFIESTO.json con SHA-256.
const archivos = readdirSync(EVID, { recursive: true }).map(String).filter(n => statSync(join(EVID, n)).isFile() && n !== 'MANIFIESTO.json').sort();
const verif = JSON.parse(readFileSync(join(EVID, 'verificacion_evidencias.json'), 'utf8'));
const secretos = verif.controles.find(c => c.control.startsWith('Sin claves'));
const manifiesto = {
  generado: 'node scripts/generar_evidencias.mjs', node: process.versions.node, plataforma: process.platform,
  pasos: soloManifiesto ? JSON.parse(readFileSync(join(EVID, 'MANIFIESTO.json'), 'utf8')).pasos : resumen,
  controlSecretos: { ok: secretos?.ok ?? false, detalle: secretos?.detalle ?? '', nota: 'Las claves de las cuentas de desarrollo, el mnemónico y el token de la pasarela no se escriben en las evidencias.' },
  archivos: archivos.map(n => ({ archivo: relative(EVID, join(EVID, n)).replaceAll('\\', '/'), bytes: statSync(join(EVID, n)).size,
    sha256: createHash('sha256').update(readFileSync(join(EVID, n))).digest('hex') })),
};
writeFileSync(join(EVID, 'MANIFIESTO.json'), JSON.stringify(manifiesto, null, 2) + '\n');
const fallas = resumen.filter(p => p.codigoSalida !== 0).length;
console.log(`\nPasos correctos: ${resumen.length - fallas}/${resumen.length}. Archivos en el manifiesto: ${manifiesto.archivos.length}.`);
if (fallas) process.exitCode = 1;
