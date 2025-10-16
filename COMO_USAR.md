# 🚀 CÓMO USAR EL PROYECTO - Guía Rápida

## ✅ TU CONTRATO YA ESTÁ FUNCIONANDO

El contrato está desplegado en: **`0x0dcd1bf9a1b36ce34237eeafef220932846bcd82`**

---

## 📋 COMANDOS DISPONIBLES

### 🎯 **RECOMENDADO: Prueba Simple**

Este es el **mejor comando para empezar**. Ejecuta todas las funciones del contrato paso a paso:

```bash
npm run prueba
```

**Qué hace:**
- ✅ Lee datos iniciales del contrato
- ✅ Almacena un número (función `store`)
- ✅ Establece un balance (función `setBalance`)
- ✅ Envía ETH al contrato (función `pagar`)
- ✅ Verifica que todo funcione correctamente

**Salida esperada:**
```
🧪 PRUEBA SIMPLE DEL CONTRATO STORAGE
======================================================================

✓ Número almacenado: X
✓ Balance en mapping: X
✓ ETH disponible: 10000.0 ETH

...

🏆 EL CONTRATO ESTÁ FUNCIONANDO PERFECTAMENTE
```

---

### 🧪 **Pruebas Completas (16 tests)**

```bash
npm run pruebas
```

Ejecuta 16 tests exhaustivos del contrato (puede tener problemas de nonce si Anvil tiene estado previo).

---

### 🎭 **Demo Interactiva**

```bash
npm run demo
```

Demo simple y visual de todas las funcionalidades.

---

### 🧬 **Tests Automatizados con Jest**

```bash
npm test
```

Ejecuta la suite completa de 17 tests con Jest.

---

### 🔨 **Otros Comandos**

```bash
npm run build      # Compilar TypeScript a JavaScript
npm start          # Ejecutar programa principal
npm run dev        # Modo desarrollo con auto-reload
```

---

## 💡 CÓMO USAR EN TU PROPIO CÓDIGO

### Ejemplo Básico

```typescript
import { StorageContract } from './src/StorageContract';
import { ACCOUNTS } from './src/config';

async function ejemplo() {
  // Crear instancia del contrato con una cuenta
  const storage = new StorageContract(ACCOUNTS[0].privateKey);
  
  // Leer número almacenado
  const numero = await storage.retrieve();
  console.log('Número:', numero);
  
  // Almacenar número (se suma 1 automáticamente)
  await storage.store(42);
  console.log('Nuevo número:', await storage.retrieve()); // 43
  
  // Establecer balance
  await storage.setBalance(1000n);
  console.log('Balance:', await storage.getBalance()); // 1000
  
  // Enviar ETH
  await storage.pagar('0.5');
  const balance = await storage.getBalance();
  console.log('Balance después de pagar:', balance);
  // Balance = 1000 + 0.5 ETH en wei
}
```

---

## 📚 FUNCIONES DISPONIBLES

### **Clase StorageContract**

```typescript
// LECTURA (no requieren gas)
await storage.retrieve()                  // Leer número almacenado
await storage.getBalance()                // Leer balance del msg.sender
await storage.getNumber()                 // Leer variable pública number
await storage.getSignerAddress()          // Obtener dirección del signer
await storage.getEthBalance(address)      // Consultar balance ETH
await storage.getContractAddress()        // Obtener dirección del contrato

// ESCRITURA (requieren gas)
await storage.store(num)                  // Almacenar número (+1)
await storage.setBalance(amount)          // Establecer balance

// PAYABLE (envía ETH)
await storage.pagar(amountInEther)        // Enviar ETH al contrato
```

---

## 🎯 PASO A PASO PARA USAR

### **1. Ejecutar la Prueba Simple**

```bash
cd /var/www/html/typeScript-avil-remix
npm run prueba
```

Esto te mostrará que todo funciona correctamente.

### **2. Modificar el Código**

Edita `src/index.ts` o crea tu propio archivo:

```typescript
import { StorageContract } from './StorageContract';
import { ACCOUNTS } from './config';

async function miPrueba() {
  const storage = new StorageContract(ACCOUNTS[0].privateKey);
  
  // Tu código aquí
  await storage.store(100);
  console.log(await storage.retrieve()); // 101
}

miPrueba();
```

### **3. Ejecutar tu Código**

```bash
ts-node src/tu-archivo.ts
```

---

## 🔧 CONFIGURACIÓN

### **Cambiar Cuenta**

En tu código, cambia el índice de la cuenta:

```typescript
// Usar cuenta 0
const storage = new StorageContract(ACCOUNTS[0].privateKey);

// Usar cuenta 5
const storage = new StorageContract(ACCOUNTS[5].privateKey);
```

Tienes 10 cuentas disponibles (índices 0-9), todas con 10,000 ETH.

### **Cambiar Dirección del Contrato**

Si redespliegas el contrato, actualiza `src/config.ts` línea 56:

```typescript
export const STORAGE_CONTRACT_ADDRESS = 'NUEVA_DIRECCION';
```

---

## 📊 FUNCIONES DEL CONTRATO SOLIDITY

| Función Solidity | Método TypeScript | Descripción |
|------------------|-------------------|-------------|
| `store(uint256)` | `store(num)` | Almacena `num + 1` |
| `retrieve()` | `retrieve()` | Lee el número almacenado |
| `getBalance()` | `getBalance()` | Lee balance del `msg.sender` |
| `setBalance(uint256)` | `setBalance(amount)` | Establece balance del `msg.sender` |
| `pagar()` | `pagar(amount)` | Recibe ETH y actualiza balance |
| `number` (public) | `getNumber()` | Lee la variable pública |

---

## 🎨 EJEMPLOS DE USO

### **Ejemplo 1: Almacenar y Leer**

```typescript
const storage = new StorageContract(ACCOUNTS[0].privateKey);

await storage.store(50);
const numero = await storage.retrieve();
console.log(numero); // 51 (se suma 1)
```

### **Ejemplo 2: Gestionar Balance**

```typescript
const storage = new StorageContract(ACCOUNTS[1].privateKey);

await storage.setBalance(5000n);
const balance = await storage.getBalance();
console.log(balance); // 5000n
```

### **Ejemplo 3: Enviar ETH**

```typescript
const storage = new StorageContract(ACCOUNTS[2].privateKey);

// Resetear balance
await storage.setBalance(0n);

// Enviar 1 ETH
await storage.pagar('1.0');

// Verificar
const balance = await storage.getBalance();
console.log(balance); // 1000000000000000000n (1 ETH en wei)
```

### **Ejemplo 4: Múltiples Cuentas**

```typescript
// Cuenta 1
const storage1 = new StorageContract(ACCOUNTS[0].privateKey);
await storage1.setBalance(1000n);

// Cuenta 2
const storage2 = new StorageContract(ACCOUNTS[1].privateKey);
await storage2.setBalance(2000n);

// Cada cuenta tiene su propio balance independiente
console.log(await storage1.getBalance()); // 1000n
console.log(await storage2.getBalance()); // 2000n
```

---

## ⚠️ SOLUCIÓN DE PROBLEMAS

### **Error: "nonce too low"**

**Causa:** Transacciones previas en Anvil

**Solución:**
```bash
# Detener Anvil
pkill anvil

# Reiniciar Anvil
anvil

# En otra terminal, redesplegar contrato
# Luego actualizar dirección en src/config.ts
```

### **Error: "cannot estimate gas"**

**Causa:** Contrato no está desplegado o dirección incorrecta

**Solución:**
- Verifica que Anvil esté corriendo
- Verifica la dirección en `src/config.ts`

---

## 🎯 COMANDOS RÁPIDOS DE REFERENCIA

```bash
# Prueba simple (RECOMENDADO para empezar)
npm run prueba

# Pruebas completas
npm run pruebas

# Demo
npm run demo

# Tests automatizados
npm test

# Compilar
npm run build

# Desarrollo
npm run dev
```

---

## 📝 NOTAS IMPORTANTES

1. **Todas las cuentas tienen 10,000 ETH** inicialmente
2. **Los balances son independientes** por cuenta (mapping)
3. **El número es compartido** por todas las cuentas (variable global)
4. **Las transacciones cuestan gas** (se deduce del ETH de la cuenta)
5. **BigInt se usa para números grandes** (usa `n` al final: `1000n`)

---

## 🎉 ¡LISTO PARA USAR!

Tu proyecto está completamente funcional. Simplemente ejecuta:

```bash
npm run prueba
```

Y verás todas las funcionalidades en acción. ✨

---

**Para más información:**
- `README.md` - Documentación técnica completa
- `GUIA_DE_USO.md` - Guía detallada
- `DEPLOYMENT_SCRIPT.md` - Cómo desplegar contratos

