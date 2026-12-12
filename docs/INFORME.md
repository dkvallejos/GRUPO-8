# Informe de la práctica de la semana 2

Maestría en Ciberseguridad, UIDE. Seguridad Blockchain y Smart Contracts, Semana 2.

Grupo 8. Integrantes:

1. Cevallos Toro, Henry Paul
2. Sandoval Robayo, Erick Fabian
3. Vallejos Tapia, Diana Carolina

Fecha: 12 de diciembre de 2026
Versión de Node.js: 24.24.0 (npm ci --ignore-scripts con el package-lock.json entregado)
Identificador de entrega o commit: último commit de la rama principal; las evidencias están en el commit "Evidencias de una misma ejecución: 40/40 comprobaciones y 48/48 pruebas" (ver `CHANGELOG.md` y `git log`).

Base de trabajo: el archivo del taller `semana2-seguridad-blockchain-main.zip` (30 archivos, idénticos al repositorio inicial del docente). Sobre esa base se aplicaron las siete tareas y se regeneraron las evidencias.

Resultado global: **40/40 comprobaciones del caso**, **48/48 pruebas automáticas** (8 base + 40 del caso) y **21/21 controles de coherencia** sobre las evidencias. Estado inicial antes de nuestros cambios: 6/40 comprobaciones, 34 pendientes y 0 errores (`evidencias/registros/estado_inicial_6de40.txt`).

## Material utilizado y cómo se integró

La entrega reúne todo el material del taller. Las copias de referencia están en `material_referencia/`.

| Material | Uso en la solución |
|---|---|
| Escenario de estudio, Semana 2 (PDF) | Fuente de requisitos: cantidades 600/700/200/800/600/100, límites 800/1.400/2.000, roles, secuencia de actualización, pasos esperados y entregables. Cada paso esperado se analiza en la sección del mismo nombre. |
| `semana2-seguridad-blockchain-main.zip` (taller) | Base de trabajo. Se verificó que sus 30 archivos coinciden con el repositorio inicial del docente; sobre él se resolvieron las siete tareas y se generaron las evidencias. |
| `semana2_mediruta.zip` (laboratorio guiado) | Referencia para entender herramientas y reglas. No se copiaron sus datos: se adaptaron las reglas a CacaoAndes (tabla de abajo). |
| package.json, package-lock.json, hardhat.config.js, .nvmrc, .gitignore y README sueltos | Se compararon por hash: son idénticos a los del taller y del laboratorio (Node 24, Hardhat 3.0.9, ethers 6.15.0, solc 0.8.30, OpenZeppelin 5.4.0). Por eso la instalación con `npm ci --ignore-scripts` es reproducible. El README suelto es el del laboratorio MediRuta. |
| Demostraciones HTML de clase (Puente Aula) | *Ataques a redes blockchain*: 51 %, Sybil, eclipse y doble gasto, base del Paso 1 y de la Tarea 1. *Ejecución de un smart contract*: estado antes/después, evento, gas y reversión, base del Paso 3. *Infraestructura y operación*: "dos RPC, un proveedor", prueba pendiente y oráculo vencido, base de las Tareas 2 y 3 y del Paso 2. |
| Informe de la Semana 1 del Grupo 8 | Continuidad: en la semana 1 separamos la clave de actor (firma eventos) de la clave de validador (vota bloques) para limitar el impacto de un compromiso. En esta semana aplicamos el mismo principio a los roles del contrato: administrador, operador, seguridad y actualizador en cuentas distintas. |

**Adaptación de MediRuta (laboratorio) a CacaoAndes (taller):**

| Parámetro | MediRuta | CacaoAndes | Consecuencia en las pruebas |
|---|---:|---:|---|
| Unidad | unidades de registro | sacos autorizados | Solo cambia la interpretación del negocio |
| Límite por operación | 1.000 | 800 | C06 rechaza 801; C07 acepta 800 |
| Límite diario | 1.800 | 1.400 | 600 + 700 = 1.300; +200 = 1.500 se rechaza |
| Límite global V2 | 2.500 | 2.000 | 800 se rechaza (2.100), 600 deja 1.900, 100 llega a 2.000, +1 se rechaza |
| Acumulado al actualizar | 1.700 | 1.300 | U03 conserva 1.300 en el slot 0 (`0x514`) |

Las reglas (orden de validación, roles, pausa, día UTC, layout) son las mismas; lo que cambia son los datos de `datos/caso.json`, que no se modificaron porque el taller ya los trae con los valores de CacaoAndes.

## Arquitectura y alcance

**Participantes del negocio:** productor, cooperativa, transportista y exportador comparten autorizaciones de despacho expresadas en sacos autorizados. No se transfieren activos.

**Funciones técnicas del piloto (cuatro cuentas distintas + una externa):**

| Cuenta | Rol en el contrato | Qué puede hacer | Qué NO puede hacer (demostrado) |
|---|---|---|---|
| 0 administrador | `DEFAULT_ADMIN_ROLE` | Configuración inicial, gestionar roles, `initializeV2` durante pausa | No registra operaciones (no tiene OPERADOR) |
| 1 operador | `OPERADOR` | `registrar` cuando no hay pausa | No puede pausar (C12) ni actualizar (U02) |
| 2 seguridad | `SEGURIDAD` | `pausar` y `reanudar` | No registra ni actualiza |
| 3 actualizador | `ACTUALIZADOR` | `upgradeToAndCall` solo si está pausado | No actualiza sin pausa (U02, `ExpectedPause`) |
| 4 externa | ninguno | Conoce la dirección del proxy | Su `registrar` revierte con `AccessControlUnauthorizedAccount` (C03) |

**Componentes y límites de confianza:**

1. *Capa de red (datos preparados):* `datos/escenarios.json` describe dos escenarios PoW. Se analizan con `analizarRiesgos`; no hay red real.
2. *Interfaz RPC:* el inventario recibido (`datos/configuraciones_rpc.json > inicial`) expone `0.0.0.0`, sin autenticación, con `eth_sendTransaction`, `admin_peers` y `personal_unlockAccount`, sin límite de cuerpo ni de sesión. Ese servicio no se inicia. Se usa la pasarela local de `src/pasarela.mjs` en `127.0.0.1`, con la política de `autorizarRPC` y un techo fijo de métodos de lectura.
3. *Dependencias externas (datos preparados):* mensaje con dominio, nonce, vigencia, fuentes y `pruebaValida`, validado por `validarDependencia`.
4. *Ejecución EVM local (real):* Hardhat 3.0.9 (EDR) en memoria, chainId 31337, Solidity 0.8.30 con objetivo Shanghai. Aquí sí hay transacciones, recibos, gas, eventos y almacenamiento reales, pero en un solo proceso: no demuestra consenso ni independencia entre organizaciones.
5. *Contratos:* `ReglasOperativas` (biblioteca sin estado), `RegistroV1` (roles, pausa, referencias, límite unitario y diario, UUPS), `RegistroV2` (límite global al final del layout) y `ProxyRegistro` (ERC1967).

**Qué se conserva de la semana 1:** la idea de que un registro íntegro y trazable (firmas, hash, historial) no basta: en esta semana el problema es que una operación perfectamente registrada puede ser contraria a la política si la interfaz, los permisos o las dependencias aceptan instrucciones incorrectas. Por eso los controles nuevos se ponen *alrededor* del registro (RPC, dependencias) y *dentro* de la lógica que cambia el estado (roles, pausa, límites, actualización).

## Aplicación de las siete tareas

| Tarea | Requisito | Implementación | Comprobaciones relacionadas |
|---|---|---|---|
| 1 | Riesgos por recurso, identidad, pares y confirmación | `src/actividad.mjs > analizarRiesgos`: sumamos el peso por operador en un `Map` antes de calcular la proporción; `POW_MAYORITARIO` solo si `modelo === 'PoW'`, total > 0 y proporción estrictamente > 0,5. Identidades concentradas si hay más de un validador y un único propietario; pares sin diversidad si hay menos de 2 proveedores; confirmación insuficiente si observadas < requeridas. Devolvemos el arreglo ordenado. | R01 a R04 |
| 2 | Credencial, origen y métodos | `autorizarRPC`: comparamos `Bearer ${token}` con `timingSafeEqual` después de comprobar longitudes iguales (401). Luego origen exacto (403) y método en lista blanca (403). Solo con las tres devuelve `{permitido:true, codigo:200}`. | P01 a P04 y H01 a H04 |
| 3 | Dependencias y vigencia | `validarDependencia`: dominio igual, `pruebaValida === true` (estricto, no "truthy"), nonce entero seguro > `ultimoNonce`, edad entera entre 0 y 60 inclusive, al menos 2 fuentes distintas y todas permitidas. | D01 a D06 |
| 4 | Validación elemental de operaciones | `ReglasOperativas.validarOperacion`: `ReferenciaVacia` si `bytes32(0)`, `CantidadCero` si 0, `LimiteUnitarioExcedido` si `cantidad > limite` (800 se acepta). | C04 a C07 |
| 5 | Registro, unicidad, límite diario y eventos | `RegistroV1.registrar` con `onlyRole(OPERADOR) whenNotPaused` intactos. Orden: biblioteca, referencia repetida, día = `block.timestamp / 1 days`, `procesadoPorDia[dia] + cantidad <= limiteDiario`, `_comprobarLimiteExtra`, y recién después escrituras (referencia, total, día) y `emit OperacionRegistrada`. | C01 a C13 |
| 6 | Actualización con rol y pausa | `_authorizeUpgrade`: `_checkRole(ACTUALIZADOR)` y luego `_requirePaused()`. No tocamos la herencia UUPS ni el slot. | U02 a U04 |
| 7 | Límite global y configuración segura | `RegistroV2._comprobarLimiteExtra`: `ConfiguracionV2Pendiente` si `limiteGlobal == 0`; `LimiteGlobalExcedido` si `totalProcesado + cantidad > limiteGlobal`. `limiteGlobal` queda al final (slot 5). | U05 a U09 |

No modificamos nombres, parámetros, variables, orden de almacenamiento, modificadores, pruebas ni datos. En el código del laboratorio, `git diff 48e53fb..HEAD -- contracts src test datos` solo cambia el cuerpo de las siete funciones que tenían `PENDIENTE` (más comentarios explicativos). Lo demás que agregamos es nuevo y está aparte: `scripts/verificar_evidencias.mjs`, la carpeta `evidencias/`, la documentación y el `CHANGELOG.md`.

## Registro de decisiones

| Decisión | Alternativa | Justificación | Riesgo o limitación |
|---|---|---|---|
| **Indicadores de red y confirmaciones.** Agrupar el peso PoW por operador y aplicar la regla de mayoría solo a PoW, con mayoría estricta. | Contar cuentas/validadores, o usar `>= 50 %`, o aplicar el mismo umbral a cualquier red. | En el escenario elevado el operador A tiene 30 + 25 = 55 %, pero B tiene la identidad individual más grande (45). Si no agrupo, ninguna identidad supera 50 % y el riesgo pasa desapercibido. R04 confirma que 50/50 no es mayoría estricta. R03 confirma que la regla no se aplica a un modelo permisionado: allí el poder viene de la membresía y de la gobernanza, no del cómputo. | Los datos de "operador" y "proveedor" son supuestos de entrada: si alguien declara operadores falsos, el análisis no lo detecta. Una lista vacía (R02) solo dice que no se activaron estas cuatro reglas, no que la red sea segura. |
| **Métodos permitidos y autenticación RPC.** Credencial obligatoria primero (401), luego origen (403) y lista blanca de lectura (403). | Confiar solo en el origen/CORS; o lista negra de métodos peligrosos; o exponer el nodo con firewall. | El origen lo puede declarar cualquier cliente fuera del navegador (curl), por eso no reemplaza a la credencial. La lista blanca (`eth_chainId`, `eth_blockNumber`, `eth_call`, `eth_getTransactionReceipt`) elimina por diseño `eth_sendTransaction`, `admin_*` y `personal_*`; una lista negra falla abierta ante un método nuevo. `timingSafeEqual` evita filtrar el token por tiempo de respuesta. | Token estático compartido, sin TLS, sin identidad por organización ni rotación; el límite de sesión es en un proceso, no distribuido. |
| **Verificación y conservación de datos externos.** Validar dominio, prueba, nonce creciente, vigencia y fuentes distintas y permitidas. | Aceptar cualquier dato firmado por una sola fuente; o tolerar nonce igual; o no limitar la edad. | Cada condición corta un ataque concreto: dominio distinto (mensaje de otra red), nonce ≤ último (reproducción), edad > 60 s (dato vencido), fuentes repetidas (una sola fuente disfrazada de dos). | `pruebaValida` es un booleano preparado, no una prueba criptográfica. La función no persiste el nonce. Nombres distintos de fuentes no prueban independencia real. |
| **Roles y responsabilidad administrativa.** Cuatro roles en cuentas distintas, con modificadores intactos. | Un solo `owner` (Ownable) con todas las funciones. | La separación hace que comprometer al operador no permita pausar ni actualizar (C12, U02) y que la cuenta externa no registre (C03). El inicializador rechaza cuentas repetidas o cero (`ConfiguracionInvalida`). | El administrador conserva `DEFAULT_ADMIN_ROLE` y puede otorgarse cualquier rol: es un punto único de poder. No hay multifirma ni timelock. |
| **Límites por operación, día y acumulado global.** 800 / 1.400 por día UTC / 2.000 global, con `<=` en las tres fronteras. | Ventana móvil de 24 h; límite global solo off-chain; usar `<` (estricto). | El enunciado dice que la cantidad exactamente igual al límite es aceptable (C07, C10, U08). El día UTC (`block.timestamp / 1 days`) es simple y verificable en el recibo (campo `dia` del evento). Validar todo antes de escribir hace que una reversión no deje rastros (C09: la referencia rechazada sigue en `false`). | Con día UTC se pueden registrar 1.400 a las 23:59 y otros 1.400 a las 00:00 (2.800 en dos minutos). `block.timestamp` puede ser ajustado ligeramente por quien produce el bloque. |
| **Procedimiento de actualización.** UUPS con `_checkRole(ACTUALIZADOR)` primero y `_requirePaused()` después; V2 se configura en pausa por el administrador; seguridad reanuda. | Proxy Transparente con ProxyAdmin; o permitir actualizar sin pausa; o validar pausa antes que rol. | Con el rol primero, una cuenta no autorizada recibe `AccessControlUnauthorizedAccount` y no aprende nada del estado de pausa (U02). La pausa evita registrar operaciones con lógica a medio configurar. V2 sin configurar falla cerrada (`ConfiguracionV2Pendiente`, U05) y `initializeV2` no acepta un límite menor al acumulado (U04). | En UUPS la lógica de actualización vive en la implementación: si una V3 olvidara `_authorizeUpgrade`, el proxy quedaría sin control. La comparación de layout solo cubre las variables del caso. |

## Evidencias

Todas las evidencias de `evidencias/` vienen de **una misma ejecución** (`node scripts/ejecutar.mjs`), comprobado por `scripts/verificar_evidencias.mjs` (proxy `0x2B9E…9BfE` igual en `resultados.json > U03` y en `demostracion.json`; `recibos.json` idéntico a `demostracion.recibos`).

| Requisito | Comando o prueba | Esperado | Obtenido | Archivo y lectura del resultado |
|---|---|---|---|---|
| Consulta y transacción | C02, H04 y recibo "registro V1 primera" | La consulta `view` no crea bloque ni cambia storage; la transacción sí | C02: `eth_blockNumber` igual antes y después y `totalProcesado` sigue en 0. H04: `eth_call` por la pasarela devuelve 0. Transacción: bloque 4, status 1, gas 105.537, 1 log `OperacionRegistrada` | `resultados.json` (C01 `gasUsado: 105537`), `recibos.json` etapa 1 |
| Reversión con gas y sin logs | Recibo "rechazo del exceso diario" | status 0, gas > 0, 0 logs, total sin cambio | Bloque 6, status 0, gas 40.422, logs `[]`; el total siguió en 1.300 | `recibos.json` etapa 3; `demostracion.json > antesActualizacion.total = 1300` |
| Acceso sin rol y pausa | C03, C11, C12, U02 | Externa y operador rechazados; registro rechazado en pausa | C03: `AccessControlUnauthorizedAccount`, status 0, gas 29.459, 0 logs. C11: `EnforcedPause`. C12: operador no pausa. U02: operador no actualiza y actualizador sin pausa recibe `ExpectedPause` | `resultados.json` (C03 evidencia), `registros/grupo_contrato.txt` |
| Fronteras unitarias y diarias | C04 a C10 | 0, vacía, 801 y repetida rechazadas; 800 aceptada; 1.400 exacto aceptado y 1 más rechazado | Todas OK | `registros/grupo_contrato.txt` |
| RPC autorizado y rechazado | P01 a P04, H01 a H04 | 200 con credencial, origen y método; 401/403/429 en los demás | H01 chainId 31337; H02 401; H03 200, 200, 429; P04 bloquea `admin_peers`, `personal_unlockAccount`, `eth_sendTransaction` | `registros/grupo_rpc.txt`, `grupos/resultados-rpc.json` |
| Dependencia no admitida | D02 a D06 | `false` para prueba falsa, dominio, nonce 10, edad 61, fuentes repetidas o desconocidas | Todas OK; D01 (nonce 11, edad 10, fuenteA+fuenteB) `true` | `registros/grupo_dependencias.txt` |
| Preservación del storage y roles | U01, U03 y demostración | Prefijo slots 0 a 4 igual; `limiteGlobal` en slot 5; misma dirección y código del proxy; roles y referencias conservados; slot ERC1967 cambia | Slots 0 a 2 = `0x514` (1.300), `0x320` (800), `0x578` (1.400) antes y después; slot 5 pasa de 0 a `0x7d0` (2.000); implementación `…14a710d3…` → `…b8ebeeb3…` | `almacenamiento.json`, `demostracion.json > antesActualizacion / despuesActualizacion` |
| Frontera global exacta | U06 a U08 y demostración | Día nuevo: 800 rechazado (2.100), 600 aceptado (1.900), 100 aceptado (2.000), 1 rechazado | Bloques 12 (status 0), 13 (status 1, acumulado 1.900), 14 (status 1, acumulado 2.000), 15 (status 0). Final total 2.000 | `recibos.json` etapas 8 a 11; `demostracion.json > final.total = 2000` |

### Lectura de los recibos de la demostración final

| Bloque | Etapa | Status | Gas | Logs (evento) | Lectura |
|---:|---|:---:|---:|---|---|
| 4 | registro V1 primera (600) | 1 | 105.537 | OperacionRegistrada, acumulado 600, día 20738 | Primera escritura: tres slots pasan de 0 a distinto de 0 |
| 5 | registro V1 segunda (700) | 1 | 71.337 | OperacionRegistrada, acumulado 1.300 | Cuesta 34.200 menos: `totalProcesado` y `procesadoPorDia[dia]` ya no estaban en cero (2 × (22.100 − 5.000) = 34.200) |
| 6 | rechazo del exceso diario (200) | 0 | 40.422 | ninguno | Se incluyó, pagó gas, pero ni la referencia ni el total cambiaron |
| 7 | pausa | 1 | 51.986 | Paused | Seguridad congela el registro |
| 8 | upgrade V2 | 1 | 40.013 | Upgraded | Cambia el slot ERC1967, no la dirección |
| 9 | configuración V2 (2.000) | 1 | 61.915 | Initialized(2) | Escribe slot 5; `reinitializer(2)` impide repetir |
| 10 | reanudar | 1 | 30.175 | Unpaused | Seguridad reabre |
| 11 | (bloque vacío) | | | | `evm_increaseTime` + `evm_mine` para el día siguiente; por eso no hay recibo |
| 12 | rechazo exceso global (800) | 0 | 44.877 | ninguno | 1.300 + 800 = 2.100 > 2.000, aunque el día es nuevo |
| 13 | registro legítimo V2 (600) | 1 | 90.891 | OperacionRegistrada, acumulado 1.900, día 20739 | El día cambió (nuevo slot de `procesadoPorDia`), el global no |
| 14 | frontera global exacta (100) | 1 | 73.779 | OperacionRegistrada, acumulado 2.000 | `<=` permite llegar exactamente al límite |
| 15 | rechazo después de frontera (1) | 0 | 44.865 | ninguno | La unidad siguiente se rechaza |

Observación sobre gas: el rechazo de la cuenta externa (C03, 29.459) es más barato que el rechazo diario (40.422) porque falla en el modificador `onlyRole`, antes de leer el estado del día. Los dos rechazos globales (44.877 y 44.865) cuestan algo más porque ejecutan la biblioteca, la lectura diaria y además la lectura de `limiteGlobal`. No convertimos el gas a dinero: es una medida de ejecución local.

**Simulación previa vs. transacción enviada:** `src/entorno.mjs` primero hace `staticCall` (un `eth_call`) para conocer el nombre del error y luego envía la transacción con `gasLimit` explícito de 1.000.000. Sin el gas explícito, la estimación fallaría y la transacción ni siquiera se enviaría, así que no habría recibo de fallo que analizar. La simulación sirve para diagnosticar; solo el recibo con status 0 prueba que la reversión se incluyó en un bloque y consumió gas.

### Una prueba positiva y una negativa por capa

| Capa | Prueba positiva | Prueba negativa | Cómo respalda la decisión |
|---|---|---|---|
| Red y confianza | R02: escenario mitigado (A 40, B 35, C 25; tres propietarios; dos proveedores; 3/3 confirmaciones) → `[]` | R01: escenario elevado → los 4 indicadores. R03/R04 como frontera | Solo al agrupar por operador aparece el 55 % de A. R03 justifica no trasladar la regla PoW a redes permisionadas. |
| Interfaz RPC | P01 y H01: credencial, origen y `eth_chainId` → 200 y chainId 31337 | P02/H02 → 401; P04 → 403 para `eth_sendTransaction`, `admin_peers`, `personal_unlockAccount`; H03 → 429 | Confirma el orden credencial → origen → método y que la escritura queda fuera aunque el token sea correcto. |
| Dependencias | D01: dominio `origen-aula`, nonce 11 > 10, edad 10 s, fuenteA y fuenteB → `true` | D04: nonce 10 (= último) → `false`; también D02, D03, D05, D06 | Muestra que la reproducción de un mensaje se corta con el nonce, pero también que la función depende de que alguien le pase el último nonce correcto. |
| Contrato V1 | C01: operador registra 600 → status 1, evento, gas 105.537, `referencias` en `true` | C03: cuenta externa → status 0, 0 logs; C08: referencia repetida; C11: registro en pausa → `EnforcedPause` | Conocer la dirección no da autorización; la unicidad y la pausa se aplican en la cadena, no en la aplicación. |
| Actualización | U03: tras actualizar, mismo proxy, mismo código del proxy, total 1.300, límites, roles y `BASE-1` conservados | U02: operador → `AccessControlUnauthorizedAccount`; actualizador sin pausa → `ExpectedPause`; U05: V2 sin configurar → `ConfiguracionV2Pendiente` | Justifica la secuencia pausa → upgrade → configurar → reanudar y el fallo cerrado. |
| Límite global V2 | U07/U08: 600 y luego 100 → total exacto 2.000 | U06: 800 → `LimiteGlobalExcedido`; U08: 1 más → rechazado; U09: unitario, diario y pausa siguen activos en V2 | El cambio de día reinicia solo el criterio diario. La ampliación no borra los controles de V1. |

### Verificación propia de las evidencias

Agregamos `scripts/verificar_evidencias.mjs` (no modifica nada del laboratorio) para revisar que los cuatro archivos cuenten la misma historia y no contengan secretos. Resultado: **21/21** (`evidencias/verificacion_evidencias.json`). Deriva las 20 claves privadas de las cuentas de desarrollo de Hardhat (mnemónico público de prueba) y busca que **no** aparezcan, junto con `Bearer`, `token`, `privateKey`, `mnemonic`, `password` y `secret`.

Para comprobar que el control realmente detecta algo hicimos dos pruebas negativas en una copia fuera del repositorio: (1) agregamos un archivo con la clave privada de la cuenta 0 y un campo `token` → el control falló como debía (20/21); (2) cambiamos `final.total` a 2001 → falló "Antes de la frontera 1900 y final exactamente 2000". En el primer intento la clave que pegamos estaba mal copiada y el control no la detectó; lo revisamos derivando la clave con ethers y repetimos la prueba con el valor correcto. Lo dejamos anotado porque una prueba negativa mal construida puede dar una falsa sensación de seguridad.

### Inconsistencias encontradas y cómo las resolví

1. El README indicaba que al clonar se creaba `semana1-autonomo-cacaoandes` y luego pedía `cd s2-seguridad-blockchain`; la carpeta real es `semana2-seguridad-blockchain`. Lo corregimos.
2. `docs/VERIFICACION.md` describía solo el estado inicial (6/40). Agregamos el estado resuelto que obtuvimos, sin borrar el inicial.
3. `scripts/diagnostico.mjs` sigue imprimiendo "En el autónomo están pendientes" aunque ya estén resueltas. No lo cambiamos porque es material del docente y no afecta el resultado; lo dejamos documentado.
4. `salidas/` está en `.gitignore`, así que copiamos los cuatro productos y los parciales por grupo a `evidencias/` desde la misma corrida.
5. El docente verificó con Node 24.22.1 y nosotros usamos 24.24.0; como las dependencias se instalaron con `npm ci` desde el lockfile, el diagnóstico y las 48 pruebas dieron igual.

## Análisis de los pasos esperados

### Paso 1. Analizar señales de red y confianza

- **Elevado:** A suma 55 % del cómputo con dos identidades (30 + 25), los tres validadores pertenecen a A, los dos pares usan el mismo proveedor y hay 1 confirmación de 3 exigidas. Resultado R01: `CONFIRMACION_INSUFICIENTE, IDENTIDADES_CONCENTRADAS, PARES_SIN_DIVERSIDAD, POW_MAYORITARIO`.
- **Mitigado:** 40/35/25 entre tres operadores, tres propietarios, dos proveedores y 3/3 confirmaciones → `[]`.
- **Concentración de recursos vs. multiplicación de identidades:** son cosas distintas. La primera es cuánto poder real controla alguien (55 % de A); la segunda es cuántas caras usa para parecer varios (tres validadores de A). Contar cuentas o nodos engaña en ambos sentidos: tres nodos pueden ser una sola organización (Sybil) y un operador puede repartir su cómputo para que ninguna identidad pase de 50 %.
- **Sybil:** se favorece cuando crear identidades es barato y no hay verificación de quién está detrás (IDENTIDADES_CONCENTRADAS). **Eclipse:** se favorece cuando todos los pares dependen del mismo proveedor; quien lo controle puede aislar al nodo y mostrarle otra cadena (PARES_SIN_DIVERSIDAD). **Reorganización:** si la aplicación decide con 1 confirmación cuando la política pide 3, una historia que luego cambie puede revertir una autorización que ya se dio por buena; con 55 % de cómputo, A podría construir una rama más larga.
- **Lo que no demuestran los datos:** que haya ocurrido un ataque. Son condiciones de riesgo. Tampoco una lista vacía prueba seguridad: solo dice que esas cuatro reglas no se activaron (podría haber colusión entre A y B, o datos de propiedad falsos).
- **Por qué el umbral no se traslada:** en PoS el poder es la participación económica y los umbrales relevantes suelen ser 1/3 y 2/3; en una red permisionada (BFT o similar) el poder viene de quién fue admitido como validador. Por eso R03 exige `[]` aunque el peso sea 55/45.
- **Relación con CacaoAndes:** si las cuatro organizaciones dependieran de un mismo proveedor de nube, un mismo administrador de claves o un mismo integrador, el riesgo sería parecido a IDENTIDADES_CONCENTRADAS aunque haya cuatro nombres. **Evidencia adicional para probar independencia:** contratos y responsables legales distintos por nodo, claves generadas y custodiadas por cada organización (idealmente en HSM), proveedores de infraestructura y ASN distintos, registro de quién opera cada validador y auditoría externa.

### Paso 2. Restringir consultas y validar dependencias

| Atributo | Inventario inicial | Objetivo | Control que lo implementa |
|---|---|---|---|
| Host | `0.0.0.0` (todas las interfaces) | `127.0.0.1` | B04: pasarela ligada a loopback |
| Autenticación | no | sí | `autorizarRPC` → 401 (P02, H02) |
| Métodos | incluye `eth_sendTransaction`, `admin_peers`, `personal_unlockAccount` | solo lectura: `eth_chainId`, `eth_blockNumber`, `eth_call`, `eth_getTransactionReceipt` | lista blanca → 403 (P04) + techo fijo en la pasarela |
| Límite de cuerpo | ninguno | 2.048 bytes | B06 → 413 |
| Límite de sesión | ninguno | 8 | H03 (con 2 para la prueba) → 429 |

- **Propósito de cada control:** la credencial dice *quién* llama (autenticación); el origen es una restricción adicional para clientes de navegador, no una identidad; el método define *qué* puede hacer (autorización mínima). Por eso el orden es credencial, origen, método: no tiene sentido evaluar permisos de alguien no autenticado.
- **Consultas reales a la EVM:** H01 obtiene chainId 31337 a través de HTTP; H04 hace `eth_call` a `totalProcesado` por la pasarela y recibe 0 sin escribir nada.
- **Prueba de origen en un sistema real:** la produciría un verificador independiente (cliente ligero de la red origen, comité de oráculos con firmas umbral o un contrato verificador de pruebas de Merkle) y la verificaría un contrato en la cadena destino, no la aplicación JavaScript.
- **Conservación del nonce:** debería guardarse en un contrato (por ejemplo `mapping(bytes32 => uint256) ultimoNonce` por dominio y emisor) y actualizarse en la **misma transacción** que ejecuta la operación autorizada, para que no haya ventana entre "validé" y "registré".
- **Qué impediría que una dependencia comprometida influya:** que el contrato vuelva a verificar (no confiar en el booleano de la aplicación), al menos dos fuentes independientes de verdad (umbral), límites de cantidad en cadena (aunque la dependencia mienta, no puede superar 800/1.400/2.000), pausa por seguridad y que la referencia de la operación se derive del hash del mensaje validado, para vincular validación y ejecución.

### Paso 3. Ejecutar V1 e interpretar sus efectos

- Mantuvimos `onlyRole(OPERADOR) whenNotPaused`. Validamos todo antes de escribir (patrón checks-effects) y emitimos el evento al final.
- Casos: cantidad 0 → `CantidadCero` (C04); referencia vacía → `ReferenciaVacia` (C05); 801 → `LimiteUnitarioExcedido` (C06); 800 → aceptada (C07); repetida → `ReferenciaRepetida` (C08); 600 + 700 + 200 → `LimiteDiarioExcedido` y la referencia rechazada queda en `false` (C09); 800 + 600 = 1.400 exacto aceptado y 1 más rechazado (C10).
- **Almacenamiento, recibos, logs y gas:** ver la tabla de recibos. La transacción revertida del bloque 6 fue incluida y consumió 40.422 de gas, pero no dejó logs ni cambió `totalProcesado` (1.300). La EVM deshace todas las escrituras de la llamada; lo único que queda es el recibo de fallo y el gas pagado.
- **Simulación vs. envío:** ver la explicación de `staticCall` y gas explícito arriba.

### Paso 4. Preparar y comprobar la actualización

- **Herencia y layout:** V2 hereda de V1 y agrega `limiteGlobal` al final. `almacenamiento.json` muestra `totalProcesado@0`, `limitePorOperacion@1`, `limiteDiario@2`, `procesadoPorDia@3`, `referencias@4` idénticos en etiqueta, slot, offset y tipo, y `limiteGlobal@5`. Las variables de OpenZeppelin 5 (roles, pausa, inicialización) usan almacenamiento con espacio de nombres (ERC-7201), por eso no ocupan los slots 0 a 5.
- **Permiso:** `_checkRole(ACTUALIZADOR)` + `_requirePaused()` (U02).
- **Secuencia demostrada (bloques 7 a 10):** seguridad pausa → actualizador ejecuta `upgradeToAndCall(V2, 0x)` → administrador `initializeV2(2000)` en pausa → seguridad reanuda.
- **Qué se conserva (U03 y demostración):** dirección `0x2B9E…9BfE`, código del proxy (`eth_getCode` igual), total 1.300, límites 800 y 1.400, `procesadoPorDia` del día, referencia `BASE-1`, roles OPERADOR y ACTUALIZADOR.
- **Qué cambia:** el slot ERC1967 `0x3608…2bbc` pasa de `…14a710d3…` a `…b8ebeeb3…`, y el slot 5 de 0 a 2.000.
- **Conservar dirección no es conservar estado:** la dirección se mantiene siempre que se use el proxy, incluso si la nueva implementación es incompatible. Si V2 hubiera insertado `limiteGlobal` antes de `totalProcesado`, la dirección sería la misma pero `limiteGlobal` leería 1.300 y todo se desplazaría. Por eso se compara el layout y además se verifican valores (slots 0 a 4 iguales antes y después).
- **Cuándo detener o mantener la pausa:** layout incompatible; cualquier prueba de regresión fallida; el slot de implementación no coincide con el hash aprobado del bytecode; `initializeV2` revierte o se configuró un valor distinto al aprobado; cambia algún rol; o aparece una operación inesperada durante la ventana. En esos casos el contrato debe quedar pausado hasta que el comité decida.

### Paso 5. Verificar fronteras y regresión

- V1: 600 + 700 = 1.300; 200 más el mismo día → 1.500 > 1.400, rechazado (bloque 6).
- Actualización con 1.300 conservado.
- Día siguiente (bloque 11 vacío, día 20738 → 20739): 800 → 2.100 > 2.000 rechazado (bloque 12, aunque el diario lo habría permitido); 600 → 1.900 aceptado; 100 → 2.000 exacto aceptado; 1 → rechazado.
- **Por qué el tiempo afecta solo al diario:** `procesadoPorDia` está indexado por `block.timestamp / 1 days`; al cambiar el día se usa una clave nueva que empieza en 0. `totalProcesado` no tiene índice temporal; es un acumulado histórico que nunca se reinicia.
- **Regresión en V2 (U09):** 801 rechazado, 800 + 600 = 1.400 en el día aceptado y 1 más rechazado, y registro en pausa rechazado.
- **Snapshots vs. recorrido final:** cada una de las 40 comprobaciones corre dentro de `evm_snapshot` / `evm_revert`, por eso no se contaminan entre sí. La demostración se ejecuta después sin revertir y sus recibos (bloques 4 a 15) son los únicos que forman una historia continua. No mezclamos archivos de corridas distintas.

### Paso 6. Emitir una recomendación sustentada

Ver las secciones "Procedimiento de cambio", "Controles demostrados y controles que requieren gobierno externo" y "Recomendación y mejoras".

## Procedimiento de cambio

| Etapa | Responsable | Acción | Evidencia de salida | Criterio para detenerse |
|---|---|---|---|---|
| 1. Proponer | Equipo de desarrollo | Rama con V2, CHANGELOG, diff de contratos | Commit identificado | Cambios fuera del alcance aprobado |
| 2. Revisar código y dependencias | Seguridad + revisor externo | `npm ci --ignore-scripts`, diagnóstico, 48 pruebas, revisión del diff y del lockfile | `registros/pruebas_48.txt`, `diagnostico.txt` | Cualquier prueba fallida o dependencia no fijada |
| 3. Comparar almacenamiento | Seguridad | `almacenamiento.json` (U01) | `compatible: true`, nueva variable al final | Prefijo distinto |
| 4. Aprobar | Comité del consorcio (las cuatro organizaciones) | Aprobación plural del hash del bytecode de V2 y del valor 2.000 | Acta | Falta de quórum |
| 5. Pausar | Cuenta SEGURIDAD | `pausar()` | Recibo con `Paused` | No hay pausa confirmada |
| 6. Actualizar | Cuenta ACTUALIZADOR | `upgradeToAndCall(V2, 0x)` | Recibo con `Upgraded`; slot ERC1967 = dirección aprobada | Slot distinto al aprobado |
| 7. Configurar | Cuenta administrador | `initializeV2(2000)` en pausa | Recibo con `Initialized(2)`; slot 5 = 2.000 | Revierte o valor distinto |
| 8. Verificar | Seguridad | Estado: proxy, código, roles, total, límites, referencias; `verificar_evidencias.mjs` | `demostracion.json`, `verificacion_evidencias.json` | Cualquier diferencia → **mantener la pausa** |
| 9. Reanudar | Cuenta SEGURIDAD | `reanudar()` | Recibo con `Unpaused` | Verificación incompleta |
| 10. Monitorear | Seguridad + operación | Revisar eventos de las primeras operaciones | Logs `OperacionRegistrada` | Rechazos o aceptaciones inesperados → pausar |

**Sobre una sustitución posterior (rollback):** volver a V1 no es automáticamente seguro. V1 no conoce `limiteGlobal`, así que al volver se perdería ese control aunque el slot 5 siga escrito, y si se quisiera volver a V2 el `reinitializer(2)` ya fue consumido. Una sustitución tendría que ser una V3 que conserve el layout completo (slots 0 a 5), pase la misma comparación y las pruebas de regresión, y se ejecute con la misma secuencia de pausa y aprobación.

## Controles demostrados y controles que requieren gobierno externo

| Demostrado en la ejecución (con evidencia) | Requiere mecanismos externos o gobierno adicional |
|---|---|
| Separación de cuatro roles y rechazo de cuenta externa (C03, C12, U02) | Identidad verificada de quién controla cada cuenta y custodia de claves (HSM, procedimientos) |
| Pausa efectiva y reanudación solo por seguridad (C11, bloques 7 y 10) | Decidir cuándo pausar y quién responde fuera de horario |
| Unicidad de referencias (C08) | Que la referencia corresponda a un despacho real (vínculo con documentos de la cooperativa y el exportador) |
| Límites unitario, diario y global con fronteras exactas (C06, C07, C10, U06 a U09) | Que 800/1.400/2.000 sean los límites correctos para el negocio y quién los puede cambiar |
| Reversión incluida con gas y sin logs (bloques 6, 12, 15) | Monitoreo y alertas sobre reversiones repetidas |
| Actualización con rol + pausa y conservación del estado (U02 a U05) | Multifirma y timelock: hoy una sola cuenta por rol decide y el administrador puede otorgarse cualquier rol |
| RPC: credencial, origen, lista blanca, cuerpo y sesión (P01 a P04, H01 a H04, B04 a B08) | TLS, gestión y rotación de credenciales por organización, rate limiting distribuido, WAF |
| Validación de dependencias con datos preparados (D01 a D06) | Verificación criptográfica real del origen, persistencia del nonce en cadena, independencia real de fuentes |
| Indicadores de riesgo de red sobre datos preparados (R01 a R04) | Una red distribuida realmente desplegada, con operadores y proveedores independientes |

## Reflexión crítica

1. **¿Por qué el indicador de mayoría PoW no debe aplicarse al número de cuentas de cualquier red?** Porque en PoW lo que da control es el cómputo, no la cantidad de cuentas. Una organización puede tener muchas cuentas y poco cómputo, o una sola con la mayoría. En PoS el recurso es la participación y en una red permisionada es la membresía y el quórum del protocolo; los umbrales son distintos (por ejemplo, 1/3 para detener un BFT). R03 lo comprueba: con modelo `permisionado` y 55/45 no se marca.
2. **¿Qué condiciones pueden favorecer Sybil, eclipse o decisiones prematuras ante reorganizaciones? ¿Qué no demuestran los datos?** Identidades baratas y sin verificar (Sybil), pares de un solo proveedor (eclipse) y confirmaciones por debajo de la política, sobre todo si un operador tiene mayoría (reorganización). Los datos no demuestran que haya un ataque, ni que los operadores "distintos" del escenario mitigado sean realmente independientes.
3. **¿Qué protege una credencial RPC y qué no protege validar solamente el origen?** La credencial exige un secreto que solo tiene el cliente autorizado; sin ella H02 devuelve 401. El origen lo declara el cliente: un script fuera del navegador puede enviar `Origin: https://campus.aula`. Validar solo el origen sería como no tener autenticación. Aun así, la credencial no protege si se filtra (sin TLS viaja en claro) ni identifica a qué organización pertenece.
4. **¿Qué garantías faltan al usar `pruebaValida` y nombres de fuentes como entradas preparadas?** Falta saber quién verificó la prueba, con qué algoritmo y sobre qué estado de la otra red; cualquiera puede escribir `true`. Los nombres `fuenteA` y `fuenteB` no garantizan que no sean el mismo proveedor ni que no estén coludidas. Y como el nonce no se persiste, dos validaciones con el mismo `ultimoNonce` aceptarían el mismo mensaje.
5. **¿Por qué una consulta `view` y una transacción revertida tienen efectos diferentes sobre inclusión y gas?** La consulta se ejecuta localmente con `eth_call`, no se firma ni se incluye en un bloque, así que no consume gas pagado ni cambia el estado (C02: mismo número de bloque). La transacción revertida sí se firmó, se incluyó (bloque 6) y el validador ejecutó código hasta el `revert`, por eso cobra 40.422 de gas aunque deshaga las escrituras y no deje eventos.
6. **¿Qué debe conservarse además de la dirección del proxy al actualizar?** El layout de almacenamiento (mismo orden, tipos y slots), los valores (total, límites, acumulado diario, referencias), los roles y sus titulares, el estado de pausa esperado, el código del proxy y los controles previos (unitario, diario, pausa, unicidad). La dirección por sí sola no dice nada sobre si los datos se interpretan bien.
7. **¿Qué poder conserva el administrador y qué aporta una multifirma o demora temporal?** Con `DEFAULT_ADMIN_ROLE` puede otorgar y revocar cualquier rol, incluso darse ACTUALIZADOR y SEGURIDAD y hacer solo todo el ciclo de cambio. Una multifirma (por ejemplo 3 de 4 organizaciones) obliga a aprobaciones plurales; un timelock hace públicas las acciones con anticipación para que los demás puedan revisarlas, objetarlas o retirarse antes de que se ejecuten.
8. **¿Por qué pasar las 48 pruebas no equivale a una auditoría completa?** Las pruebas solo verifican los casos que alguien pensó. No cubren reentrada en futuras versiones, manipulación de `block.timestamp`, gestión de claves, la configuración real del nodo, las dependencias de OpenZeppelin en profundidad, el análisis formal ni el contexto de negocio. Además se ejecutan en una EVM local de un solo proceso.

## Recomendación y mejoras

**Decisión: continuar como piloto, con condiciones. No pasar a operación empresarial todavía.**

Técnicamente, los controles funcionan: 40/40 comprobaciones, 48/48 pruebas, fronteras exactas verificadas en recibos y estado conservado tras la actualización. Pero las garantías que exige una operación real (gobierno plural, identidades verificadas, origen externo verificable y red distribuida) todavía son supuestos organizacionales y no resultados demostrados.

**Mejora 1. Multifirma y timelock para administración y actualización.**
- *Evidencia que la motiva:* U02 y U03 muestran que una sola cuenta ACTUALIZADOR cambia la implementación (bloque 8) y una sola cuenta administradora configura V2 (bloque 9); el administrador además puede otorgarse cualquier rol.
- *Propuesta:* transferir `DEFAULT_ADMIN_ROLE` y `ACTUALIZADOR` a una multifirma 3 de 4 (una firma por organización) detrás de un `TimelockController` de 48 h; renunciar al rol administrador de la cuenta de despliegue. SEGURIDAD conserva la pausa inmediata (sin timelock) para emergencias.
- *Responsable:* comité del consorcio (aprobación) y seguridad (implementación).
- *Riesgo que reduce:* compromiso o abuso de una sola clave que cambie la lógica o los roles.

**Mejora 2. Persistir el nonce y vincular la validación externa con la ejecución en el contrato.**
- *Evidencia que la motiva:* D04 rechaza el nonce 10 solo porque la prueba le pasa `ultimoNonce = 10`; la función no guarda nada, así que dos procesos podrían aceptar el mismo mensaje. Además `pruebaValida` es un booleano preparado (D02).
- *Propuesta:* un contrato verificador que reciba el mensaje firmado por al menos 2 de 3 fuentes, compruebe las firmas, guarde `ultimoNonce[dominio]` y llame a `registrar` en la **misma transacción**, con `referencia = keccak256(dominio, nonce, contenido)`. Así la unicidad de referencias (C08) también protege contra la reproducción.
- *Responsable:* equipo de integración y seguridad; las fuentes las acredita el comité.
- *Riesgo que reduce:* reproducción de mensajes, datos inventados por una dependencia comprometida y desconexión entre "validé" y "ejecuté".

**Mejoras adicionales (menor prioridad):** TLS y credenciales por organización con rotación en la pasarela; límite diario en ventana móvil si el negocio necesita evitar 2.800 sacos alrededor de la medianoche UTC; integrar `verificar_evidencias.mjs` en una integración continua.

## Limitaciones de esta entrega

- La EVM es local y en memoria: direcciones y hashes cambian en cada corrida y no hay consenso real.
- Los escenarios de red y dependencias son datos preparados; los indicadores no detectan ataques.
- `pruebaValida` y los nombres de fuentes no son verificaciones reales.
- La comparación de almacenamiento cubre solo las variables del caso, no las estructuras con espacio de nombres de OpenZeppelin.
- La pasarela no tiene TLS ni identidad empresarial; su límite de solicitudes es por proceso.
- El gas medido es de ejecución local y no se tradujo a costo.
- Las cuatro cuentas de desarrollo no equivalen a cuatro organizaciones independientes.
