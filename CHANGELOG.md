# Registro de modificaciones

Grupo 8: Cevallos Toro, Henry Paul; Sandoval Robayo, Erick Fabian; Vallejos Tapia, Diana Carolina.

Base: archivo del taller `semana2-seguridad-blockchain-main.zip`, idéntico al repositorio inicial del docente (commits "Cargando el Repo" y "Modificando ReadME"). Estado inicial comprobado: diagnóstico correcto, 8/8 pruebas base, 6/40 comprobaciones, 34 pendientes, 0 errores (`evidencias/registros/estado_inicial_6de40.txt`).

| # | Commit | Archivos | Cambio | Comprobación después del cambio |
|---:|---|---|---|---|
| 1 | Tareas 1-3: análisis de riesgos, autorización RPC y validación de dependencias | `src/actividad.mjs` | `analizarRiesgos` agrupa peso por operador; `autorizarRPC` con `timingSafeEqual` y orden 401 → 403 → 403; `validarDependencia` con dominio, prueba, nonce, vigencia y fuentes | red 4/4, rpc 8/8, dependencias 6/6 |
| 2 | Tarea 4: validaciones elementales en ReglasOperativas | `contracts/ReglasOperativas.sol` | `ReferenciaVacia`, `CantidadCero`, `LimiteUnitarioExcedido` en ese orden | compila |
| 3 | Tarea 5: registro con referencia única, acumulado diario y evento | `contracts/RegistroV1.sol` | Validar todo antes de escribir; día UTC; `_comprobarLimiteExtra`; escrituras y evento al final | contrato 13/13 |
| 4 | Tarea 6: actualización solo con rol ACTUALIZADOR y contrato pausado | `contracts/RegistroV1.sol` | `_checkRole(ACTUALIZADOR)` y luego `_requirePaused()` | U02 |
| 5 | Tarea 7: límite global de V2 con configuración obligatoria | `contracts/RegistroV2.sol` | `ConfiguracionV2Pendiente` y `LimiteGlobalExcedido` | actualizacion 9/9 |
| 6 | Script de verificación de coherencia y secretos en las evidencias | `scripts/verificar_evidencias.mjs` (nuevo) | Revisa que los cuatro JSON sean de la misma sesión, los recibos, el estado y que no haya claves ni tokens | 21/21 |
| 7 | Evidencias de una misma ejecución: 40/40 comprobaciones y 48/48 pruebas | `evidencias/` | Copia de `salidas/` de la corrida completa, parciales por grupo y registros de consola | 40/40 y 48/48 |
| 8 | Informe, matriz, registro de cambios y corrección del README | `docs/INFORME.md`, `docs/MATRIZ.md`, `docs/VERIFICACION.md`, `README.md`, `CHANGELOG.md` | Informe completo; corrección del nombre de carpeta al clonar; estado resuelto en VERIFICACION | — |
| 9 | Integrantes del Grupo 8 | `docs/INFORME.md`, `README.md`, `docs/MATRIZ.md`, `CHANGELOG.md` | Encabezado con integrantes; informe en plural | — |
| 10 | Evidencias regeneradas sobre el zip del taller | `evidencias/` | Nueva corrida completa sobre la base del taller; cambian direcciones y hashes, se mantienen status, gas, bloques y totales | 40/40, 48/48, 21/21 |
| 11 | Integración del material del taller y vista del entregable | `material_referencia/`, `docs/INFORME.md`, `docs/MATRIZ.md`, `docs/ENTREGABLE.html` | Copias del enunciado, laboratorio MediRuta, demostraciones HTML e informe de la semana 1; sección que explica el uso de cada uno y la adaptación MediRuta → CacaoAndes | — |
| 12 | Fusión de informes y refuerzo de casos borde | `src/actividad.mjs`, `scripts/complementarias.mjs`, `scripts/generar_evidencias.mjs`, `docs/INFORME.md` | Rechazo de pesos inválidos, token vacío y fuentes repetidas; 41 comprobaciones complementarias; evidencias en una sola sesión con consola, LECTURA.md y MANIFIESTO.json (SHA-256); informe fusionado con tabla de rúbrica | 40/40, 48/48, 41/41, 21/21 |
| 13 | Comparativa con el laboratorio MediRuta y vista con estilo de las demostraciones de clase | `material_referencia/ejecucion_mediruta/`, `docs/ENTREGABLE.html` | Ejecución del laboratorio guiado (40/40, mismo gas por etapa) y vista HTML del entregable | — |
| 14 | Carpeta de productos de la entrega | `entrega/` | Informe en PDF y Word y vista HTML dentro del repositorio | — |
| 15 | Informe organizado según lo solicitado | `docs/INFORME.md`, `README.md`, `entrega/` | Guía de correspondencia con el enunciado; secciones de decisiones, restricciones, procedimiento de cambio y dos mejoras con títulos explícitos; enlace al informe desde el README | — |
| 16 | Auditoría contra los requisitos de entrega | `README.md`, `evidencias/`, `scripts/generar_evidencias.mjs` | README con secciones de instalación, diagnóstico, compilación, ejecución y evidencias; capturas PNG de cada comando; evidencias regeneradas en una sola sesión; manifiesto con 36 archivos | 40/40, 48/48, 41/41, 21/21 |

No se modificaron nombres de funciones, parámetros, variables, orden del almacenamiento, modificadores, pruebas, datos ni versiones de dependencias. Los refuerzos del punto 12 son validaciones adicionales dentro de las mismas funciones y no cambian ningún resultado esperado de las 40 comprobaciones.
