# Laboratorio de criptografía aplicada a blockchain

Laboratorio educativo para observar cómo una modificación mínima cambia los hashes de un mensaje, cómo se construye y verifica una prueba de inclusión de Merkle y cómo una firma digital se vincula simultáneamente con una clave y con un contenido exacto.

El repositorio incluye además un contrato Solidity sencillo para comparar el resultado de Keccak-256 calculado en Node.js con el obtenido en la máquina virtual de Ethereum.

## Objetivos de aprendizaje

Al finalizar la práctica podrá:

- calcular SHA-256 y Keccak-256 sobre textos UTF-8;
- comparar el mensaje original con una versión alterada;
- construir un árbol de Merkle;
- generar y comprobar una prueba de inclusión;
- firmar un mensaje con una identidad temporal de Ethereum;
- verificar que la misma firma no autoriza un mensaje modificado;
- comprobar Keccak-256 mediante un contrato ejecutado en Remix VM.

## Requisitos

- Node.js 20 o superior;
- npm;
- conexión a Internet únicamente para instalar las dependencias;
- opcionalmente, un navegador para ejecutar el contrato en [Remix IDE](https://remix.ethereum.org/).

Compruebe el entorno con:

```bash
node --version
npm --version
```

## Estructura del repositorio

```text
laboratorio-criptografia-blockchain/
├── contracts/
│   └── VerificadorHash.sol
├── src/
│   └── practica_criptografia.mjs
├── test/
│   └── practica_criptografia.test.mjs
├── .gitignore
├── .nvmrc
├── LICENSE
├── README.md
├── SECURITY.md
├── package-lock.json
└── package.json
```

## Ejecución paso a paso

### 1. Obtener el repositorio

Si el proyecto ya se encuentra publicado en GitHub:

```bash
git clone URL_DEL_REPOSITORIO
cd laboratorio-criptografia-blockchain
```

Si descargó un archivo ZIP, descomprímalo y abra una terminal dentro de la carpeta `laboratorio-criptografia-blockchain`.

### 2. Instalar las dependencias

```bash
npm ci
```

`npm ci` utiliza las versiones registradas en `package-lock.json` para obtener una instalación reproducible.

### 3. Ejecutar el laboratorio

```bash
npm start
```

El programa realizará cuatro comprobaciones:

1. calculará SHA-256 y Keccak-256 sobre la orden original y la alterada;
2. construirá la raíz de Merkle de cuatro operaciones;
3. verificará la inclusión de la operación original y rechazará la alterada;
4. firmará el mensaje original y comparará las direcciones recuperadas.

La salida debe conservar la siguiente estructura:

```text
SHA-256 original : d566efa26b7b519a17f45ee8a9e9b72682ee584f23b6d65ad1ec951d0922592e
SHA-256 alterado : 9f8b7c576a8f86aa1ff1bae7ea968e07944b979d2404853400824d7715911a23
Keccak original  : 0xfa96ed7623c29f4e17f0198a4ca43b936b2a01124d372a9a540bb40505d342da
Keccak alterado  : 0x7ec88dc558dfd04eeca881fd2e13679493fb9b24087ba3f98e046f4e450b89de

Raíz de Merkle educativa: 7c55f61058d6765d253dc151fdc58ea1e791e6dbb4d242687e5adeb5b5826394
Prueba original válida   : true
Prueba alterada válida   : false

Dirección temporal       : 0x...
Firma válida original    : true
Firma válida alterada    : false
Clave privada impresa    : no
```

Los hashes y la raíz permanecerán constantes mientras no se modifiquen los textos o el procedimiento. La dirección cambiará en cada ejecución porque la identidad es temporal.

### 4. Ejecutar las pruebas automatizadas

```bash
npm test
```

La prueba ejecuta el laboratorio y comprueba que:

- la prueba de Merkle original sea válida;
- la operación alterada sea rechazada;
- la firma corresponda al mensaje original;
- la misma firma no corresponda al mensaje modificado;
- la clave privada no sea impresa.

### 5. Compilar el contrato Solidity localmente

```bash
npm run compile:solidity
```

Los archivos ABI y BIN serán creados en la carpeta `build/`, que está excluida del repositorio mediante `.gitignore`.

### 6. Ejecutar el contrato en Remix

1. Abra [Remix IDE](https://remix.ethereum.org/).
2. Cree un archivo llamado `VerificadorHash.sol`.
3. Copie el contenido de `contracts/VerificadorHash.sol`.
4. Abra **Solidity Compiler** y seleccione una versión compatible con `0.8.20`.
5. Compile el contrato.
6. Abra **Deploy & Run Transactions**.
7. Seleccione **Remix VM** como entorno.
8. Despliegue `VerificadorHash`.
9. Invoque `calcular` con el texto exacto:

```text
TX03: Autorizar pago de 25 unidades al proveedor A
```

El resultado debe coincidir con `Keccak original` mostrado por Node.js.

10. Invoque `coincide` utilizando el texto original y el hash obtenido. El resultado debe ser `true`.
11. Cambie `25` por `250` sin modificar el hash esperado. El resultado debe ser `false`.

## Interpretación

Un hash diferente permite concluir que los dos mensajes no contienen la misma secuencia de bytes, pero no identifica a la persona que produjo el cambio. La prueba de Merkle demuestra que la operación original es compatible con una raíz y una posición determinadas, pero no certifica que el lote sea verdadero o definitivo. La firma relaciona el mensaje exacto con una clave, pero tampoco demuestra por sí sola la identidad civil o la voluntad legítima del titular.

El árbol implementado aplica SHA-256 una sola vez sobre textos UTF-8 y concatena directamente los hashes de sus hijos. Es deliberadamente educativo: no reproduce la serialización, el doble SHA-256 ni el orden interno de bytes utilizado por Bitcoin.

## Publicación en un repositorio nuevo de GitHub

Después de crear un repositorio vacío en GitHub, ejecute desde esta carpeta:

```bash
git init
git add .
git commit -m "Agregar laboratorio de criptografía aplicada a blockchain"
git branch -M main
git remote add origin URL_DEL_REPOSITORIO
git push -u origin main
```

No incluya claves, archivos `.env`, frases de recuperación ni credenciales en los commits.

## Licencia

El código se distribuye bajo la licencia MIT. Consulte el archivo [LICENSE](LICENSE).
