/** Tareas 1 a 3 de CacaoAndes. Las tareas 4 a 7 están en contracts/. */
import { timingSafeEqual } from 'node:crypto';

export function analizarRiesgos(escenario) {
  const riesgos = [];

  // Tarea 1a: el peso PoW se agrupa por operador antes de calcular la proporción.
  // Contar identidades no sirve: un operador puede repartir su cómputo en varias.
  const pesoPorOperador = new Map();
  let pesoTotal = 0;
  for (const { operador, peso } of escenario.poder) {
    // Un peso negativo o no numérico falsearía la proporción: se rechaza la entrada.
    if (typeof peso !== 'number' || !Number.isFinite(peso) || peso < 0) throw new TypeError('Peso de cómputo inválido.');
    pesoPorOperador.set(operador, (pesoPorOperador.get(operador) ?? 0) + peso);
    pesoTotal += peso;
  }
  // Solo se aplica a PoW y con mayoría estricta (> 50 %). La mitad exacta no se marca.
  if (escenario.modelo === 'PoW' && pesoTotal > 0) {
    const mayor = Math.max(...pesoPorOperador.values());
    if (mayor / pesoTotal > 0.5) riesgos.push('POW_MAYORITARIO');
  }

  // Tarea 1b: varias identidades de validador con un único propietario (condición Sybil).
  const propietarios = new Set(escenario.validadores.map(v => v.operador));
  if (escenario.validadores.length > 1 && propietarios.size === 1) riesgos.push('IDENTIDADES_CONCENTRADAS');

  // Tarea 1c: menos de dos proveedores entre los pares facilita el aislamiento (eclipse).
  const proveedores = new Set(escenario.pares.map(p => p.proveedor));
  if (proveedores.size < 2) riesgos.push('PARES_SIN_DIVERSIDAD');

  // Tarea 1d: decidir con menos confirmaciones que la política expone a reorganizaciones.
  if (escenario.confirmaciones < escenario.confirmacionesRequeridas) riesgos.push('CONFIRMACION_INSUFICIENTE');

  return riesgos.sort();
}

export function autorizarRPC(solicitud, politica) {
  // 1) Credencial: comparación en tiempo constante. timingSafeEqual exige igual longitud,
  //    por eso primero se comparan longitudes (una longitud distinta ya es un rechazo).
  // Una política sin token fallaría abierta (bastaría enviar "Bearer "): se rechaza.
  if (typeof politica.token !== 'string' || politica.token.length === 0) return { permitido: false, codigo: 401 };
  const esperada = Buffer.from(`Bearer ${politica.token}`, 'utf8');
  const recibida = Buffer.from(String(solicitud.autorizacion ?? ''), 'utf8');
  const credencialOk = recibida.length === esperada.length && timingSafeEqual(recibida, esperada);
  if (!credencialOk) return { permitido: false, codigo: 401 };

  // 2) Origen: control adicional; no reemplaza a la credencial porque un cliente
  //    fuera del navegador puede declarar cualquier Origin.
  if (solicitud.origen !== politica.origen) return { permitido: false, codigo: 403 };

  // 3) Método: lista blanca de lectura. Escritura y administración quedan fuera.
  if (!Array.isArray(politica.metodos) || !politica.metodos.includes(solicitud.metodo)) {
    return { permitido: false, codigo: 403 };
  }
  return { permitido: true, codigo: 200 };
}

export function validarDependencia(mensaje, politica) {
  // Dominio de origen y prueba preparada (pruebaValida no es una verificación criptográfica).
  if (mensaje.redOrigen !== politica.redOrigen) return false;
  if (mensaje.pruebaValida !== true) return false;

  // Nonce estrictamente creciente: evita reutilizar un mensaje ya procesado.
  if (!Number.isSafeInteger(mensaje.nonce) || mensaje.nonce <= politica.ultimoNonce) return false;

  // Vigencia: entre 0 y maxEdadSegundos, ambos inclusive.
  const edad = mensaje.edadSegundos;
  if (!Number.isSafeInteger(edad) || edad < 0 || edad > politica.maxEdadSegundos) return false;

  // Fuentes: al menos dos identificadores distintos, sin repeticiones y todos permitidos.
  // Una lista como [A, B, A] se rechaza porque infla el recuento aparente de fuentes.
  if (!Array.isArray(mensaje.fuentes)) return false;
  const distintas = new Set(mensaje.fuentes);
  if (distintas.size < 2 || distintas.size !== mensaje.fuentes.length) return false;
  return mensaje.fuentes.every(f => politica.fuentesPermitidas.includes(f));
}
