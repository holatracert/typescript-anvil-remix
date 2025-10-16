# ⚡ Instrucciones Rápidas de Inicio

## 🚦 Inicio en 3 Pasos

### 1️⃣ Reiniciar Anvil

```bash
# Detén Anvil si está corriendo (Ctrl+C)
# Luego reinicia:
anvil
```

### 2️⃣ Desplegar el Contrato

**Opción A - Usando Foundry (Recomendado):**

```bash
# Crea un archivo Storage.sol con el contrato
# Luego despliega:
forge create Storage \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  --rpc-url http://127.0.0.1:8545
```

**Opción B - Si el contrato ya está en 0x5FbDB2315678afecb367f032d93F642f64180aa3:**

¡No necesitas hacer nada! Esa es la dirección por defecto en `src/config.ts`

### 3️⃣ Ejecutar el Proyecto

```bash
cd /var/www/html/typeScript-avil-remix

# Ejecutar demostración
npm run demo

# O ejecutar tests
npm test
```

## 🎯 Verificación Rápida

```bash
# Verificar que Anvil está corriendo
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  http://127.0.0.1:8545

# Verificar que el contrato está desplegado
cast code 0x5FbDB2315678afecb367f032d93F642f64180aa3 --rpc-url http://127.0.0.1:8545
```

## ❓ ¿Algo Falló?

### Error: "nonce too low"
```bash
# Solución: Reinicia Anvil y redespliega
pkill anvil
anvil
# Luego redespliega el contrato (paso 2)
```

### Error: "cannot estimate gas"
```bash
# Verifica que Anvil está corriendo
ps aux | grep anvil

# Verifica la dirección del contrato en src/config.ts
cat src/config.ts | grep STORAGE_CONTRACT_ADDRESS
```

### Error: "Connection refused"
```bash
# Asegúrate de que Anvil está en el puerto correcto
# Debe mostrar: Listening on 127.0.0.1:8545
```

## 📖 Código del Contrato

```solidity
// SPDX-License-Identifier: GPL-3.0
pragma solidity >=0.8.2 <0.9.0;

contract Storage {
    uint256 public number;
    mapping(address => uint256) private _balances;

    function store(uint256 num) public {
        number = num + 1;
    }

    function retrieve() public view returns (uint256) {
        return number;
    }

    function getBalance() public view returns (uint256) {
        return _balances[msg.sender];
    }

    function setBalance(uint256 amount) public {
        _balances[msg.sender] = amount;
    }

    function pagar() public payable {
        _balances[msg.sender] += msg.value;
    }
}
```

## 🎉 Salida Esperada

Cuando ejecutes `npm run demo` deberías ver algo como:

```
🎯 Demostración del contrato Storage
============================================================

📝 Cuenta utilizada: 0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f
📍 Contrato en: 0x5FbDB2315678afecb367f032d93F642f64180aa3

📖 LECTURA DE DATOS
------------------------------------------------------------
✓ Número almacenado actual: 0
✓ Balance en mapping: 0

📝 ALMACENANDO NÚMERO
------------------------------------------------------------
Ejecutando: store(99)...
✓ Número después de store(99): 100
  (Se suma 1 en el contrato, por eso es 100)

💰 ESTABLECIENDO BALANCE
------------------------------------------------------------
Ejecutando: setBalance(5000)...
✓ Balance actualizado: 5000

💸 ENVIANDO ETH AL CONTRATO
------------------------------------------------------------
ETH en la cuenta antes: 10000.0 ETH
Ejecutando: pagar(1.5 ETH)...
ETH en la cuenta después: 9998.499... ETH
✓ Balance en mapping después de pagar: 1500000000000000005000

🎉 ¡Demostración completada exitosamente!
```

---

**Para más detalles, consulta:**
- `README.md` - Documentación completa
- `GUIA_DE_USO.md` - Guía detallada
- `DEPLOYMENT_SCRIPT.md` - Opciones de despliegue

