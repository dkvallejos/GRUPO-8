# CacaoAndes Laboratorio autónomo de la semana 2

## Entrega del Grupo 8

Integrantes: Cevallos Toro, Henry Paul; Sandoval Robayo, Erick Fabian; Vallejos Tapia, Diana Carolina.

**Resultado:** siete tareas completas; 40/40 comprobaciones del caso, 48/48 pruebas automáticas, 41/41 comprobaciones complementarias y 21/21 controles de coherencia de las evidencias (Node.js 24.24.0).

**Informe completo:** [docs/INFORME.md](docs/INFORME.md) · PDF y Word en [entrega/](entrega/) · Matriz: [docs/MATRIZ.md](docs/MATRIZ.md) · Registro de modificaciones: [CHANGELOG.md](CHANGELOG.md)

### 1. Requisitos

- Node.js 24 (ver `.nvmrc`) y npm.
- Conexión a Internet solo para instalar las dependencias la primera vez. No se usan RPC externos, wallets, claves propias ni variables de entorno.

### 2. Instalación

```sh
npm ci --ignore-scripts
```

Instala exactamente las versiones de `package-lock.json`: Hardhat 3.0.9, ethers 6.15.0, solc 0.8.30 y OpenZeppelin Contracts / Contracts Upgradeable 5.4.0.

### 3. Diagnóstico

```sh
node scripts/diagnostico.mjs
node --test test/base.test.mjs          # 8/8
```

Debe indicar Node.js 24, Solidity 0.8.30, EVM shanghai y prefijo de almacenamiento compatible.

### 4. Compilación

```sh
node scripts/compilar.mjs
```

Compila `contracts/*.sol` con el solc local fijado y deja los artefactos en `artifacts/` (excluida del control de versiones).

### 5. Ejecución

```sh
node scripts/ejecutar.mjs --grupo=red           # 4/4
node scripts/ejecutar.mjs --grupo=rpc           # 8/8
node scripts/ejecutar.mjs --grupo=dependencias  # 6/6
node scripts/ejecutar.mjs --grupo=contrato      # 13/13
node scripts/ejecutar.mjs --grupo=actualizacion # 9/9
node scripts/ejecutar.mjs                       # 40/40 + demostración final (V2, total 2000)
node --test test/*.test.mjs                     # 48/48
node scripts/complementarias.mjs                # 41/41 (sin EVM)
```

### 6. Evidencias en una sola sesión

```sh
node scripts/generar_evidencias.mjs     # ejecuta todo lo anterior y escribe evidencias/
node scripts/verificar_evidencias.mjs   # 21/21: misma sesión, coherencia y ausencia de secretos
```

| Archivo | Contenido |
|---|---|
| `evidencias/resultados.json` | Las 40 comprobaciones por capa |
| `evidencias/almacenamiento.json` | Comparación del layout V1 → V2 |
| `evidencias/demostracion.json` | Estado antes y después de actualizar, antes de la frontera y final |
| `evidencias/recibos.json` | 11 recibos: hash, bloque, status, gas y logs |
| `evidencias/LECTURA.md` | Consulta vs. transacción aceptada vs. revertida; recibos con evento; estado del proxy |
| `evidencias/consola/` y `evidencias/capturas/` | Salidas de cada comando (texto y PNG), con el comando y el código de salida |
| `evidencias/MANIFIESTO.json` | SHA-256 de cada archivo y control de secretos |

Las direcciones y los hashes cambian en cada ejecución; status, rechazos, totales y fronteras se repiten.

### 7. Estructura

`contracts/` contratos · `src/` actividad y entorno · `test/` pruebas · `datos/` caso · `scripts/` ejecución y evidencias · `evidencias/` productos · `docs/` informe, matriz y material docente · `entrega/` informe en PDF/Word y vista HTML · `material_referencia/` enunciado, laboratorio MediRuta y demostraciones de clase.

---

Autor: Iván Reyes. Evaluación: rúbrica institucional sobre 40 puntos.

## Propósito

CacaoAndes necesita proteger su interfaz de consulta y un registro de autorizaciones de despacho. Aplicará los mismos mecanismos trabajados en MediRuta: análisis de riesgos de red, autorización RPC, control de dependencias, ejecución EVM, roles, pausa, límites y actualización con conservación del estado. El enunciado completo se encuentra en su plataforma CANVAS.

El trabajo es independiente de los archivos generados en la semana 1. Se reutiliza el contexto empresarial, pero todos los datos y recursos necesarios están incluidos. Tiempo orientativo: de tres a cuatro horas, después de preparar el entorno.

## Instalación y diagnóstico

Use Node.js 24 y abra una terminal en la raíz de este repositorio.

```sh
npm ci --ignore-scripts
node scripts/diagnostico.mjs
node --test test/base.test.mjs
```

La instalación requiere Internet una vez para obtener las versiones fijadas en `package-lock.json`. Los comandos de práctica posteriores utilizan compilador y EVM locales. No necesita iniciar una red externa, utilizar una wallet ni solicitar activos. El entorno fue verificado con Node.js 24.22.1.

El diagnóstico debe compilar los contratos e indicar compatibilidad del prefijo del almacenamiento. Las ocho pruebas base deben aprobarse desde el inicio. Los archivos iniciales compilan porque las tareas pendientes están señaladas mediante excepciones JavaScript o errores Solidity explícitos.

## Estado inicial

```sh
node scripts/ejecutar.mjs
```

En el estado entregado se esperan **6 comprobaciones correctas, 34 pendientes y 0 errores**, con código de salida 1. Las comprobaciones correctas corresponden a controles y estructura ya preparados. Las restantes requieren completar siete tareas. El resultado no indica un problema de instalación.

## Tareas

| Número | Archivo y función | Trabajo |
|---:|---|---|
| 1 | `src/actividad.mjs` y `analizarRiesgos` | Identificar los cuatro indicadores según el contrato. |
| 2 | `src/actividad.mjs` y `autorizarRPC` | Exigir credencial, origen y método de consulta admitidos. |
| 3 | `src/actividad.mjs` y `validarDependencia` | Comprobar origen, prueba preparada, nonce, vigencia y fuentes. |
| 4 | `contracts/ReglasOperativas.sol` y `validarOperacion` | Rechazar referencia vacía, cantidad cero y exceso unitario. |
| 5 | `contracts/RegistroV1.sol` y `registrar` | Aplicar validaciones, referencia única, límite diario, extensión V2, escrituras y evento. |
| 6 | `contracts/RegistroV1.sol` y `_authorizeUpgrade` | Exigir rol ACTUALIZADOR y pausa previa. |
| 7 | `contracts/RegistroV2.sol` y `_comprobarLimiteExtra` | Rechazar V2 sin configurar y exceso del límite global. |

Revise los detalles en `docs/CONTRATO.md`. Mantenga firmas de funciones, variables, orden del almacenamiento, modificadores, pruebas y datos. Si necesita otro cambio, justifíquelo y consérvelo en el registro de modificaciones.

## Comprobación por etapas

```sh
node scripts/ejecutar.mjs --grupo=red
node scripts/ejecutar.mjs --grupo=rpc
node scripts/ejecutar.mjs --grupo=dependencias
node scripts/ejecutar.mjs --grupo=contrato
node scripts/ejecutar.mjs --grupo=actualizacion
```

Se esperan, respectivamente, 4, 8, 6, 13 y 9 comprobaciones correctas una vez completadas las funciones. Las pruebas de actualización también dependen de las reglas de registro de V1. Una comprobación negativa es correcta cuando se obtiene el rechazo previsto, no cuando se acepta la operación inválida.

## Datos y resultados que deberá explicar

V1 admite hasta 800 sacos autorizados por operación y 1.400 por día. Las dos primeras operaciones registran 600 y 700: total 1.300. Registrar 200 adicionales el mismo día debe rechazarse.

V2 añade un límite global de 2.000. La actualización debe hacerse en pausa, mantener el acumulado y conservar roles y referencias. En un nuevo día, 800 adicionales producirían 2.100 y deben rechazarse; 600 producen 1.900 y se aceptan. Otras 100 alcanzan exactamente 2.000 y la unidad siguiente debe rechazarse.

## Validación final

```sh
node scripts/ejecutar.mjs
node --test test/*.test.mjs
```

La solución debe obtener 40/40 comprobaciones del caso y 48/48 pruebas automáticas. La ejecución completa genera `resultados.json`, `almacenamiento.json`, `demostracion.json` y `recibos.json` en `salidas/`. Copie las evidencias de una misma sesión a `evidencias/` para incluirlas en la entrega.

Cada prueba se aísla mediante snapshots. Los recibos de la demostración final corresponden a un recorrido posterior sin esos retrocesos. La cadena se mantiene en memoria y se cierra al finalizar el comando; para repetirla vuelva a ejecutar el laboratorio. Las cuentas y direcciones cambian y no se exige un número fijo de gas.

## Productos y evaluación

Entregue código y README reproducibles, datos y pruebas originales, carpeta de evidencias, informe basado en `docs/INFORME.md` y registro de cambios. Relacione requisitos, pruebas y productos. Consulte la rúbrica original en `docs/Rubrica_institucional.png` y su correspondencia con productos en `docs/RUBRICA.md`.

La valoración distribuye 16 puntos en aplicación técnica, 10 en resolución y razonamiento, 8 en resultados y evidencias y 6 en organización y reflexión. Las pruebas aportan evidencia técnica, y el informe debe justificar arquitectura, alternativas y limitaciones.

## Alcance que debe reconocer

La EVM ejecuta bytecode, pero no demuestra consenso entre organizaciones. Los indicadores de PoW y pares se calculan sobre datos preparados. `pruebaValida` tampoco verifica un puente real: es un atributo del escenario. Los nombres de fuentes, las cuentas de roles y la lista de métodos no sustituyen la verificación de identidades, independencia o gobierno en una plataforma desplegada.

El contrato registra cantidades de demostración y no mueve fondos. El administrador puede gestionar roles; la separación inicial de cuentas no implementa multifirma ni demora temporal. Estos aspectos deben analizarse en el informe y en las dos mejoras propuestas.

## Ayuda

Para instalación, utilice el diagnóstico y las ocho pruebas base. Para implementación, identifique grupo, función y error esperado, contraste con MediRuta y vuelva a comprobar. La solución docente se distribuye por separado.

## Clonar el repositorio y comenzar a trabajar

Sigue estos pasos para descargar el repositorio y trabajar localmente desde Visual Studio Code.

### 1. Requisitos previos

Verifica que tengas instalados:

- [Git](https://git-scm.com/downloads)
- [Visual Studio Code](https://code.visualstudio.com/)

### 2. Abrir PowerShell

Abre PowerShell o la terminal integrada de Visual Studio Code y dirígete a la carpeta donde guardarás el proyecto. Por ejemplo:

```powershell
cd $HOME\Documents
```

### 3. Clonar el repositorio

Ejecuta el siguiente comando:

```powershell
git clone https://github.com/lobo087/semana2-seguridad-blockchain.git
```

Esto descargará el repositorio y creará la carpeta `semana2-seguridad-blockchain`.

### 4. Abrir el proyecto en VS Code

Ingresa a la carpeta del proyecto:

```powershell
cd semana2-seguridad-blockchain
```

Abre el proyecto en Visual Studio Code:

```powershell
code .
```

### 5. Verificar el repositorio

Comprueba que Git reconoce el proyecto y que está conectado al repositorio original:

```powershell
git status
git remote -v
```

### 6. Guardar los cambios

Después de modificar los archivos, puedes registrar tus cambios localmente con los siguientes comandos:

```powershell
git add .
git commit -m "Descripción de los cambios realizados"
```
Para publicar los cambios en GitHub, necesitarás permisos de escritura en el repositorio original o trabajar desde un *fork* de tu propia cuenta.

**Nota:** Clonar el repositorio no modifica el proyecto original. Los cambios realizados localmente solo se publican en GitHub cuando se ejecuta un `git push` con los permisos correspondientes.