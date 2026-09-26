// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title VerificadorHash
/// @notice Ejemplo educativo para calcular y comparar Keccak-256 en Solidity.
/// @dev El contrato no recibe ni almacena claves privadas o frases de recuperación.
contract VerificadorHash {
    /// @notice Calcula Keccak-256 sobre los bytes UTF-8 del texto recibido.
    /// @param texto Contenido exacto cuyo resumen se desea obtener.
    /// @return El hash bytes32 calculado por la máquina virtual de Ethereum.
    function calcular(
        string calldata texto
    ) external pure returns (bytes32) {
        return keccak256(bytes(texto));
    }

    /// @notice Comprueba si un texto produce el hash esperado.
    /// @param texto Contenido que será procesado mediante Keccak-256.
    /// @param hashEsperado Resumen con el que se comparará el resultado.
    /// @return true cuando ambos valores coinciden; false en caso contrario.
    function coincide(
        string calldata texto,
        bytes32 hashEsperado
    ) external pure returns (bool) {
        return keccak256(bytes(texto)) == hashEsperado;
    }
}
