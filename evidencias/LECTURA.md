# Lectura de recibos y estado

Generado por `node scripts/generar_evidencias.mjs` a partir de `demostracion.json` y `recibos.json` (misma ejecución que `resultados.json`).

## Consulta, transacción aceptada y transacción revertida

| Tipo | Ejemplo | ¿Entra en un bloque? | Gas | Logs | Estado |
|---|---|---|---|---|---|
| Consulta `view` (`eth_call`) | C02 y H04 | No: `eth_blockNumber` igual antes y después | No se paga | — | Sin cambios (total 0) |
| Transacción aceptada | C01 | Sí, status 1 | 105.537 | 1 (OperacionRegistrada) | Cambia total y referencia |
| Transacción revertida | C03 (cuenta externa) | Sí, status 0 | 29.459 | 0 | Sin cambios |

## Recibos de la demostración final

| Bloque | Etapa | Status | Gas | Logs | Evento | Detalle |
|---:|---|:---:|---:|---:|---|---|
| 4 | registro V1 primera | 1 | 105.537 | 1 | OperacionRegistrada | cantidad 600, acumulado 600, día UTC 20738 |
| 5 | registro V1 segunda | 1 | 71.337 | 1 | OperacionRegistrada | cantidad 700, acumulado 1300, día UTC 20738 |
| 6 | rechazo del exceso diario | 0 | 40.422 | 0 | ninguno | — |
| 7 | pausa | 1 | 51.986 | 1 | Paused | — |
| 8 | upgrade V2 | 1 | 40.001 | 1 | Upgraded | — |
| 9 | configuración V2 | 1 | 61.915 | 1 | Initialized | versión 2 |
| 10 | reanudar | 1 | 30.175 | 1 | Unpaused | — |
| 12 | rechazo del exceso global | 0 | 44.877 | 0 | ninguno | — |
| 13 | registro legítimo V2 | 1 | 90.891 | 1 | OperacionRegistrada | cantidad 600, acumulado 1900, día UTC 20739 |
| 14 | frontera global exacta | 1 | 73.779 | 1 | OperacionRegistrada | cantidad 100, acumulado 2000, día UTC 20739 |
| 15 | rechazo después de frontera | 0 | 44.865 | 0 | ninguno | — |

El bloque que falta entre la reanudación y el primer registro de V2 es el bloque vacío que se mina al avanzar un día (`evm_increaseTime` + `evm_mine`).

## Estado del proxy antes y después de actualizar

| Dato | Antes (V1) | Después (V2) | Lectura |
|---|---|---|---|
| Dirección del proxy | `0x82d804Bf7a227667386664088974B5Ce589365c3` | `0x82d804Bf7a227667386664088974B5Ce589365c3` | se conserva |
| Versión | V1 | V2 | cambia (esperado) |
| Slot ERC-1967 de implementación | `…90cf18070daec232186e91aec3b91df9aef79b4b` | `…3e4b13f86d36b822c90f3ce29584006d906c8d6b` | cambia (esperado) |
| Slot 0 totalProcesado | 1300 | 1300 | se conserva |
| Slot 1 limitePorOperacion | 800 | 800 | se conserva |
| Slot 2 limiteDiario | 1400 | 1400 | se conserva |
| Slots 3 y 4 (mappings) | base del mapping | base del mapping | se conserva |
| Slot 5 limiteGlobal | 0 | 2000 | nuevo valor (initializeV2) |
| Pausado | false | false | reanudado |

Antes de la frontera global el total era 1900; al final es 2000.
