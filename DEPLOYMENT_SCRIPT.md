# 🚀 Script de Despliegue del Contrato Storage

## Opción 1: Usando Remix IDE (Más Fácil)

1. Ve a [https://remix.ethereum.org](https://remix.ethereum.org)
2. Crea un nuevo archivo `Storage.sol`
3. Pega el código del contrato:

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

4. Compila el contrato (Ctrl+S)
5. Ve a la pestaña "Deploy & Run Transactions"
6. Selecciona "Injected Provider - Localhost" o "Custom - External Http Provider"
7. Ingresa `http://127.0.0.1:8545`
8. Selecciona la cuenta `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
9. Haz clic en "Deploy"
10. Copia la dirección del contrato desplegado

## Opción 2: Usando Foundry/Forge

### Paso 1: Crear proyecto Foundry (si no existe)

```bash
# Crear nuevo proyecto
forge init storage-project
cd storage-project
```

### Paso 2: Crear el contrato

```bash
# Crear archivo del contrato
cat > src/Storage.sol << 'EOF'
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
EOF
```

### Paso 3: Desplegar con Forge

```bash
# Desplegar el contrato
forge create src/Storage.sol:Storage \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  --rpc-url http://127.0.0.1:8545

# La salida mostrará algo como:
# Deployer: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
# Deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
# Transaction hash: 0x...
```

## Opción 3: Usando Cast (Foundry)

```bash
# Compilar el contrato
solc --bin --abi Storage.sol -o build/

# Desplegar
cast send --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  --create $(cat build/Storage.bin)
```

## Opción 4: Script de Despliegue con Forge

Crea `script/Deploy.s.sol`:

```solidity
// SPDX-License-Identifier: GPL-3.0
pragma solidity >=0.8.2 <0.9.0;

import "forge-std/Script.sol";
import "../src/Storage.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        Storage storage = new Storage();
        console.log("Storage deployed to:", address(storage));

        vm.stopBroadcast();
    }
}
```

Ejecutar:

```bash
# Configurar variable de entorno
export PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

# Ejecutar script
forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
```

## 📋 Después del Despliegue

1. Copia la dirección del contrato desplegado
2. Actualiza `src/config.ts` en el proyecto TypeScript:

```typescript
export const STORAGE_CONTRACT_ADDRESS = 'LA_DIRECCION_QUE_COPIASTE';
```

3. Verifica el despliegue:

```bash
# Ver el código del contrato
cast code DIRECCION_DEL_CONTRATO --rpc-url http://127.0.0.1:8545

# Llamar a retrieve()
cast call DIRECCION_DEL_CONTRATO "retrieve()" --rpc-url http://127.0.0.1:8545
```

## 🎯 Dirección Típica en Anvil

Cuando Anvil está recién iniciado, el primer contrato desplegado suele estar en:

```
0x5FbDB2315678afecb367f032d93F642f64180aa3
```

Esta es la dirección ya configurada en `src/config.ts`. Si tu despliegue resulta en esta misma dirección, ¡no necesitas cambiar nada!

## ⚠️ Notas Importantes

- Asegúrate de que Anvil esté corriendo antes de desplegar
- La cuenta `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` es la primera cuenta de Anvil
- Esta cuenta tiene 10,000 ETH disponibles para gas
- Cada vez que reinicias Anvil, necesitas redesplegar el contrato

## ✅ Verificar que el Contrato Funciona

```bash
# Verificar que el contrato está desplegado
cast code 0x5FbDB2315678afecb367f032d93F642f64180aa3 --rpc-url http://127.0.0.1:8545

# Llamar a retrieve() - debería retornar 0
cast call 0x5FbDB2315678afecb367f032d93F642f64180aa3 "retrieve()" --rpc-url http://127.0.0.1:8545

# Llamar a store(42)
cast send 0x5FbDB2315678afecb367f032d93F642f64180aa3 "store(uint256)" 42 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  --rpc-url http://127.0.0.1:8545

# Verificar que ahora es 43 (42 + 1)
cast call 0x5FbDB2315678afecb367f032d93F642f64180aa3 "retrieve()" --rpc-url http://127.0.0.1:8545
```

---

Una vez desplegado el contrato, puedes ejecutar el proyecto TypeScript con `npm run demo`

