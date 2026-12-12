# Matriz de requisitos, pruebas, evidencias y criterios

Grupo 8: Cevallos Toro, Henry Paul; Sandoval Robayo, Erick Fabian; Vallejos Tapia, Diana Carolina.

## 1. Entregables solicitados y dónde están

| Entregable pedido en el enunciado | Archivo o carpeta | Estado |
|---|---|:---:|
| Repositorio con las siete tareas completadas | `src/actividad.mjs`, `contracts/ReglasOperativas.sol`, `contracts/RegistroV1.sol`, `contracts/RegistroV2.sol` | ✔ |
| Contratos, datos y pruebas originales sin cambios de firma | `contracts/`, `datos/`, `test/`, `src/casos_prueba.mjs` | ✔ |
| package.json y package-lock.json | raíz | ✔ |
| README con instalación, diagnóstico, compilación y ejecución | `README.md` (sección inicial "Entrega resuelta") | ✔ |
| Carpeta evidencias con los cuatro productos de una misma sesión | `evidencias/resultados.json`, `almacenamiento.json`, `demostracion.json`, `recibos.json` | ✔ |
| Consultas, transacciones aceptadas y reversiones relacionadas con gas, eventos y estado | `docs/INFORME.md` > Evidencias > Lectura de los recibos | ✔ |
| Fronteras unitarias, diarias y globales | `docs/INFORME.md` > Pasos 3 y 5; `recibos.json` bloques 6, 12 a 15 | ✔ |
| Conservación de roles, referencias y dirección del proxy | `demostracion.json` > `antesActualizacion` / `despuesActualizacion`; U03 en `resultados.json` | ✔ |
| Informe basado en docs/INFORME.md | `docs/INFORME.md` | ✔ |
| Procedimiento de cambio con responsables | `docs/INFORME.md` > Procedimiento de cambio | ✔ |
| Dos mejoras sustentadas en resultados | `docs/INFORME.md` > Recomendación y mejoras | ✔ |
| Registro de modificaciones o historial de commits | `CHANGELOG.md` y `git log` | ✔ |
| Matriz de requisitos, pruebas y evidencias | este archivo y la vista `docs/ENTREGABLE.html` | ✔ |
| Sin node_modules, claves privadas ni credenciales | zip sin `node_modules/`; `evidencias/verificacion_evidencias.json` (control 21) | ✔ |
| Controles demostrados vs. que requieren gobierno externo | `docs/INFORME.md` > Controles demostrados… | ✔ |
| Integración de todo el material del taller (PDF, zip del taller, laboratorio MediRuta, demostraciones HTML, informe semana 1) | `material_referencia/`; `docs/INFORME.md` > Material utilizado | ✔ |
| Una prueba positiva y una negativa por capa | `docs/INFORME.md` > Evidencias > Una prueba positiva y una negativa por capa | ✔ |

## 2. Requisitos, pruebas y evidencias

| Requisito del caso | Implementación | Prueba positiva | Prueba negativa | Evidencia |
|---|---|---|---|---|
| Agrupar peso por operador; mayoría PoW estricta | Tarea 1 | R02 | R01, R04 | `grupos/resultados-red.json` |
| Regla PoW no aplica a otros modelos | Tarea 1 | R03 | — | `grupos/resultados-red.json` |
| Credencial obligatoria con comparación en tiempo constante | Tarea 2 | P01, H01 | P02, H02 (401) | `grupos/resultados-rpc.json` |
| Origen admitido | Tarea 2 | P01 | P03 (403) | `grupos/resultados-rpc.json` |
| Solo métodos de lectura | Tarea 2 + techo de la pasarela | H04 (`eth_call`) | P04 (403) | `grupos/resultados-rpc.json` |
| Límite de solicitudes de sesión | Pasarela | H03 (1.ª y 2.ª = 200) | H03 (3.ª = 429) | `grupos/resultados-rpc.json` |
| Cuerpo ≤ 2048, JSON válido, sin lotes, solo POST | Pasarela | — | B05 a B08 | `registros/pruebas_48.txt` |
| Dominio, prueba, nonce, vigencia y fuentes | Tarea 3 | D01 | D02 a D06 | `grupos/resultados-dependencias.json` |
| Referencia no vacía, cantidad > 0, ≤ 800 | Tarea 4 | C07 (800) | C04, C05, C06 | `grupos/resultados-contrato.json` |
| Referencia única | Tarea 5 | C01 | C08 | `grupos/resultados-contrato.json` |
| Límite diario 1.400 (día UTC) | Tarea 5 | C10 (1.400 exacto) | C09 (1.500), C10 (+1) | `recibos.json` bloque 6 |
| Evento y gas en transacción aceptada | Tarea 5 | C01 (status 1, gas 105.537) | — | `resultados.json` C01 |
| Consulta view sin efecto | — | C02 | — | `resultados.json` C02 |
| Cuenta externa sin autorización | Modificador `onlyRole` | — | C03 (status 0, 0 logs) | `resultados.json` C03 |
| Pausa por seguridad | Modificador `whenNotPaused` | Bloques 7 y 10 | C11, C12 | `recibos.json` |
| Inicialización única | `initializer`, `_disableInitializers` | — | C13 | `grupos/resultados-contrato.json` |
| Layout compatible y variable al final | Tarea 7 (posición de `limiteGlobal`) | U01 | — | `almacenamiento.json` |
| Actualizar solo con rol y pausa | Tarea 6 | Bloque 8 | U02 | `recibos.json`, `grupos/resultados-actualizacion.json` |
| Conservar proxy, código, estado y roles | Proxy ERC1967 + layout | U03 | — | `demostracion.json` |
| Configuración V2 ≥ acumulado y fallo cerrado | `initializeV2` + Tarea 7 | Bloque 9 | U04, U05 | `grupos/resultados-actualizacion.json` |
| Límite global 2.000 | Tarea 7 | U07, U08 (2.000 exacto) | U06 (2.100), U08 (+1) | `recibos.json` bloques 12 a 15 |
| Regresión en V2 | Herencia V1 → V2 | U09 | U09 | `grupos/resultados-actualizacion.json` |
| Casos borde de las tareas 1 a 3 | Tareas 1 a 3 | 41 complementarias | T1-10, T2 token vacío, T3-12 `[A, B, A]` | `complementarias.json` |
| Salidas con comando y código de salida | `generar_evidencias.mjs` | 12/12 pasos | — | `evidencias/consola/`, `evidencias/capturas/`, `MANIFIESTO.json` |
| Evidencias coherentes y sin secretos | `scripts/verificar_evidencias.mjs` | 21/21 | Pruebas negativas descritas en el informe | `verificacion_evidencias.json` |

## 3. Correspondencia con la rúbrica institucional (40 puntos)

| Criterio | Puntos | Qué lo respalda en la entrega |
|---|---:|---|
| 1. Análisis y resolución del caso práctico | 16 | Siete tareas implementadas sin alterar firmas, modificadores ni layout; 40/40 y 48/48; integración de red, RPC, dependencias, contrato y actualización (`docs/INFORME.md` > Aplicación de las siete tareas; `evidencias/`). |
| 2. Resolución del problema y razonamiento técnico | 10 | Registro de decisiones con alternativas, justificación y riesgos; análisis de los seis pasos esperados; explicación de por qué el umbral PoW no se traslada, por qué el origen no reemplaza la credencial y por qué conservar la dirección no es conservar el estado. |
| 3. Resultados, validación y evidencias técnicas | 8 | Cuatro productos de una misma sesión; tabla de recibos con status, gas y logs; positiva y negativa por capa; script de coherencia 21/21 con pruebas negativas; inconsistencias detectadas y corregidas. |
| 4. Organización, trazabilidad y reflexión crítica | 6 | README reproducible, CHANGELOG con un commit por tarea, esta matriz, procedimiento de cambio con responsables y criterios de parada, controles demostrados vs. gobierno externo, reflexión de las ocho preguntas, limitaciones y dos mejoras vinculadas a evidencias. |
