# Informe de la práctica: Protección de interfaces y actualización del registro de CacaoAndes

Maestría en Ciberseguridad, UIDE. Seguridad Blockchain y Smart Contracts, Semana 2.

Grupo 8. Integrantes:

1. Cevallos Toro, Henry Paul
2. Sandoval Robayo, Erick Fabian
3. Vallejos Tapia, Diana Carolina

Fecha: 12 de diciembre de 2026
Versión de Node.js: 24.24.0 (ver `evidencias/consola/01_version.txt`)
Entrega: rama `solucion-semana2` (ver `git log` y `CHANGELOG.md`)

**Resultado técnico:** siete tareas implementadas; **40/40** comprobaciones del caso, **48/48** pruebas automáticas (8 base y 40 de actividad), **41/41** comprobaciones complementarias de las tareas 1 a 3 y **21/21** controles de coherencia de las evidencias. Antes de los cambios el taller daba 6/40 (34 pendientes). Las evidencias de `evidencias/` provienen de una sola ejecución de `node scripts/generar_evidencias.mjs`. El inventario con SHA-256 está en `evidencias/MANIFIESTO.json` y la lectura interpretada de recibos y estado en `evidencias/LECTURA.md`.

## Cómo responde este informe a lo solicitado

| Lo que pide el enunciado | Sección de este informe |
|---|---|
| Explicar las decisiones sobre **red, interfaz, dependencias, permisos y actualización** | Sección 4 (una decisión por capa) y pasos 1 a 4 de la sección 2 |
| Analizar **alternativas, riesgos y restricciones** | Sección 4 (columnas de alternativa y riesgo), 4.1 (restricciones del caso) y sección 9 |
| **Procedimiento de cambio** con responsables, aprobación, pausa, verificación y reanudación | Sección 6 (6.1 responsables y aprobación, 6.2 criterios para mantener la pausa, 6.3 reversión) |
| **Dos mejoras** sustentadas en los resultados | Sección 10 (mejora 1 y mejora 2, cada una con evidencia, responsable y riesgo que reduce) |
| Evidencias, prueba positiva y negativa por capa, inconsistencias | Sección 5 |

Este archivo (`docs/INFORME.md`) es el informe completo. Las versiones en PDF y Word con el mismo contenido están en `entrega/`.

## Material de trabajo: los tres archivos del taller

| Archivo | Qué contiene | Cómo se usó |
|---|---|---|
| `semana2-seguridad-blockchain-main.zip` | Repositorio autónomo de CacaoAndes: 30 archivos con 3 funciones JavaScript y 4 tareas Solidity pendientes, datos 800 / 1.400 / 2.000 y las pruebas | **Base de la entrega.** Se comprobó por hash que coincide con el repositorio inicial del docente. Sobre él se resolvieron las siete tareas, se ejecutaron los cinco grupos y se generaron todas las evidencias |
| `semana2_mediruta.zip` | Laboratorio guiado de clase (MediRuta) ya resuelto, con cifras 1.000 / 1.800 / 2.500 y evidencias de referencia | **Referencia comparativa.** Se estudiaron sus herramientas y reglas y se ejecutó también (40/40 y 48/48, total final 2.500; salida en `material_referencia/ejecucion_mediruta/`). La comparación muestra que con las mismas reglas y otros datos el gas por etapa es idéntico (sección 1.4). No se copiaron sus datos ni sus evidencias |
| `HTML-s2.zip` | Tres demostraciones de clase del Puente Aula: ataques a redes, ejecución de un smart contract, e infraestructura y operación | **Marco conceptual y visual.** Cada demostración se relaciona con un paso esperado (pasos 1, 2 y 3) y su estilo se usó como base de la vista `docs/ENTREGABLE.html` |

También se usaron el enunciado (PDF del escenario), los archivos de configuración sueltos (idénticos por hash a los del taller) y el informe de la semana 1 del Grupo 8. Todo el material de referencia está copiado en `material_referencia/`.

## Entregables y criterios de aplicación

| # | Entregable o criterio exigido | Dónde se encuentra | Cómo se comprueba | Estado |
|---:|---|---|---|:---:|
| 1 | Repositorio con las siete tareas completadas | `src/actividad.mjs` (tareas 1 a 3); `contracts/ReglasOperativas.sol` (4), `RegistroV1.sol` (5 y 6), `RegistroV2.sol` (7) | `node scripts/ejecutar.mjs` → 40/40 | ✔ |
| 2 | Contratos, datos y pruebas originales conservados | `contracts/`, `datos/`, `test/`, `src/casos_prueba.mjs` | `CHANGELOG.md` detalla qué cambió; pruebas, datos y criterios no se tocaron | ✔ |
| 3 | package.json y package-lock.json con versiones fijadas | Raíz del repositorio | `npm ci --ignore-scripts` instala Hardhat 3.0.9, ethers 6.15.0, solc 0.8.30 y OpenZeppelin 5.4.0 | ✔ |
| 4 | README con instalación, diagnóstico, compilación y ejecución | `README.md`, sección "Entrega" | Comandos en orden, sin servicios externos ni configuración personal | ✔ |
| 5 | Carpeta `evidencias/` con resultados.json, almacenamiento.json, demostracion.json y recibos.json de una misma sesión | `evidencias/` | `node scripts/generar_evidencias.mjs`; `MANIFIESTO.json` con SHA-256; `verificacion_evidencias.json` confirma que son de la misma ejecución | ✔ |
| 6 | Identificar consultas, transacciones aceptadas y reversiones, relacionándolas con gas, eventos y estado | `evidencias/LECTURA.md`; sección 5.1 | 11 recibos: status 1 con logs frente a status 0 sin logs y gas > 0; C02 y H04 para consultas | ✔ |
| 7 | Fronteras unitaria (800), diaria (1.400) y global (2.000) documentadas | Secciones 2 (pasos 3 y 5) y 5 | C06/C07, C09/C10, U06 a U08 y la demostración | ✔ |
| 8 | Conservación de roles, referencias y dirección del proxy después del cambio | `LECTURA.md` (tabla de estado); U03 | Igual proxy y código; slots 0 a 4 iguales; cambia el slot de implementación | ✔ |
| 9 | Informe con decisiones sobre red, interfaz, dependencias, permisos y actualización | Secciones 2, 4 y 7 | Una decisión por capa con alternativa, justificación y riesgo | ✔ |
| 10 | Alternativas, riesgos y restricciones | Secciones 4 y 9 | — | ✔ |
| 11 | Procedimiento de cambio con responsables, aprobación, pausa, verificación y reanudación | Sección 6 | Tabla de responsables y criterios para detener el cambio | ✔ |
| 12 | Dos mejoras sustentadas en los resultados | Sección 10 | Cada mejora con evidencia, responsable y riesgo que reduce | ✔ |
| 13 | Registro de modificaciones | `CHANGELOG.md` y el historial de commits | — | ✔ |
| 14 | Matriz de requisitos, pruebas y evidencias | `docs/MATRIZ.md` y `docs/ENTREGABLE.html` | Requisitos trazados a prueba positiva, negativa y archivo | ✔ |
| 15 | Una prueba positiva y una negativa por capa, con interpretación | Sección 5.2 | Red, RPC, dependencias, contrato V1, actualización y V2 | ✔ |
| 16 | Controles demostrados frente a los que requieren mecanismos externos o gobierno | Sección 9 | Tabla "Demostrado" frente a "Requiere" | ✔ |
| 17 | Sin node_modules, claves privadas ni credenciales | Todo el entregable | `.gitignore`; control de secretos en `verificacion_evidencias.json` y `MANIFIESTO.json`; el token RPC no se escribe | ✔ |
| 18 | Capturas o salidas que identifiquen el comando y el resultado | `evidencias/consola/*.txt` y `evidencias/capturas/*.png` | Cada salida empieza con el comando ejecutado y termina con su código de salida; las 12 capturas muestran lo mismo en imagen | ✔ |
| 19 | Uso del laboratorio guiado y del material de clase | Sección "Material de trabajo", 1.4 y `material_referencia/` | Relación explícita de cada archivo con la solución | ✔ |

## Cumplimiento de la rúbrica institucional (40 puntos)

| Criterio | Puntos | Qué pide el nivel "Excelente" | Dónde se demuestra en esta entrega |
|---|---:|---|---|
| 1. Análisis y resolución del caso práctico | 16 | Aplicar de manera correcta, completa e integrada los conceptos, métodos, herramientas o tecnologías; la solución responde a los requerimientos técnicos y evidencia dominio | Siete tareas sin alterar firmas, modificadores ni layout (sección 3); cinco capas integradas: red, interfaz, dependencias, ejecución y actualización (sección 2, pasos 1 a 5); 40/40, 48/48 y 41/41; herramientas de la semana fijadas (Hardhat, ethers, solc, OpenZeppelin UUPS/ERC-1967, AccessControl, Pausable); conceptos de las demostraciones de clase aplicados a CacaoAndes |
| 2. Resolución del problema y razonamiento técnico | 10 | Analizar el problema, sus restricciones y requerimientos; organizar un proceso lógico y justificar las decisiones considerando alternativas, riesgos o consecuencias | Cada paso sigue objetivo → qué se hizo → qué resultó → qué decisión respalda (sección 2); registro de decisiones con alternativa, justificación y riesgo (sección 4); procedimiento de cambio con criterios de parada (sección 6); arquitectura de dependencias (sección 7); comparación con MediRuta (1.4) |
| 3. Resultados, validación y evidencias técnicas | 8 | Obtener los productos solicitados y demostrar su validez con evidencias pertinentes y reproducibles; identificar y corregir inconsistencias | Cuatro JSON de una sola sesión con SHA-256 (sección 5); recibos con status, gas y logs (5.1); positiva y negativa por capa (5.2); ocho inconsistencias detectadas y corregidas (5.3); verificación de coherencia 21/21 con pruebas negativas del propio verificador (5.4); salidas de consola con comando y código de salida |
| 4. Organización, trazabilidad y reflexión crítica | 6 | Entregable claro que permite seguir el proceso; documenta decisiones, procedimientos y cambios; reconoce limitaciones, riesgos y mejoras | Tablas de entregables y de rúbrica al inicio; README reproducible; `CHANGELOG.md` con un commit por tarea; `docs/MATRIZ.md` y `docs/ENTREGABLE.html`; reflexión de las ocho preguntas (sección 8); limitaciones (sección 9); dos mejoras vinculadas a evidencias (sección 10) |

## 1. Arquitectura y alcance

### 1.1 Participantes y funciones

| Capa | Componente | Responsable en el piloto | Qué decide o protege |
|---|---|---|---|
| Negocio | Productor, cooperativa, transportista y exportador | Organizaciones del consorcio | Solicitan y verifican autorizaciones de despacho en sacos |
| Red (escenarios preparados) | Poder de cómputo, validadores, pares y confirmaciones | Operadores de infraestructura | Historia aceptada y visión de la red |
| Interfaz | Pasarela JSON-RPC en 127.0.0.1 | Equipo de infraestructura | Quién consulta, desde dónde y qué métodos |
| Dependencias | Entrada externa con dominio, nonce, vigencia y fuentes | Integración externa (oráculo o puente) | Qué datos externos se admiten |
| Contrato | Proxy ERC-1967 y `RegistroV1` / `RegistroV2` (UUPS) | Comité del consorcio | Reglas de cantidad, unicidad, pausa y actualización |

Roles del contrato (cuatro cuentas distintas, exigidas por `initialize`), más una quinta cuenta externa:

| Rol | Puede | No puede (demostrado) |
|---|---|---|
| `DEFAULT_ADMIN_ROLE` (administrador) | Conceder y revocar roles; configurar V2 con `initializeV2` durante la pausa | Registrar, pausar ni actualizar sin concederse antes esos roles |
| `OPERADOR` | `registrar` dentro de los límites y sin pausa | Pausar (C12), actualizar (U02) ni gestionar roles |
| `SEGURIDAD` | `pausar` y `reanudar` | Registrar ni actualizar |
| `ACTUALIZADOR` | `upgradeToAndCall`, solo con el contrato en pausa | Operar, pausar, configurar V2 o actualizar sin pausa (U02, `ExpectedPause`) |
| Cuenta externa | Consultar funciones `view` | Cualquier escritura (C03, `AccessControlUnauthorizedAccount`) |

### 1.2 Fronteras de confianza

1. **Escenarios de red frente a la EVM local.** Los indicadores de red se calculan sobre datos preparados (`datos/escenarios.json`). La EVM de Hardhat es un solo proceso en memoria (chainId 31337). Sus recibos prueban la ejecución de reglas, no consenso distribuido, finalidad pública ni independencia entre organizaciones.
2. **Cliente frente a pasarela.** Conocer la dirección del servicio no autoriza a usarlo: hacen falta credencial, origen y método admitidos.
3. **Integración externa frente al contrato.** `pruebaValida` representa una verificación ya hecha por otro componente; aquí no se verifica ninguna prueba criptográfica.
4. **Operación frente a gobierno.** Separar cuentas reparte responsabilidades, pero el administrador conserva el poder de reasignarlas (sección 6).

### 1.3 Relación con la semana 1

En la semana 1 comprobamos la integridad y la trazabilidad de eventos firmados (firmas, Merkle, encadenamiento, quórum y custodia), y separamos la clave de actor (firma eventos) de la clave de validador (vota bloques) para limitar el impacto de un compromiso. Esta semana cubre lo que la semana 1 dejó abierto: un historial íntegro puede contener operaciones contrarias a la política si la interfaz, los permisos o las dependencias aceptan instrucciones incorrectas. Por eso se controlan las capas que rodean al registro (red, RPC y dependencias) y la lógica que modifica su estado (límites, unicidad, pausa y actualización). El principio de separación de claves de la semana 1 se aplica ahora a los cuatro roles del contrato.

### 1.4 Comparación con el laboratorio guiado y uso de las demostraciones de clase

| Parámetro | MediRuta (`semana2_mediruta.zip`) | CacaoAndes (`semana2-seguridad-blockchain-main.zip`) | Consecuencia en las pruebas |
|---|---:|---:|---|
| Unidad | unidades de registro | sacos autorizados | Solo cambia la lectura del negocio |
| Límite por operación | 1.000 | 800 | C06 rechaza 801; C07 acepta 800 |
| Límite diario | 1.800 | 1.400 | 600 + 700 = 1.300; +200 = 1.500 se rechaza |
| Límite global V2 | 2.500 | 2.000 | 800 se rechaza (2.100), 600 deja 1.900, 100 llega a 2.000, +1 se rechaza |
| Primeras operaciones | 700 + 1.000 = 1.700 | 600 + 700 = 1.300 | U03 conserva 1.300 en el slot 0 |
| Resultado al ejecutar | 40/40, 48/48, final 2.500 | 40/40, 48/48, final 2.000 | Mismo número de pruebas y mismas reglas |

**Lo que muestra la comparación.** Ejecutamos ambos repositorios y los 11 recibos tienen exactamente el mismo status y el mismo gas por etapa (105.537, 71.337, 40.422, …). El gas depende del camino de ejecución (qué slots se escriben por primera vez, en qué punto revierte) y no del valor de las cantidades, porque todos los valores caben en un `uint256`. Esto confirma que la solución de CacaoAndes aplica las mismas reglas que el laboratorio y que las diferencias de resultado vienen solo de los datos del caso.

| Demostración de clase (`HTML-s2.zip`) | Concepto | Dónde se aplica en CacaoAndes |
|---|---|---|
| Ataques a redes blockchain (Puente Aula) | 51 % y reorganización, Sybil, eclipse, doble gasto | Paso 1 y tarea 1: agrupar el cómputo por operador, identidades concentradas, pares sin diversidad, confirmaciones |
| Infraestructura y operación | "Dos RPC, un proveedor", prueba pendiente, oráculo vencido, permisos y gobierno | Paso 2 y tareas 2 y 3: credencial, origen y métodos; dominio, nonce, vigencia y fuentes independientes; mejora 2 |
| Ejecución de un smart contract | Consultar reserva frente a retiro válido o pendiente; estado antes y después; evento y gas | Paso 3 y tareas 4 y 5: consulta `view`, transacción aceptada y transacción revertida con gas y sin logs |

## 2. Desarrollo de los pasos esperados

Cada paso se desarrolla igual: objetivo, qué se hizo, qué resultó y qué decisión respalda.

### Paso 1. Analizar señales de red y confianza

**Objetivo.** Distinguir la concentración de recursos, la multiplicación de identidades, la dependencia de pares y la confirmación insuficiente, sin confundir indicios con pruebas de un ataque.

**Qué se hizo.** `analizarRiesgos` agrupa el peso de cómputo por operador antes de calcular la proporción y aplica el indicador de mayoría solo cuando `modelo === 'PoW'`. `node scripts/ejecutar.mjs --grupo=red` da 4/4, y `scripts/complementarias.mjs` añade 10 casos (51/49, mayoría repartida en tres identidades, PoS, peso total cero, pesos inválidos, entre otros).

| Señal | Escenario elevado | Escenario mitigado | Condición que favorece | Lectura |
|---|---|---|---|---|
| Poder de cómputo por operador | A: 30 + 25 = 55 %; B: 45 % | A 40 %, B 35 %, C 25 % | Reorganización y doble gasto (51 %) | Al agrupar aparece una mayoría que contar entradas ocultaría (ninguna entrada individual pasa del 50 %) |
| Validadores por operador | v1, v2 y v3 → todos A | A, B y C | Sybil: pluralidad aparente | Tres identidades no son tres participantes independientes |
| Proveedores de pares | p1 y p2 → "unico" | "uno" y "dos" | Eclipse: visión aislada | Un solo proveedor puede filtrar o retrasar lo que ve el nodo |
| Confirmaciones | 1 de 3 exigidas | 3 de 3 | Decisión sobre una historia reversible | Actuar antes de la profundidad exigida expone a una reorganización |
| Resultado | `CONFIRMACION_INSUFICIENTE`, `IDENTIDADES_CONCENTRADAS`, `PARES_SIN_DIVERSIDAD`, `POW_MAYORITARIO` | `[]` | | R01 y R02 |

**Relación con la clase.** En la demostración del Puente Aula, el operador A pasa del 35 % al 55 % del cómputo y la reorganización elimina el bloque 42-A que contenía el depósito; por eso el puente mantiene la liberación pendiente. En el caso Sybil, seis identidades resultaron ser tres operadores. El escenario elevado de CacaoAndes reproduce ambas condiciones.

**Por qué una lista vacía no equivale a seguridad.** Solo significa que no se activó ninguna de cuatro reglas. En el escenario mitigado, A sigue con el 40 % y bastaría que se coordinara con C para superar la mitad. Los propietarios y proveedores son supuestos de entrada: el código no comprueba quién controla realmente cada clave. R04 muestra que 50/50 no se marca como mayoría, lo cual tampoco es una garantía.

**Por qué el umbral no se traslada a otros consensos.** En PoS los umbrales críticos son 1/3 del stake (bloquear la finalidad) y 2/3 (finalizar una historia alternativa). En una red permisionada rige el quórum de su protocolo: Raft tolera caídas con mayoría y BFT necesita 3f + 1 participantes para tolerar f maliciosos. R03 (modelo permisionado) y la complementaria T1-03 (PoS) confirman que el indicador no se aplica fuera de PoW. La EVM local no tiene consenso propio que evaluar.

**Relación con CacaoAndes y evidencia adicional necesaria.** Las mismas condiciones aparecen en la administración del piloto: cuatro cuentas creadas por un solo proceso, nodos que podrían compartir la misma nube y un administrador capaz de reasignar roles. Para comprobar independencia real harían falta: documentos legales sin control cruzado entre organizaciones; cuentas de nube, ASN y personal distintos por nodo; actas de la ceremonia de generación de claves con custodia propia (idealmente HSM); diversidad de clientes; y una auditoría externa periódica.

### Paso 2. Restringir consultas y validar dependencias

**Objetivo.** Que conocer el endpoint no permita usarlo, que solo se expongan métodos de lectura y que no se admitan entradas externas fuera de la política.

| Control | Inicial | Objetivo | Propósito |
|---|---|---|---|
| Interfaz de escucha | `0.0.0.0` (todas) | `127.0.0.1` | Reducir quién puede llegar al servicio (B04) |
| Autenticación | No | Token Bearer obligatorio | Saber quién consulta (401 si falta o no coincide) |
| Origen | No aplica | Origen exacto admitido | Limitar desde qué aplicación web se consulta (403). No sustituye al token: fuera del navegador cualquiera puede declarar un origen |
| Métodos | `eth_chainId`, `eth_call`, `eth_sendTransaction`, `admin_peers`, `personal_unlockAccount` | `eth_chainId`, `eth_blockNumber`, `eth_call`, `eth_getTransactionReceipt` | Lista blanca de lectura: decide qué puede hacer (403 para escritura y administración) |
| Límite de cuerpo | Ninguno | 2.048 bytes | Rechaza cuerpos grandes, lotes y JSON mal formado antes de aplicar la política (B05 a B08) |
| Límite de sesión | Ninguno | 8 solicitudes | Contiene el consumo excesivo (429) |

**Resultados.** P01 a P04 (política), H01 (chainId 31337 real desde la EVM), H02 (401), H03 (200, 200 y 429 con un límite de 2) y H04 (`eth_call` lee `totalProcesado = 0` sin escribir). En las complementarias, los cuatro métodos objetivo devuelven 200 y los tres métodos sobrantes del inventario inicial (`eth_sendTransaction`, `admin_peers`, `personal_unlockAccount`) devuelven 403. El orden de comprobación (credencial, luego origen, luego método) hace que un cliente no autenticado reciba 401 sin saber nada de la política; la complementaria "credencial errónea y origen ajeno → 401" lo confirma. Si la política tuviera un token vacío, la función falla cerrada con 401.

**Relación con la clase.** En "Dos RPC, un proveedor", los servicios RPC 1 y RPC 2 coincidían porque ambos consultaban el mismo nodo del proveedor A: dos servicios no equivalen a dos operadores. Por eso la mejora 2 exige corroborar con operadores independientes.

**Dependencias externas.** D01 a D06 aceptan la entrada válida y rechazan prueba ausente, dominio ajeno, nonce repetido, dato vencido (61 s con un máximo de 60) y fuentes repetidas o desconocidas. Las 16 complementarias añaden nonce decimal o en texto, nonce fuera de entero seguro, edad negativa o decimal, fronteras de 0 s y 60 s aceptadas, `pruebaValida` como texto o número, y la lista `[A, B, A]` rechazada. Esto corresponde a los casos "Prueba pendiente" y "Oráculo vencido" de la demostración de clase.

- **Quién produce y verifica la prueba de origen:** un verificador independiente del emisor (un cliente ligero de la red de origen o un comité de firmantes de organizaciones distintas que firma un mensaje EIP-712). El contrato consumidor la verifica en cadena.
- **Cómo se actualiza el nonce:** en el storage del contrato, con `ultimoNonce[dominio]`, en la misma transacción que acepta el mensaje.
- **Qué impide que una dependencia comprometida influya:** un umbral de fuentes independientes, la referencia derivada del hash del mensaje (con lo que la unicidad bloquea la repetición), los límites de cantidad aplicados por el contrato aunque el dato sea falso, y la pausa para contener el incidente (sección 7).

### Paso 3. Ejecutar V1 e interpretar sus efectos

**Objetivo.** Demostrar que las reglas se aplican antes de modificar el estado y que cada aceptación o rechazo deja la evidencia esperada.

**Qué se hizo.** La biblioteca `ReglasOperativas` valida la referencia, la cantidad positiva y el límite unitario. `registrar` conserva `onlyRole(OPERADOR) whenNotPaused` y sigue el orden comprobaciones → efectos → evento. Resultado: `--grupo=contrato` 13/13.

| Caso | Entrada | Esperado | Resultado y evidencia |
|---|---|---|---|
| C01 | 600 sacos por el operador | Aceptar | Status 1, gas 105.537, evento `OperacionRegistrada` (cantidad 600, acumulado 600) y `referencias[OP-1] = true` |
| C02 | Consulta `view` | Sin bloque nuevo | `eth_blockNumber` igual antes y después; total 0 |
| C03 | Cuenta externa | `AccessControlUnauthorizedAccount` | Status 0, gas 29.459, 0 logs |
| C04 / C05 | Cantidad 0 o referencia `0x00…00` | `CantidadCero` / `ReferenciaVacia` | Revertida sin cambios |
| C06 / C07 | 801 / 800 | Rechazar / aceptar | La frontera unitaria es inclusiva |
| C08 | Referencia repetida | `ReferenciaRepetida` | La unicidad impide procesar dos veces la misma solicitud |
| C09 | 1.300 + 200 en el mismo día | `LimiteDiarioExcedido` | 1.500 > 1.400; la referencia rechazada no queda marcada |
| C10 | 800 + 600, luego +1 | Aceptar, aceptar, rechazar | Acumulado diario exacto de 1.400 |
| C11 / C12 | Registro en pausa / el operador intenta pausar | `EnforcedPause` / `AccessControlUnauthorizedAccount` | La contención y la separación de funciones funcionan |
| C13 | `initialize` repetido o directo a la implementación | `InvalidInitialization` | Nadie puede reconfigurar el proxy ni tomar la implementación |

**Lectura de recibos, logs y gas.** Antes de enviar cada operación se ejecuta una simulación (`staticCall`, que es un `eth_call`) para identificar el error. Después se envía la transacción con `gasLimit` explícito para obtener el recibo; sin ese gas explícito la estimación fallaría y la transacción ni siquiera se enviaría. En una aceptada, el recibo tiene status 1 y un log, y el estado cambia. En una revertida, el recibo tiene status 0, la transacción queda incluida en un bloque y consume gas, pero no deja logs ni cambia `totalProcesado`. Son tres cosas distintas: la simulación no deja rastro, la transacción aceptada cambia el estado y la revertida cuesta gas sin cambiarlo. Es la misma diferencia que muestra la demostración de clase entre "Consultar reserva", "Retiro con prueba válida" y "Retiro con prueba pendiente". El costo en ETH sería el gas usado por el precio efectivo (por ejemplo, 50.000 de gas a 20 gwei son 0,001 ETH); el laboratorio no convierte el gas a dinero.

### Paso 4. Preparar y comprobar la actualización

**Objetivo.** Cambiar la lógica a V2 sin perder dirección, estado ni roles, y solo bajo condiciones controladas.

**Herencia y almacenamiento.** `RegistroV2 is RegistroV1` y añade una sola variable al final. Las bases de OpenZeppelin 5.x usan almacenamiento con espacios de nombres (ERC-7201), por lo que las variables del caso ocupan los slots desde el 0.

| Slot | Variable | V1 | V2 |
|---:|---|:---:|:---:|
| 0 | `totalProcesado` | ✔ | ✔ (mismo tipo y offset) |
| 1 | `limitePorOperacion` | ✔ | ✔ |
| 2 | `limiteDiario` | ✔ | ✔ |
| 3 | `procesadoPorDia` (mapping) | ✔ | ✔ |
| 4 | `referencias` (mapping) | ✔ | ✔ |
| 5 | `limiteGlobal` | — | nuevo |

`almacenamiento.json` informa `compatible: true` (U01).

**Permiso de actualización.** `_authorizeUpgrade` comprueba `_checkRole(ACTUALIZADOR)` y luego `_requirePaused()`. U02: el operador recibe `AccessControlUnauthorizedAccount` y el actualizador sin pausa recibe `ExpectedPause`. Al comprobar el rol primero, una cuenta no autorizada no aprende nada sobre el estado de pausa. La secuencia es: seguridad pausa → el actualizador ejecuta `upgradeToAndCall(V2, 0x)` → el administrador ejecuta `initializeV2(2000)` durante la pausa → seguridad reanuda.

**Qué se conserva (U03 y demostración).** La dirección del proxy (`0x82d8…65c3`), su código (`eth_getCode` idéntico), el total de 1.300, los límites de 800 y 1.400, los roles `OPERADOR` y `ACTUALIZADOR`, la referencia `BASE-1` y el acumulado diario de 1.300. Lo que cambia es el slot ERC-1967 de implementación (`0x3608…2bbc`), que pasa de `…90cf1807…` a `…3e4b13f8…`, y el slot 5, de 0 a 2.000.

**Conservar la dirección no es conservar el estado.** La dirección es solo el punto de entrada. El estado está bien conservado cuando la nueva lógica interpreta cada slot como lo hacía la anterior. Si V2 hubiera insertado `limiteGlobal` antes de `totalProcesado`, la dirección sería la misma, pero V2 leería el total como límite global. Por eso se comparan el layout y los valores después del cambio.

**Cuándo detener el procedimiento o mantener la pausa.** Si el layout no es compatible; si falla alguna prueba de regresión; si algún recibo de actualización tiene status 0; si el proxy, el código o los slots 0 a 4 difieren; si se pierde un rol; si `initializeV2` revierte (U04 rechaza un límite de 1.299, menor que el acumulado); si `version()` no es `V2`; o si hay cambios de roles no explicados. U05 muestra que, si se reanuda sin configurar, V2 rechaza todo con `ConfiguracionV2Pendiente`: falla de forma segura.

### Paso 5. Verificar fronteras y regresión

**Objetivo.** Reconstruir el recorrido completo y comprobar que la ampliación no eliminó controles anteriores.

| Momento | Operación | Diario | Global | Resultado (bloque) |
|---|---|---:|---:|---|
| V1, día 1 | Registra 600 | 600 | 600 | ✔ status 1 (4) |
| V1, día 1 | Registra 700 | 1.300 | 1.300 | ✔ status 1 (5) |
| V1, día 1 | Intenta 200 | 1.500 > 1.400 | — | ✘ `LimiteDiarioExcedido` (6) |
| Actualización | Pausa → V2 → `initializeV2(2000)` → reanudar | 1.300 | 1.300 | Estado conservado (7 a 10) |
| Cambio de día | Bloque vacío al avanzar 86.400 s | 0 | 1.300 | (11) |
| V2, día 2 | Intenta 800 | 800 | 2.100 > 2.000 | ✘ `LimiteGlobalExcedido` (12) |
| V2, día 2 | Registra 600 | 600 | 1.900 | ✔ (13) |
| V2, día 2 | Registra 100 | 700 | 2.000 | ✔ frontera exacta (14) |
| V2, día 2 | Intenta 1 | 701 | 2.001 > 2.000 | ✘ `LimiteGlobalExcedido` (15) |

**Regresión en V2 (U09).** Con V2 configurado, 801 se rechaza por el límite unitario; 800 + 600 llenan el día y +1 se rechaza por el límite diario; con pausa, `EnforcedPause`. Ampliar la funcionalidad no eliminó los controles anteriores, porque V2 solo sobrescribe `_comprobarLimiteExtra` y `registrar` sigue siendo el de V1.

**Por qué el tiempo afecta al límite diario y no al global.** El acumulado diario se guarda en `procesadoPorDia[block.timestamp / 1 days]`: al cambiar el día UTC cambia la clave del mapping y el acumulado empieza en 0 (los eventos muestran el día 20738 y luego 20739). `totalProcesado` es una sola variable sin clave temporal, así que nunca se reinicia. Por eso, en el día 2, la operación de 800 cabe en el límite diario pero no en el global.

**Snapshots frente a demostración.** Las 40 comprobaciones se ejecutan cada una desde un snapshot que se revierte al terminar, de modo que no se afectan entre sí. Los 11 recibos de `recibos.json` vienen del recorrido continuo posterior, en la misma sesión y sin retrocesos. Por eso sus números de bloque avanzan en orden (con un bloque extra al cambiar de día) y el total final es 2.000.

### Paso 6. Emitir una recomendación sustentada

**Responsables.** Desarrollo propone; un revisor independiente revisa el código, las dependencias y el layout; el comité aprueba; seguridad pausa y reanuda; el actualizador cambia la implementación; el administrador configura V2; seguridad y operación monitorean (tabla completa en la sección 6).

**Poder que conserva el administrador.** `DEFAULT_ADMIN_ROLE` puede concederse a sí mismo `SEGURIDAD` y `ACTUALIZADOR`, y con ellos pausar, actualizar y configurar sin nadie más. Cuatro cuentas de desarrollo separan funciones, pero no constituyen un gobierno con aprobaciones plurales: no hay multifirma, ni demora temporal, ni organizaciones distintas detrás de cada clave.

**Decisión: continuar como piloto, con ajustes.** Se recomiendan dos mejoras vinculadas a los resultados: gobierno plural con multifirma y timelock (motivada por U02 a U05 y el poder del administrador) y verificación en cadena de entradas externas con nonce persistido (motivada por D01 a D06 y las complementarias). El detalle está en la sección 10.

## 3. Aplicación de las siete tareas

| Tarea | Requisito | Implementación | Comprobaciones |
|---|---|---|---|
| 1 | Riesgos por recurso, identidad, pares y confirmación | `analizarRiesgos` agrupa el peso por operador antes de calcular la proporción; marca `POW_MAYORITARIO` solo si `modelo === 'PoW'`, el total es positivo y un operador supera estrictamente el 50 %. Marca identidades concentradas si hay más de un validador y todos son del mismo operador; pares sin diversidad si hay menos de dos proveedores; y confirmación insuficiente si las observadas son menos que las exigidas. Rechaza pesos no numéricos o negativos y devuelve el arreglo ordenado | R01 a R04 y 10 complementarias |
| 2 | Credencial, origen y métodos | `autorizarRPC` compara `Bearer <token>` con `timingSafeEqual` después de igualar longitudes (401). Luego comprueba el origen exacto (403) y que el método esté en la lista permitida (403). Si la política tiene un token vacío, falla cerrada | P01 a P04, H01 a H04 y 15 complementarias |
| 3 | Dependencias y vigencia | `validarDependencia` exige el dominio exacto, `pruebaValida === true` y un nonce entero seguro mayor que `ultimoNonce`. La edad debe ser un entero entre 0 y `maxEdadSegundos` (inclusive). Pide al menos dos fuentes distintas, todas admitidas y sin repeticiones | D01 a D06 y 16 complementarias |
| 4 | Validación elemental | `validarOperacion`: `ReferenciaVacia`, después `CantidadCero` y después `LimiteUnitarioExcedido` (el límite exacto es admisible) | C04 a C07 |
| 5 | Registro, unicidad, límite diario y evento | `registrar` aplica primero todas las comprobaciones (biblioteca, `ReferenciaRepetida`, día UTC `block.timestamp / 1 days`, `LimiteDiarioExcedido` y `_comprobarLimiteExtra`). Después escribe la referencia, el total y el acumulado diario, y emite `OperacionRegistrada` | C01 a C13 |
| 6 | Actualización con rol y pausa | `_authorizeUpgrade`: `_checkRole(ACTUALIZADOR)` y luego `_requirePaused()`. No se cambió la herencia UUPS ni se escribe el slot directamente | U02 a U04 |
| 7 | Límite global y configuración segura | `_comprobarLimiteExtra` en V2: `ConfiguracionV2Pendiente` si `limiteGlobal == 0` y `LimiteGlobalExcedido` si `total + cantidad > limiteGlobal`. La variable se añade al final | U01, U05 a U09 |

**Por qué este orden en `registrar`.** Seguir el patrón comprobaciones → efectos → evento tiene dos ventajas: si una regla falla no se ha escrito nada, y el estado no se modifica en ningún punto intermedio. La EVM revertiría las escrituras de todos modos, pero así la intención queda clara en el código y los rechazos gastan menos. El rol y la pausa se comprueban todavía antes, en los modificadores, que no se alteraron.

En el código del taller, `git diff 48e53fb..HEAD -- contracts test datos src/casos_prueba.mjs src/entorno.mjs src/pasarela.mjs` solo cambia el cuerpo de las cuatro funciones Solidity que tenían `PENDIENTE`, y en `src/actividad.mjs` solo cambian las tres funciones de la actividad. Los scripts `complementarias.mjs`, `generar_evidencias.mjs` y `verificar_evidencias.mjs` son nuevos y no modifican nada del laboratorio.

## 4. Decisiones sobre red, interfaz, dependencias, permisos y actualización

Cada fila es una decisión, con la alternativa considerada, su justificación y el riesgo o limitación que queda.

| Decisión | Alternativa | Justificación | Riesgo o limitación |
|---|---|---|---|
| **Indicadores de red y confirmaciones.** Agrupar el poder por operador y aplicar el 50 % solo a PoW | Contar cuentas o nodos; aplicar el 50 % a cualquier modelo; usar ≥ 50 % | En el escenario elevado, A aparece en dos entradas (30 + 25) y reúne el 55 %: contar entradas habría ocultado la mayoría. En PoS los umbrales relevantes son 1/3 y 2/3; en una red permisionada, el quórum de su protocolo (R03, T1-03). La mayoría estricta evita marcar 50/50 (R04) | Operadores y proveedores son supuestos de entrada: el código no comprueba la propiedad real. Una lista vacía significa que no se activaron cuatro reglas, no que la red sea segura |
| **Métodos permitidos y autenticación RPC.** Credencial obligatoria, origen admitido y lista blanca de lectura | Solo CORS u origen; solo token; bloquear métodos por lista negra | El token autentica al cliente; el origen y la lista de métodos limitan lo que puede hacer. El origen lo declara cualquier cliente fuera del navegador, así que no reemplaza al token. Con lista blanca, cualquier método nuevo o desconocido queda bloqueado por defecto. `timingSafeEqual` evita filtrar el token por el tiempo de respuesta | El token es compartido y vive en memoria; no hay TLS, identidad por cliente ni límites distribuidos. El límite de sesión (8) es por proceso |
| **Verificación y conservación de datos externos.** Dominio, prueba preparada, nonce, vigencia y fuentes distintas | Confiar en la integración; aceptar la última respuesta disponible | Cada comprobación cierra un riesgo distinto: el dominio evita reutilizar mensajes de otra red, el nonce evita repeticiones, la vigencia evita datos obsoletos y las fuentes distintas evitan depender de un solo proveedor. Se rechazan también listas con una fuente repetida (`[A, B, A]`), porque inflan el recuento aparente | `pruebaValida` no se verifica, la función no persiste el nonce y dos nombres distintos no garantizan operadores independientes (sección 7) |
| **Roles y responsabilidad administrativa.** Cuatro roles en cuatro cuentas, con validación en `initialize` | Un solo propietario (`Ownable`) | Si se compromete el operador, el atacante no puede pausar ni actualizar (C12, U02). Si se compromete el actualizador, no puede operar y solo actualiza con pausa | `DEFAULT_ADMIN_ROLE` puede concederse los demás roles: en la práctica sigue siendo un punto único de control |
| **Límites por operación, día y acumulado global.** 800 / 1.400 / 2.000 sacos con fronteras inclusivas | Solo límite unitario; ventana móvil de 24 h; fronteras estrictas | Cada límite contiene un riesgo distinto: una operación grande, muchas operaciones en un día o la exposición total. Un límite unitario no basta porque dos solicitudes de 700 superarían el máximo diario. El enunciado acepta valores exactamente iguales al límite (C07, C10, U08) | El día UTC permite hasta 2 × 1.400 en pocos minutos alrededor de la medianoche; el validador influye levemente en `block.timestamp`. Los límites no tienen funciones para modificarlos: cambiarlos exige otra actualización |
| **Procedimiento de actualización.** UUPS con rol y pausa previa, configuración separada y reanudación por seguridad | Proxy transparente; migrar a un contrato nuevo; `upgradeToAndCall` con inicialización atómica | La pausa impide operar con la lógica a medio cambiar. Si se reanuda sin configurar, V2 falla de forma segura (U05). La dirección y el estado se conservan sin migrar datos | Entre el upgrade e `initializeV2` existe una ventana (cubierta por la pausa). No hay multifirma ni demora temporal, y el layout comparado cubre solo el prefijo del caso. En UUPS, una V3 que olvidara `_authorizeUpgrade` dejaría el proxy sin control |

### 4.1 Restricciones del caso

| Restricción | De dónde viene | Cómo condicionó la solución |
|---|---|---|
| No cambiar nombres, parámetros, variables, orden del almacenamiento, modificadores ni pruebas | Enunciado y `docs/CONTRATO.md` | Las tareas se resolvieron solo dentro de las siete funciones; el poder del administrador se documentó como riesgo en lugar de cambiar el contrato |
| Versiones fijadas: Node.js 24, Hardhat 3.0.9, ethers 6.15.0, solc 0.8.30, OpenZeppelin 5.4.0 | `package-lock.json` | Instalación con `npm ci --ignore-scripts`; sin actualizar dependencias |
| Ejecución local, sin RPC contratados ni servicios externos | Enunciado | EVM en memoria (chainId 31337) y pasarela en 127.0.0.1; el inventario inseguro no se inicia |
| Red y dependencias representadas con datos preparados | `datos/escenarios.json` | Los indicadores son condiciones de riesgo, no pruebas de ataque; `pruebaValida` no es verificación criptográfica |
| Cantidades de demostración, sin transferencia de activos | Enunciado | El gas se mide pero no se convierte a dinero |
| Las evidencias deben ser de una misma sesión | Enunciado | `generar_evidencias.mjs` y control de coherencia 21/21 |
| La aprobación del despliegue corresponde al comité del consorcio | Enunciado | El procedimiento de cambio separa quien propone, quien aprueba y quien ejecuta |

## 5. Evidencias

Fuentes: `evidencias/resultados.json` (40 comprobaciones aisladas con snapshot), `evidencias/demostracion.json` y `evidencias/recibos.json` (recorrido final sin snapshots), `evidencias/almacenamiento.json`, `evidencias/complementarias.json`, `evidencias/LECTURA.md` la salida de consola en `evidencias/consola/` y sus capturas en `evidencias/capturas/`. Las direcciones y hashes cambian en cada ejecución; las aceptaciones, rechazos, totales y, en este entorno, el gas, no.

| Requisito | Comando o prueba | Esperado | Obtenido | Archivo y lectura del resultado |
|---|---|---|---|---|
| Consulta y transacción | C01, C02, H04 | La transacción cambia el storage y emite un evento; la consulta `view` no crea bloque | C01: status 1, gas 105.537 y evento `OperacionRegistrada` con cantidad y acumulado 600. C02: `eth_blockNumber` igual antes y después. H04: `eth_call` devuelve 0 vía pasarela | `resultados.json` (evidencia de C01); `LECTURA.md` |
| Reversión con gas y sin logs | C03 y la demostración (bloques 6, 12 y 15) | Status 0, gas consumido, 0 logs y total sin cambios | Status 0 con gas 40.422, 44.877 y 44.865 y 0 logs; `entorno.rechazo` verifica además que `totalProcesado` no cambió | `recibos.json` y `LECTURA.md` |
| Acceso sin rol y pausa | C03, C11, C12, U02 | `AccessControlUnauthorizedAccount`, `EnforcedPause`, `ExpectedPause` | Rechazos con el error esperado | `resultados.json` |
| Fronteras unitarias y diarias | C06, C07, C09, C10 | 801 rechazado y 800 aceptado; 800 + 600 = 1.400 aceptado y la unidad siguiente rechazada; 1.300 + 200 rechazado | Como se esperaba; en C09 la referencia rechazada no queda marcada | `resultados.json` y demostración (bloque 6) |
| RPC autorizado y rechazado | P01 a P04, H01 a H03 | 200 con token, origen y método válidos; 401 o 403 en otro caso; 429 al pasar el límite de sesión | H01 devuelve chainId 31337; H02 da 401; H03 da 200, 200 y 429 | `resultados.json` y `complementarias.json` (los tres métodos sobrantes del inventario inicial bloqueados con 403) |
| Dependencia no admitida | D02 a D06 | `false` | `false` en los cinco casos | `resultados.json` y `complementarias.json` (nonce decimal o texto, edad −1, fuentes `[A, B, A]`) |
| Preservación del storage y roles | U01, U03 | Prefijo compatible; `limiteGlobal` al final; misma dirección y código del proxy; cambia el slot de implementación; se conservan roles, referencias y acumulado diario | Como se esperaba | `almacenamiento.json` y la tabla "Estado del proxy" de `LECTURA.md`: slots 0 a 2 iguales (1.300, 800, 1.400) y slot 5 de 0 a 2.000 |
| Frontera global exacta | U06 a U08 y demostración | Nuevo día: 800 rechazado (2.100), 600 aceptado (1.900), 100 aceptado (2.000) y +1 rechazado | Total final 2.000 | `demostracion.json` (`antesFrontera` = 1.900 y `final` = 2.000) |

### 5.1 Lectura de gas, eventos y estado

| Bloque | Etapa | Status | Gas | Evento |
|---:|---|:---:|---:|---|
| 4 | registro V1 primera (600) | 1 | 105.537 | `OperacionRegistrada`, acumulado 600 |
| 5 | registro V1 segunda (700) | 1 | 71.337 | `OperacionRegistrada`, acumulado 1.300 |
| 6 | rechazo del exceso diario (200) | 0 | 40.422 | ninguno |
| 7 | pausa | 1 | 51.986 | `Paused` |
| 8 | upgrade V2 | 1 | 40.013 | `Upgraded` |
| 9 | configuración V2 (2.000) | 1 | 61.915 | `Initialized(2)` |
| 10 | reanudar | 1 | 30.175 | `Unpaused` |
| 12 | rechazo del exceso global (800) | 0 | 44.877 | ninguno |
| 13 | registro legítimo V2 (600) | 1 | 90.891 | `OperacionRegistrada`, acumulado 1.900 |
| 14 | frontera global exacta (100) | 1 | 73.779 | `OperacionRegistrada`, acumulado 2.000 |
| 15 | rechazo después de frontera (1) | 0 | 44.865 | ninguno |

- **La primera transacción consume más gas que la segunda.** La primera escribe por primera vez en slots que estaban en cero (`totalProcesado` y `procesadoPorDia[dia]`), lo que en la EVM cuesta más que actualizar un valor existente. La diferencia es exactamente 34.200 = 2 × (22.100 − 5.000): dos escrituras de cero a no cero frente a dos actualizaciones. Ambas escriben una referencia nueva.
- **El gas de una reversión depende de hasta dónde llegó la ejecución.** El rechazo sin rol (C03, 29.459) falla en el modificador, antes de leer el storage, así que consume menos que un rechazo diario (40.422) o global (44.877), que leen referencias, acumulado y límite antes de revertir.
- **El gas no depende del valor de la cantidad.** El laboratorio MediRuta, con cantidades distintas, produce exactamente el mismo gas por etapa (sección 1.4).
- **Una reversión incluida no es una transacción ausente.** Ocupa un bloque, consume gas y aumenta el nonce de quien la envía, pero no deja escrituras ni eventos: logs = 0 y el total no cambia.
- **El evento es la evidencia observable de la aceptación.** Un mensaje de consola no prueba que una regla se haya aplicado; sí lo prueban el par recibo (status y logs) y estado (slots o `totalProcesado`) antes y después.
- **Los snapshots y la demostración están separados.** Las 40 comprobaciones se revierten después de cada caso; los 11 recibos de `recibos.json` pertenecen al recorrido continuo posterior, en la misma sesión.

### 5.2 Una prueba positiva y una negativa por capa

| Capa | Positiva | Negativa | Qué respalda |
|---|---|---|---|
| Red | R02: escenario mitigado sin indicadores | R01: escenario elevado con los cuatro indicadores | Medir el control efectivo de recursos, no el número de cuentas |
| RPC | H01: chainId con credencial válida | H02 / P04: 401 con credencial errónea y 403 en `admin_peers` | Conocer el endpoint no basta; la escritura y la administración no se exponen |
| Dependencias | D01: mensaje dentro de la política | D04: nonce repetido | Sin nonce persistido, la repetición sería indetectable |
| Contrato V1 | C07: 800 aceptado (y C01 con evento) | C06: 801 rechazado sin cambios; C03: cuenta externa | La frontera es inclusiva, conocer la dirección no autoriza y el rechazo no modifica el estado |
| Actualización | U03: proxy, roles y estado conservados | U02: actualizar sin pausa da `ExpectedPause` | El cambio solo ocurre en un estado controlado y conserva la información |
| V2 | U08: total exacto de 2.000 | U08: +1 da `LimiteGlobalExcedido` | El límite global no se reinicia con el día |

### 5.3 Inconsistencias detectadas y cómo se resolvieron

| # | Observación | Tratamiento | Verificación |
|---:|---|---|---|
| 1 | El laboratorio guiado (MediRuta) trae sus propias cifras (1.000 / 1.800 / 2.500) y `evidencias_referencia/` de otra sesión | Se usó como referencia y comparativa; se trabajó con el `datos/caso.json` del taller (800 / 1.400 / 2.000) y no se incluyeron sus evidencias de referencia | Aritmética del caso: 1.300 + 200 > 1.400; 1.300 + 800 > 2.000; 1.300 + 600 + 100 = 2.000; todas las cantidades ≤ 800 |
| 2 | El contrato de la actividad acepta fuentes con elementos repetidos si hay dos distintos (`[A, B, A]`) | Se rechaza la lista completa: una repetición infla el recuento aparente | T3-12 en `complementarias.json`; D06 sin cambios |
| 3 | Una política RPC con token vacío aceptaría la cabecera `Bearer ` | Se falla de forma cerrada con 401 | Caso "política con token vacío" en `complementarias.json` |
| 4 | `ejecutar.mjs` deja las evidencias en `salidas/`, excluida del control de versiones, y cada ejecución genera identidades nuevas | `generar_evidencias.mjs` ejecuta todo en una sesión, copia a `evidencias/` y calcula SHA-256 | `evidencias/MANIFIESTO.json` |
| 5 | El administrador puede concederse `SEGURIDAD` y `ACTUALIZADOR`: pausar, actualizar y configurar sin nadie más | Se documenta como riesgo de gobierno (mejora 1); no se cambió el contrato para no alterar la herencia ni las pruebas | Lectura de `AccessControlUpgradeable` (`grantRole` exige solo el rol administrador del rol) |
| 6 | Entre `upgradeToAndCall(impl, "0x")` e `initializeV2` existe una ventana con V2 sin configurar | La cubren la pausa y el fallo seguro `ConfiguracionV2Pendiente` | U05 |
| 7 | El README indicaba carpetas `semana1-autonomo-cacaoandes` y `s2-seguridad-blockchain`; la real es `semana2-seguridad-blockchain` | Corregido en `README.md` | — |
| 8 | `docs/VERIFICACION.md` solo describía el estado inicial (6/40), y `diagnostico.mjs` sigue diciendo "En el autónomo están pendientes" | Se añadió el estado resuelto a VERIFICACION; el script del docente no se modificó | `evidencias/consola/02_diagnostico.txt` |

### 5.4 Verificación propia de las evidencias

`scripts/verificar_evidencias.mjs` revisa que los cuatro archivos cuenten la misma historia y no contengan secretos. Resultado: **21/21** (`evidencias/verificacion_evidencias.json`). Entre sus controles: 40/40 y reparto 4/8/6/13/9; prefijo de storage idéntico y `limiteGlobal` en el slot 5; `recibos.json` idéntico a `demostracion.recibos`; mismo proxy en U03 y en la demostración; bloques crecientes; revertidos con status 0, gas > 0 y sin logs; eventos con cantidades 600, 700, 600, 100 y acumulados 600, 1.300, 1.900, 2.000; total final 2.000. Para el control de secretos deriva las 20 claves privadas de las cuentas de desarrollo de Hardhat y comprueba que no aparezcan, junto con `Bearer`, `token`, `privateKey`, `mnemonic`, `password` y `secret`.

Para comprobar que el verificador realmente detecta problemas hicimos dos pruebas negativas en una copia fuera del repositorio: (1) un archivo con la clave privada de la cuenta 0 y un campo `token` → el control falló como debía (20/21); (2) `final.total` cambiado a 2001 → falló el control de la frontera. En el primer intento la clave que pegamos estaba mal copiada y el control no la detectó; lo revisamos derivando la clave con ethers y repetimos la prueba con el valor correcto. Lo dejamos anotado porque una prueba negativa mal construida da una falsa sensación de seguridad.

## 6. Procedimiento de cambio: responsables, aprobación, pausa, verificación y reanudación

Secuencia: proponer → revisar → aprobar (comité) → **pausar** (seguridad) → actualizar (actualizador) → configurar (administrador) → **verificar** (revisor y seguridad) → **reanudar** (seguridad) → monitorear.

### 6.1 Responsables

| Actividad | Responsable | Aprueba | Evidencia que conserva |
|---|---|---|---|
| Proponer el cambio (justificación, alcance y riesgos) | Equipo de desarrollo | Comité del consorcio | Solicitud de cambio con versión, hash del código y análisis de impacto |
| Revisar el código y las dependencias | Revisor independiente (no el autor) | Comité | Diferencias de código, `package-lock.json` sin cambios no justificados y compilación reproducible |
| Comparar el almacenamiento | Revisor | Comité | `almacenamiento.json` con `compatible: true` y la nueva variable al final |
| Pruebas de regresión | Desarrollo y revisor | Comité | 48/48, 40/40 y 41/41; recibos de la demostración; `verificar_evidencias.mjs` 21/21 |
| Desplegar la implementación V2 (sin conectarla) | Desarrollo | — | Dirección y bytecode verificados |
| Pausar | `SEGURIDAD` | Comité (decisión registrada) | Recibo de `pausar` con el evento `Paused` |
| Actualizar | `ACTUALIZADOR` | Comité | Recibo de `upgradeToAndCall` con el evento `Upgraded`; nuevo slot de implementación |
| Configurar V2 | Administrador | Comité | Recibo de `initializeV2(2000)`; slot 5 = 2.000 |
| Verificar después del cambio | Revisor y seguridad | — | Igualdad de proxy, código, slots 0 a 4, roles, referencias y acumulado; `version() == "V2"` |
| Reanudar | `SEGURIDAD` | Comité, después de la verificación | Recibo de `reanudar` con el evento `Unpaused` |
| Monitorear las primeras operaciones | Seguridad y operación | — | Eventos `OperacionRegistrada`, rechazos y alertas |

### 6.2 Criterios para detener el cambio o mantener la pausa

- `almacenamiento.json` con `compatible: false`, o una variable nueva que no esté al final.
- Cualquier prueba de regresión distinta de OK, o un recibo de actualización con status 0.
- Después del cambio: proxy o código distintos, algún slot entre 0 y 4 modificado, un rol perdido, una referencia previa marcada como libre o un acumulado diario distinto.
- `initializeV2` revertido (por ejemplo, un límite global menor que el acumulado, U04) o `version()` distinto de `V2`.
- Discrepancias entre el bytecode desplegado y el aprobado, o actividad no explicada en roles (`RoleGranted`) durante la ventana.

Mientras haya una condición abierta, el contrato sigue en pausa: las consultas continúan, pero no se registran despachos nuevos.

### 6.3 Sustitución posterior o reversión

Volver a apuntar el proxy a V1 no es automáticamente seguro. V1 ignoraría el slot 5 (`limiteGlobal`) y dejaría de aplicar el límite global, así que el estado acumulado bajo V2 quedaría sin la regla que lo limitaba; además, el `reinitializer(2)` ya consumido impediría reconfigurar V2 tal cual. Una reversión debe tratarse como un cambio nuevo con el mismo procedimiento: una implementación V2.1 corregida que conserve el layout (slots 0 a 5), y no un retroceso de versión.

## 7. Recomendación de arquitectura sobre dependencias externas

**Quién produce y verifica la prueba de origen.** En un sistema real, la evidencia de que un mensaje proviene del dominio correcto la produce un verificador independiente del emisor: un cliente ligero que valida encabezados y pruebas de Merkle de la red de origen, o un comité de firmantes de organizaciones distintas que firma un mensaje EIP-712 con dominio, nonce, contenido y caducidad. El contrato consumidor debe verificar esa prueba en cadena, y no recibir un booleano.

**Cómo se conserva el nonce.** En el storage del contrato que ejecuta la acción, con un `mapping(bytes32 dominio => uint256 ultimoNonce)` actualizado en la misma transacción que acepta el mensaje. Si el nonce se guarda en la aplicación, dos procesos podrían aceptar el mismo mensaje en paralelo.

**Cómo se vincula con la ejecución autorizada.** El hash del mensaje validado debe incluirse en la referencia de `registrar` (por ejemplo, `referencia = keccak256(dominio, nonce, contenido)`). Así la unicidad de referencias (C08) impide ejecutar el mismo mensaje dos veces, y el evento registra qué entrada externa autorizó cada despacho.

**Qué impide que una dependencia comprometida influya.** Un umbral de fuentes independientes (no basta con nombres distintos), los límites por operación, por día y globales que el contrato aplica aunque el dato externo sea falso, y la pausa para contener el incidente.

## 8. Reflexión crítica

1. **¿Por qué el indicador de mayoría PoW no debe aplicarse al número de cuentas de cualquier red?** En PoW la influencia depende del cómputo, no de las identidades. En el escenario elevado, A aparece en dos entradas de poder y tres validadores, pero lo relevante es su 55 % del cómputo agrupado. En PoS los umbrales relevantes son 1/3 (bloquear la finalidad) y 2/3 (finalizar una historia), ponderados por stake. En una red permisionada se aplica el quórum de su protocolo (por ejemplo, Raft con mayoría frente a caídas, o BFT con 2f + 1 de 3f + 1). Aplicar "más de 50 % de cuentas" mediría lo que un atacante Sybil puede fabricar a bajo costo.
2. **¿Qué condiciones pueden favorecer Sybil, eclipse o decisiones prematuras ante reorganizaciones? ¿Qué no demuestran los datos preparados?** Varias identidades de validador bajo un mismo operador favorecen la apariencia Sybil de pluralidad. Los pares que dependen de un solo proveedor facilitan el aislamiento (eclipse). Actuar con 1 confirmación cuando la política exige 3 expone la decisión a una reorganización y al doble gasto, sobre todo si un operador concentra la mayoría del cómputo. Los datos no demuestran que haya un ataque: la atribución de propietarios y proveedores es un supuesto de entrada, y comprobarla requeriría evidencias externas (contratos, ASN y redes, cuentas en la nube, gestión de claves).
3. **¿Qué protege una credencial RPC y qué no protege validar solamente el origen?** La credencial autentica al cliente y permite rechazar a quien solo conoce la dirección (H02). El origen solo lo respeta el navegador: cualquier cliente HTTP puede enviar `Origin: https://campus.aula`. Validar solo el origen no protege contra scripts, servidores ni herramientas de línea de comandos. Tampoco basta el token si viaja sin TLS o se comparte entre aplicaciones: en producción se necesitan TLS (o mTLS) y credenciales por cliente, de corta duración y con rotación.
4. **¿Qué garantías faltan al usar `pruebaValida` y nombres de fuentes como entradas preparadas?** `pruebaValida` no prueba nada: es un booleano que cualquiera puede poner en `true`. Faltan la autenticidad del origen, la vinculación criptográfica con el contenido y la verificación de la finalidad en la red de origen. Dos nombres distintos no garantizan independencia: `fuenteA` y `fuenteB` pueden pertenecer al mismo operador o depender del mismo proveedor de datos. Y como el nonce no se guarda, la protección contra repeticiones depende de quien llame a la función.
5. **¿Por qué una consulta `view` y una transacción revertida tienen efectos diferentes sobre inclusión y gas?** Una `view` llamada con `eth_call` se ejecuta en el nodo sobre un estado dado y devuelve un resultado: no se firma, no entra en un bloque, no genera recibo ni costo (C02, H04). Una transacción revertida sí se incluye: ocupa un bloque, genera un recibo con status 0, consume el gas hasta el punto del fallo (40.422 en el bloque 6) y aumenta el nonce de quien la envía, aunque sus escrituras y eventos se descarten.
6. **¿Qué debe conservarse además de la dirección del proxy al actualizar?** El código del proxy, el layout del almacenamiento (mismos nombres, tipos, slots y offsets; variables nuevas al final), los valores (total, límites), el contenido de los mappings (referencias procesadas y acumulado diario), los roles y el estado de pausa esperado. Que la dirección se conserve no garantiza que el estado se haya conservado correctamente.
7. **¿Qué poder conserva el administrador y qué aporta una multifirma o demora temporal?** `DEFAULT_ADMIN_ROLE` puede conceder y revocar cualquier rol, incluido concederse `SEGURIDAD` y `ACTUALIZADOR`, con lo que podría pausar, actualizar a una implementación arbitraria y reanudar sin nadie más. Una multifirma (por ejemplo 3 de 4 organizaciones) exige aprobaciones plurales; un timelock hace públicas las acciones con anticipación para que los demás puedan revisarlas, objetarlas o salir antes de que se ejecuten.
8. **¿Por qué pasar las 48 pruebas no equivale a una auditoría completa de una plataforma?** Las pruebas comprueban lo que se escribió para comprobar, sobre una EVM local de un solo proceso. No cubren consenso, finalidad, latencia, particiones, gestión de claves reales, TLS, denegación de servicio distribuida, vulnerabilidades de bibliotecas no ejercitadas, almacenamiento con espacio de nombres fuera del prefijo, MEV ni la independencia de las organizaciones. Una auditoría añade revisión manual, análisis estático y formal, fuzzing de invariantes y revisión de la configuración desplegada y del gobierno.

## 9. Limitaciones: controles demostrados frente a mecanismos externos o gobierno

| Aspecto | Demostrado | Requiere mecanismos externos o gobierno |
|---|---|---|
| Red | Indicadores sobre datos preparados (R01 a R04, 10 complementarias) | Medir la propiedad real de operadores, proveedores y claves; diversidad de clientes |
| Consenso | Ninguno (EVM local, chainId 31337) | Red desplegada con nodos de organizaciones distintas |
| RPC | Credencial, origen, lista blanca, cuerpo ≤ 2.048 bytes, 429 por sesión y lectura real a la EVM | TLS o mTLS, proxy inverso, identidades por cliente, cuotas distribuidas y SIEM |
| Dependencias | Política de dominio, nonce, vigencia y fuentes (D01 a D06, 16 complementarias) | Verificación criptográfica, nonce persistido en cadena y fuentes con independencia comprobada |
| Contrato | Roles, pausa, unicidad, límites, eventos y fallo seguro (C01 a C13) | Revisión independiente y auditoría |
| Actualización | Rol, pausa, configuración, conservación del estado y slot ERC-1967 (U01 a U09) | Multifirma, timelock y verificación del bytecode en el despliegue |
| Gobierno | Separación de cuentas | Aprobación plural, registro de decisiones y gestión de conflictos |

Otras limitaciones: las direcciones y hashes cambian en cada ejecución; el gas medido es de ejecución local; la comparación de layout solo cubre las variables del caso; cuatro cuentas de desarrollo no equivalen a cuatro organizaciones independientes.

## 10. Recomendación y dos mejoras sustentadas en los resultados

**Decisión: continuar como piloto, con ajustes. No se recomienda la operación empresarial todavía.**

**Por qué continuar.** Las evidencias muestran que la aplicación aplica la política en la capa donde importa, que es la ejecución: las cuentas sin rol, las referencias repetidas, las cantidades fuera de límite y las operaciones en pausa se rechazan sin dejar efectos. La actualización conserva la dirección, el estado y los roles, y la interfaz de consulta ya no expone escritura ni administración.

**Por qué no pasar todavía a producción.** El administrador concentra el poder de reasignar roles y actualizar. Las dependencias externas no tienen verificación criptográfica ni nonce persistido. Y ninguna evidencia acredita consenso distribuido ni independencia real entre las organizaciones.

**Mejora 1. Gobierno plural de administración y actualización.**
- *Qué se hace:* asignar `DEFAULT_ADMIN_ROLE` y `ACTUALIZADOR` a una multifirma del consorcio (3 de 4 organizaciones) detrás de un `TimelockController` con 48 h de demora. Usar `AccessControlDefaultAdminRules`, que obliga a transferir el rol de administrador en dos pasos con espera. Ejecutar la actualización en una sola transacción, `upgradeToAndCall(v2, initializeV2(2000))`, para cerrar la ventana sin configurar.
- *Evidencia que la motiva:* U02 a U05, bloques 8 y 9 (una sola cuenta actualiza y otra configura) y la observación 5 de la sección 5.3.
- *Responsable:* comité del consorcio (aprueba); desarrollo (implementa); seguridad (opera la pausa, que debe quedar fuera del timelock para reaccionar de inmediato).
- *Riesgo que reduce:* que un administrador o actualizador comprometido o malintencionado actualice a una lógica arbitraria sin aviso, el patrón de incidentes de puentes como Nomad o Ronin.

**Mejora 2. Verificación en cadena de entradas externas con nonce persistido.**
- *Qué se hace:* un contrato consumidor que verifique atestaciones EIP-712 firmadas por al menos 2 de 3 firmantes de organizaciones distintas (dominio, nonce, contenido y caducidad), que guarde `ultimoNonce[dominio]` en la misma transacción y que derive la referencia de `registrar` del hash del mensaje.
- *Evidencia que la motiva:* D01 a D06 y las 16 complementarias de dependencias muestran que la política es correcta, pero se aplica fuera de la cadena, sobre un booleano y con un nonce que nadie guarda (D04 solo rechaza porque la prueba le pasa `ultimoNonce = 10`).
- *Responsable:* integración (implementa); comité (admite los firmantes y verifica su independencia); auditor (revisa).
- *Riesgo que reduce:* repetición de mensajes, aceptación de datos de otra red y dependencia de un único proveedor comprometido.

**Otras mejoras recomendadas:** llevar la pasarela RPC a TLS o mTLS con credenciales por cliente y cuotas por identidad; añadir alertas sobre eventos `RoleGranted`, `Paused` y `Upgraded`; integrar `generar_evidencias.mjs` y `verificar_evidencias.mjs` en una integración continua; y evaluar una ventana móvil de 24 h si el riesgo de concentración alrededor de la medianoche resulta relevante.

## 11. Reproducibilidad

```sh
npm ci --ignore-scripts
node scripts/diagnostico.mjs
node --test test/base.test.mjs                  # 8/8
node scripts/ejecutar.mjs --grupo=red           # 4
node scripts/ejecutar.mjs --grupo=rpc           # 8
node scripts/ejecutar.mjs --grupo=dependencias  # 6
node scripts/ejecutar.mjs --grupo=contrato      # 13
node scripts/ejecutar.mjs --grupo=actualizacion # 9
node scripts/ejecutar.mjs                       # 40/40 + demostración
node --test test/*.test.mjs                     # 48/48
node scripts/complementarias.mjs                # 41/41 (no requiere EVM)
node scripts/generar_evidencias.mjs             # todo en una sesión → evidencias/
node scripts/verificar_evidencias.mjs           # 21/21
```

La matriz de requisitos, pruebas y evidencias está en `docs/MATRIZ.md`, la vista resumida en `docs/ENTREGABLE.html` y el registro de cambios en `CHANGELOG.md`.

## Referencias

- Barros, G., & Gallagher, P. (2019). ERC-1822: Universal Upgradeable Proxy Standard.
- Douceur, J. R. (2002). The Sybil attack. IPTPS 2002, LNCS 2429, 251–260.
- Ethereum Foundation. (2026). Proof-of-stake attack and defense. https://ethereum.org/developers/docs/consensus-mechanisms/pos/attack-and-defense/
- Go Ethereum. (2024). JSON-RPC server y Security. https://geth.ethereum.org/docs
- Heilman, E., Kendler, A., Zohar, A., & Goldberg, S. (2015). Eclipse attacks on Bitcoin's peer-to-peer network. USENIX Security 15, 129–144.
- Nomad. (2022). Nomad Bridge hack: Root cause analysis.
- OpenZeppelin. (2026). Access control, Proxy, Writing upgradeable contracts. https://docs.openzeppelin.com/
- OWASP Foundation. (2023). OWASP Top 10 API Security Risks.
- Palladino, S., Giordano, F., & Croubois, H. (2019). ERC-1967: Proxy storage slots.
- Reyes, I. (2026). Material de la Semana 2: laboratorio guiado MediRuta y demostraciones Puente Aula. Seguridad Blockchain y Smart Contracts, UIDE / EIG Campus.
- Rose, S. et al. (2020). Zero Trust Architecture (NIST SP 800-207).
- Solidity Team. (2025). Solidity 0.8.30 documentation. https://docs.soliditylang.org/en/v0.8.30/
- Souppaya, M., Scarfone, K., & Dodson, D. (2022). Secure Software Development Framework v1.1 (NIST SP 800-218).
