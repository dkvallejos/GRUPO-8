/**
 * Revisión de coherencia de las evidencias entregadas en evidencias/.
 * No ejecuta la EVM: solo lee los cuatro archivos de una misma sesión y comprueba
 * que cuenten la misma historia (estado, recibos, logs y almacenamiento) y que no
 * contengan claves privadas, mnemónicos ni credenciales temporales.
 *
 * Uso: node scripts/verificar_evidencias.mjs [carpeta]   (por defecto evidencias/)
 */
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Interface, HDNodeWallet, Mnemonic } from 'ethers';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const carpeta = resolve(RAIZ, process.argv[2] ?? 'evidencias');
const leer = n => JSON.parse(readFileSync(join(carpeta, n), 'utf8'));
const caso = JSON.parse(readFileSync(resolve(RAIZ, 'datos/caso.json'), 'utf8'));
const resultados = leer('resultados.json');
const almacenamiento = leer('almacenamiento.json');
const demostracion = leer('demostracion.json');
const recibos = leer('recibos.json');

const controles = [];
const comprobar = (nombre, condicion, detalle = '') => controles.push({ control: nombre, ok: Boolean(condicion), ...(detalle ? { detalle } : {}) });
const evento = new Interface(['event OperacionRegistrada(bytes32 indexed referencia, address indexed operador, uint256 cantidad, uint256 acumulado, uint256 dia)']);
const decodificar = log => { try { return evento.parseLog(log); } catch { return null; } };

// 1. Resultados de las 40 comprobaciones.
comprobar('40 comprobaciones del caso correctas', resultados.total === 40 && resultados.correctas === 40 && resultados.errores === 0,
  `${resultados.correctas}/${resultados.total}, errores ${resultados.errores}, pendientes ${resultados.pendientes}`);
const porGrupo = {};
for (const r of resultados.resultados) porGrupo[r.grupo] = (porGrupo[r.grupo] ?? 0) + (r.estado === 'OK' ? 1 : 0);
comprobar('Reparto por capa 4/8/6/13/9', JSON.stringify(porGrupo) === JSON.stringify({ red: 4, rpc: 8, dependencias: 6, contrato: 13, actualizacion: 9 }), JSON.stringify(porGrupo));

// 2. Almacenamiento: prefijo intacto y limiteGlobal al final.
const ant = almacenamiento.original.map(x => `${x.label}@${x.slot}:${x.offset}:${x.type}`);
const sig = almacenamiento.siguiente.map(x => `${x.label}@${x.slot}:${x.offset}:${x.type}`);
comprobar('Prefijo de storage V1 conservado en V2', almacenamiento.compatible && ant.every((x, i) => x === sig[i]), ant.join(' | '));
comprobar('limiteGlobal añadido al final (slot 5)', sig.length === ant.length + 1 && sig.at(-1) === 'limiteGlobal@5:0:t_uint256', sig.at(-1));
comprobar('almacenamiento.json coincide con el incluido en demostracion.json',
  JSON.stringify(almacenamiento) === JSON.stringify(demostracion.almacenamiento));

// 3. Misma sesión: recibos.json es la copia exacta de demostracion.recibos.
comprobar('recibos.json pertenece a la misma ejecución que demostracion.json', JSON.stringify(recibos) === JSON.stringify(demostracion.recibos));
const u03 = resultados.resultados.find(r => r.caso.startsWith('U03'))?.evidencia;
comprobar('Proxy de U03 (resultados) igual al proxy de la demostración', u03?.antes?.proxy === demostracion.antesActualizacion.proxy, demostracion.antesActualizacion.proxy);

// 4. Recibos: aceptados con status 1 y evento; revertidos con status 0, gas > 0 y sin logs.
const bloques = recibos.map(r => r.bloque);
comprobar('Bloques estrictamente crecientes', bloques.every((b, i) => i === 0 || b > bloques[i - 1]), bloques.join(','));
const tabla = recibos.map(r => {
  const ev = r.logs.map(decodificar).find(Boolean);
  return { etapa: r.etapa, bloque: r.bloque, status: r.status, gasUsado: Number(r.gasUsado), logs: r.logs.length,
    ...(ev ? { cantidad: Number(ev.args.cantidad), acumulado: Number(ev.args.acumulado), diaUTC: Number(ev.args.dia) } : {}) };
});
const revertidos = tabla.filter(r => r.etapa.startsWith('rechazo'));
const aceptados = tabla.filter(r => !r.etapa.startsWith('rechazo'));
comprobar('Revertidos: status 0, gas > 0 y 0 logs', revertidos.length === 3 && revertidos.every(r => r.status === 0 && r.gasUsado > 0 && r.logs === 0));
comprobar('Aceptados: status 1 y al menos un log', aceptados.length === 8 && aceptados.every(r => r.status === 1 && r.logs > 0));
const registros = tabla.filter(r => r.cantidad !== undefined);
comprobar('Eventos de registro con cantidades 600, 700, 600, 100',
  JSON.stringify(registros.map(r => r.cantidad)) === JSON.stringify([caso.primera, caso.segunda, caso.aceptadaV2, caso.fronteraGlobal]));
comprobar('Acumulados emitidos 600, 1300, 1900, 2000', JSON.stringify(registros.map(r => r.acumulado)) === JSON.stringify([600, 1300, 1900, 2000]));
comprobar('Registros V2 en un día UTC posterior a los de V1', registros[2].diaUTC > registros[1].diaUTC && registros[0].diaUTC === registros[1].diaUTC,
  registros.map(r => r.diaUTC).join(','));

// 5. Estado antes y después de actualizar.
const a = demostracion.antesActualizacion, d = demostracion.despuesActualizacion, f = demostracion.final;
comprobar('Dirección del proxy conservada', a.proxy === d.proxy && d.proxy === f.proxy, a.proxy);
comprobar('Slot ERC1967 de implementación cambia', a.implementacionSlot !== d.implementacionSlot, `${a.implementacionSlot.slice(-40)} -> ${d.implementacionSlot.slice(-40)}`);
comprobar('Versión V1 -> V2', a.version === 'V1' && d.version === 'V2');
comprobar('Total, límites y slots 0-4 conservados tras actualizar',
  a.total === d.total && a.limiteOperacion === d.limiteOperacion && a.limiteDiario === d.limiteDiario && a.slots.slice(0, 5).every((s, i) => s === d.slots[i]),
  `total ${a.total}, unitario ${a.limiteOperacion}, diario ${a.limiteDiario}`);
comprobar('Slot 5 pasa de 0 a 2000 (limiteGlobal)', BigInt(a.slots[5]) === 0n && BigInt(d.slots[5]) === BigInt(caso.limiteGlobal));
comprobar('Antes de la frontera 1900 y final exactamente 2000', demostracion.antesFrontera.total === '1900' && f.total === String(caso.limiteGlobal) && BigInt(f.slots[0]) === 2000n);
comprobar('Contrato reanudado al final', d.pausado === false && f.pausado === false);

// 6. Ausencia de secretos: claves de las cuentas de desarrollo, mnemónico y tokens.
const MNEMONICO = 'test test test test test test test test test test test junk'; // cuentas públicas de desarrollo de Hardhat
const claves = Array.from({ length: 20 }, (_, i) => HDNodeWallet.fromMnemonic(Mnemonic.fromPhrase(MNEMONICO), `m/44'/60'/0'/0/${i}`).privateKey.slice(2).toLowerCase());
const archivos = readdirSync(carpeta, { recursive: true }).map(String).filter(n => statSync(join(carpeta, n)).isFile());
const hallazgos = [];
for (const n of archivos) {
  const texto = readFileSync(join(carpeta, n), 'utf8');
  const bajo = texto.toLowerCase();
  if (claves.some(k => bajo.includes(k))) hallazgos.push(`${n}: clave privada de cuenta de desarrollo`);
  if (bajo.includes(MNEMONICO)) hallazgos.push(`${n}: mnemónico`);
  if (/bearer\s+[0-9a-f]{16,}/i.test(texto)) hallazgos.push(`${n}: credencial Bearer`);
  if (/"(privatekey|private_key|mnemonic|token|password|secret)"\s*:/i.test(texto)) hallazgos.push(`${n}: campo sensible`);
}
comprobar('Sin claves privadas, mnemónicos ni tokens en evidencias/', hallazgos.length === 0, hallazgos.length ? hallazgos.join('; ') : `${archivos.length} archivos revisados`);

const informe = { carpeta: 'evidencias/', total: controles.length, correctos: controles.filter(c => c.ok).length, controles,
  recibos: tabla, alcance: 'Revisión de coherencia sobre archivos de una misma sesión local. No sustituye la ejecución de las pruebas.' };
writeFileSync(join(carpeta, 'verificacion_evidencias.json'), JSON.stringify(informe, null, 2) + '\n');
for (const c of controles) console.log(`[${c.ok ? 'OK' : 'FALLA'}] ${c.control}${c.detalle ? ` (${c.detalle})` : ''}`);
console.log(`\nControles de coherencia: ${informe.correctos}/${informe.total}`);
if (informe.correctos !== informe.total) process.exitCode = 1;
