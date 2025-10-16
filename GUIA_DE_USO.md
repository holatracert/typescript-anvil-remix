# 📘 Guía de Uso - TypeScript Storage Contract

## 🚀 Inicio Rápido

### Paso 1: Reiniciar Anvil (Importante)

Para evitar problemas con nonces de transacciones previas, es importante reiniciar Anvil:

```bash
# Si Anvil está corriendo, presiona Ctrl+C para detenerlo

# Inicia Anvil nuevamente
anvil
```

### Paso 2: Desplegar el Contrato

Crea un archivo `Storage.sol` con el siguiente contenido:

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

Despliega el contrato usando Foundry:

```bash
# Si estás en un proyecto Foundry
forge create Storage --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --rpc-url http://127.0.0.1:8545

# O usando cast
cast send --rpc-url http://127.0.0.1:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --create $(solc --bin Storage.sol | tail -n 1)
```

### Paso 3: Actualizar la Dirección del Contrato

Una vez desplegado, copia la dirección del contrato y actualízala en `src/config.ts`:

```typescript
export const STORAGE_CONTRACT_ADDRESS = 'TU_DIRECCION_AQUI';
```

### Paso 4: Ejecutar el Programa

```bash
# Compilar
npm run build

# Ejecutar demostración
npm run demo

# Ejecutar tests
npm test
```

## 📋 Comandos Disponibles

```bash
# Instalar dependencias
npm install

# Compilar TypeScript
npm run build

# Ejecutar programa principal
npm start

# Ejecutar demostración simple
npm run demo

# Ejecutar tests
npm test

# Ejecutar tests en modo watch
npm run test:watch

# Modo desarrollo con auto-reload
npm run dev
```

## 🔧 Solución de Problemas Comunes

### Error: "nonce too low" o "nonce has already been used"

**Causa:** Hay transacciones previas en Anvil que interfieren con el manejo de nonces.

**Solución:**
1. Detén Anvil (Ctrl+C)
2. Reinicia Anvil (`anvil`)
3. Redespliega el contrato
4. Actualiza la dirección en `src/config.ts`
5. Ejecuta nuevamente tu programa

### Error: "cannot estimate gas"

**Causa:** El contrato no está desplegado o la dirección es incorrecta.

**Solución:**
- Verifica que Anvil esté corriendo
- Verifica que el contrato esté desplegado
- Verifica que la dirección en `src/config.ts` sea correcta

### Error de conexión

**Causa:** Anvil no está corriendo o está en un puerto diferente.

**Solución:**
- Asegúrate de que Anvil esté corriendo en `http://127.0.0.1:8545`
- Verifica la URL del RPC en `src/config.ts`

## 💡 Ejemplo de Uso Programático

```typescript
import { StorageContract } from './StorageContract';
import { ACCOUNTS } from './config';

async function ejemplo() {
  // Usar la primera cuenta
  const storage = new StorageContract(ACCOUNTS[0].privateKey);
  
  // Leer número
  const num = await storage.retrieve();
  console.log('Número:', num);
  
  // Almacenar número (se suma 1)
  await storage.store(42);
  console.log('Almacenado:', await storage.retrieve()); // 43
  
  // Establecer balance
  await storage.setBalance(1000n);
  
  // Enviar ETH
  await storage.pagar('0.5');
  
  // Ver balance
  const balance = await storage.getBalance();
  console.log('Balance:', balance);
}
```

## 📊 Funciones del Contrato

| Función | Tipo | Descripción |
|---------|------|-------------|
| `store(uint256)` | write | Almacena un número (+1 automático) |
| `retrieve()` | read | Recupera el número almacenado |
| `getBalance()` | read | Obtiene balance del msg.sender |
| `setBalance(uint256)` | write | Establece balance del msg.sender |
| `pagar()` | payable | Recibe ETH y actualiza balance |

## 🧪 Ejecución de Tests

Los tests están diseñados para ejecutarse en secuencia. Si encuentras errores de nonce:

1. Reinicia Anvil
2. Redespliega el contrato
3. Actualiza la dirección en `src/config.ts`
4. Ejecuta `npm test`

## 📝 Notas Importantes

- Anvil proporciona 10 cuentas con 10,000 ETH cada una
- Las transacciones en Anvil son instantáneas
- Los nonces se manejan automáticamente por ethers.js
- Reiniciar Anvil limpia todo el estado de la blockchain

## 🔑 Cuentas Disponibles

El proyecto viene preconfigurado con las 10 cuentas de desarrollo de Anvil (ver `src/config.ts`).

Todas tienen 10,000 ETH inicialmente.

## 🌟 Características del Proyecto

✅ TypeScript con tipos completos  
✅ Integración completa con ethers.js v6  
✅ Suite de tests con Jest  
✅ Manejo de errores robusto  
✅ Ejemplos de uso documentados  
✅ Soporte para operaciones read/write/payable  
✅ Scripts de demostración incluidos  

---

**Proyecto creado para demostración de integración TypeScript + Ethers.js + Ethereum**

