# TypeScript Storage Contract - Proyecto con Ethers.js

Proyecto TypeScript para interactuar con un smart contract de Ethereum usando ethers.js v6.

## 📋 Descripción

Este proyecto demuestra cómo interactuar con un smart contract `Storage` desplegado en una red local de Anvil (Foundry). El contrato incluye funcionalidades para:

- Almacenar y recuperar números
- Gestionar balances por dirección
- Recibir pagos en ETH

## 🛠️ Tecnologías

- **TypeScript** - Lenguaje de programación
- **Ethers.js v6** - Librería para interactuar con Ethereum
- **Jest** - Framework de testing
- **Anvil/Foundry** - Red local de Ethereum

## 📦 Instalación

```bash
# Instalar dependencias
npm install
```

## ⚙️ Configuración

### 1. Asegúrate de que Anvil esté corriendo

```bash
anvil
```

### 2. Despliega tu contrato Storage

Despliega el contrato y copia la dirección desplegada.

### 3. Actualiza la dirección del contrato

Edita el archivo `src/config.ts` y reemplaza la dirección del contrato:

```typescript
export const STORAGE_CONTRACT_ADDRESS = 'TU_DIRECCION_AQUI';
```

## 🚀 Uso

### Compilar el proyecto

```bash
npm run build
```

### Ejecutar el programa principal

```bash
npm start
```

Este comando ejecutará el archivo `src/index.ts` que demuestra todas las funcionalidades del contrato.

### Modo desarrollo (auto-reload)

```bash
npm run dev
```

## 🧪 Testing

### Ejecutar todos los tests

```bash
npm test
```

### Ejecutar tests en modo watch

```bash
npm run test:watch
```

## 📁 Estructura del Proyecto

```
typeScript-avil-remix/
├── src/
│   ├── abi.ts                    # ABI del contrato Storage
│   ├── config.ts                 # Configuración (RPC, cuentas, dirección del contrato)
│   ├── StorageContract.ts        # Clase principal para interactuar con el contrato
│   ├── StorageContract.test.ts   # Tests del contrato
│   └── index.ts                  # Programa principal de demostración
├── dist/                         # Archivos compilados (generados)
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## 🔍 Funcionalidades del Contrato

### `store(num: number)`
Almacena un número (se suma 1 automáticamente en el contrato).

```typescript
await storage.store(10);  // Almacena 11
```

### `retrieve()`
Recupera el número almacenado.

```typescript
const number = await storage.retrieve();
```

### `getBalance()`
Obtiene el balance del msg.sender desde el mapping.

```typescript
const balance = await storage.getBalance();
```

### `setBalance(amount: bigint)`
Establece el balance del msg.sender.

```typescript
await storage.setBalance(1000n);
```

### `pagar(amountInEther: string)`
Envía ETH al contrato y actualiza el balance.

```typescript
await storage.pagar('0.5');  // Envía 0.5 ETH
```

## 📊 Cuentas de Anvil

El proyecto viene preconfigurado con las 10 cuentas de desarrollo de Anvil. Todas las cuentas tienen 10,000 ETH iniciales.

Ver archivo `src/config.ts` para la lista completa de cuentas y claves privadas.

## 🧩 Ejemplo de Uso

```typescript
import { StorageContract } from './StorageContract';
import { ACCOUNTS } from './config';

async function ejemplo() {
  // Crear instancia con la primera cuenta
  const storage = new StorageContract(ACCOUNTS[0].privateKey);
  
  // Almacenar un número
  await storage.store(42);
  
  // Recuperar el número
  const number = await storage.retrieve();
  console.log(`Número almacenado: ${number}`);  // 43
  
  // Establecer balance
  await storage.setBalance(1000n);
  
  // Enviar ETH
  await storage.pagar('0.1');
  
  // Ver balance actualizado
  const balance = await storage.getBalance();
  console.log(`Balance: ${balance}`);
}
```

## 📝 Smart Contract (Solidity)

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

## ✅ Tests Incluidos

El proyecto incluye una suite completa de tests que cubren:

- ✓ Lectura de datos del contrato
- ✓ Almacenamiento de números
- ✓ Gestión de balances
- ✓ Funciones payable
- ✓ Manejo de errores
- ✓ Integración completa
- ✓ Múltiples cuentas

## 🔧 Troubleshooting

### Error: "Se requiere un signer para esta operación"
Asegúrate de crear la instancia de StorageContract con una clave privada:
```typescript
const storage = new StorageContract(ACCOUNTS[0].privateKey);
```

### Error de conexión al RPC
Verifica que Anvil esté corriendo en `http://127.0.0.1:8545`

### Error de dirección de contrato inválida
Actualiza `STORAGE_CONTRACT_ADDRESS` en `src/config.ts` con la dirección correcta de tu contrato desplegado.

## 📄 Licencia

MIT

## 👤 Autor

Proyecto creado para demostración de integración TypeScript + Ethers.js + Ethereum

---

**Versión:** 1.0.0
**Fecha:** Octubre 2025

