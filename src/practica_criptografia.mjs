// Importa createHash desde la biblioteca criptográfica nativa de Node.js.
// Esta función se utilizará para calcular SHA-256 sin instalar otra dependencia.
import { createHash } from "node:crypto";

// Importa las herramientas de ethers.js necesarias para el laboratorio:
// - Wallet: crea una identidad temporal y firma mensajes.
// - keccak256: calcula el resumen utilizado habitualmente en Ethereum.
// - toUtf8Bytes: convierte texto en una secuencia de bytes UTF-8.
// - verifyMessage: recupera la dirección relacionada con una firma y un mensaje.
import { Wallet, keccak256, toUtf8Bytes, verifyMessage } from "ethers";

// Calcula SHA-256 sobre cualquier secuencia de bytes.
// El resultado se conserva como Buffer para poder combinarlo con otros hashes.
function sha256Buffer(data) {
  return createHash("sha256").update(data).digest();
}

// Convierte el texto exactamente como fue escrito a UTF-8 y calcula SHA-256.
// Un espacio, una tilde o un salto de línea diferente producirán otro resultado.
function sha256Texto(texto) {
  return sha256Buffer(Buffer.from(texto, "utf8"));
}

// Concatena dos hashes en el orden recibido y calcula el hash del nodo padre.
// Cambiar izquierdo por derecho también modifica el resultado.
function combinarHashes(izquierdo, derecho) {
  return sha256Buffer(Buffer.concat([izquierdo, derecho]));
}

// Construye todos los niveles de un árbol de Merkle educativo.
// El primer nivel contiene el hash de cada texto; los niveles siguientes
// combinan los nodos por parejas hasta obtener una única raíz.
function construirArbol(valores) {
  // Impide construir un árbol sin hojas.
  if (valores.length === 0) {
    throw new Error("Se requiere al menos una hoja");
  }

  // Calcula el nivel inicial aplicando SHA-256 a cada operación.
  const niveles = [valores.map(sha256Texto)];

  // Continúa mientras el último nivel tenga más de un nodo.
  while (niveles.at(-1).length > 1) {
    const actual = niveles.at(-1);
    const siguiente = [];

    // Procesa los nodos del nivel actual por parejas.
    for (let i = 0; i < actual.length; i += 2) {
      const izquierdo = actual[i];

      // Si el número de nodos es impar, duplica el último únicamente
      // como una regla didáctica definida para este laboratorio.
      const derecho = actual[i + 1] ?? actual[i];

      // Calcula el padre de la pareja y lo agrega al nivel siguiente.
      siguiente.push(combinarHashes(izquierdo, derecho));
    }

    // Conserva el nuevo nivel para poder generar después una prueba.
    niveles.push(siguiente);
  }

  return niveles;
}

// Obtiene los hashes hermanos requeridos para demostrar la inclusión
// de una hoja sin compartir todas las operaciones del lote.
function crearPrueba(niveles, indice) {
  const prueba = [];
  let posicion = indice;

  // Recorre el árbol desde las hojas hasta el nivel anterior a la raíz.
  for (let nivel = 0; nivel < niveles.length - 1; nivel += 1) {
    const nodos = niveles[nivel];

    // XOR con 1 cambia un índice par por su impar contiguo y viceversa.
    const indiceHermano = posicion ^ 1;

    // Cuando no existe un hermano por tratarse del último nodo impar,
    // utiliza el propio nodo según la regla definida al construir el árbol.
    const hermano = nodos[indiceHermano] ?? nodos[posicion];

    // Registra el lado del hermano porque el orden modifica el hash padre.
    prueba.push({
      lado: posicion % 2 === 0 ? "derecha" : "izquierda",
      hash: hermano.toString("hex")
    });

    // Calcula la posición del nodo padre en el nivel siguiente.
    posicion = Math.floor(posicion / 2);
  }

  return prueba;
}

// Reconstruye la raíz desde una hoja y su prueba de inclusión.
// Devuelve true únicamente cuando la raíz calculada coincide con la esperada.
function verificarPrueba(valor, prueba, raizEsperada) {
  // Inicia la reconstrucción con el hash de la hoja recibida.
  let actual = sha256Texto(valor);

  // Combina el hash actual con cada hermano respetando su posición.
  for (const paso of prueba) {
    const hermano = Buffer.from(paso.hash, "hex");

    actual = paso.lado === "izquierda"
      ? combinarHashes(hermano, actual)
      : combinarHashes(actual, hermano);
  }

  // Compara la raíz reconstruida con la raíz comprometida por el lote.
  return actual.toString("hex") === raizEsperada;
}

// Define una orden legítima y una copia cuyo importe fue modificado.
const mensajeOriginal =
  "TX03: Autorizar pago de 25 unidades al proveedor A";

const mensajeAlterado =
  "TX03: Autorizar pago de 250 unidades al proveedor A";

// Calcula SHA-256 sobre las dos versiones para observar el efecto
// que produce una modificación pequeña en el contenido.
console.log(
  "SHA-256 original :",
  sha256Texto(mensajeOriginal).toString("hex")
);

console.log(
  "SHA-256 alterado :",
  sha256Texto(mensajeAlterado).toString("hex")
);

// Calcula también Keccak-256 sobre los bytes UTF-8 de cada mensaje.
console.log(
  "Keccak original  :",
  keccak256(toUtf8Bytes(mensajeOriginal))
);

console.log(
  "Keccak alterado  :",
  keccak256(toUtf8Bytes(mensajeAlterado))
);

// Representa un lote interno de cuatro órdenes procesadas en la jornada.
const operaciones = [
  "TX01: Autorizar pago de 5 unidades al proveedor X",
  "TX02: Autorizar pago de 8 unidades al proveedor Y",
  mensajeOriginal,
  "TX04: Autorizar pago de 2 unidades al proveedor Z"
];

// Construye el árbol y obtiene su raíz.
const arbol = construirArbol(operaciones);
const raiz = arbol.at(-1)[0].toString("hex");

// Selecciona la tercera operación, cuyo índice es 2 porque el arreglo
// comienza a contar desde cero, y genera su prueba de inclusión.
const indiceObjetivo = 2;
const prueba = crearPrueba(arbol, indiceObjetivo);

console.log("\nRaíz de Merkle educativa:", raiz);

// Verifica la operación original usando la prueba creada para el lote.
console.log(
  "Prueba original válida   :",
  verificarPrueba(operaciones[indiceObjetivo], prueba, raiz)
);

// Repite la verificación con el contenido alterado. El resultado esperado
// es false porque esa hoja no permite reconstruir la misma raíz.
console.log(
  "Prueba alterada válida   :",
  verificarPrueba(mensajeAlterado, prueba, raiz)
);

// Genera una identidad temporal exclusivamente para el laboratorio.
// La clave privada existe en memoria, pero no se imprime ni se guarda.
const identidadTemporal = Wallet.createRandom();

// Firma únicamente el mensaje original con la identidad temporal.
const firma = await identidadTemporal.signMessage(mensajeOriginal);

// Recupera una dirección usando el mensaje original y la firma.
const direccionOriginal = verifyMessage(mensajeOriginal, firma);

// Repite la recuperación con el mensaje alterado y la misma firma.
const direccionAlterada = verifyMessage(mensajeAlterado, firma);

console.log("\nDirección temporal       :", identidadTemporal.address);

// La dirección recuperada para el mensaje original debe coincidir.
console.log(
  "Firma válida original    :",
  direccionOriginal === identidadTemporal.address
);

// La dirección recuperada para el contenido alterado no debe coincidir.
console.log(
  "Firma válida alterada    :",
  direccionAlterada === identidadTemporal.address
);

// Confirma que el programa no expuso el secreto durante la demostración.
console.log("Clave privada impresa    : no");
