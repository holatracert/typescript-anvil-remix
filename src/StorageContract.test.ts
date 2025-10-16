import { ethers } from 'ethers';
import { StorageContract } from './StorageContract';
import { ACCOUNTS } from './config';

// Helper para esperar un poco entre transacciones
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('StorageContract Tests', () => {
  let storage: StorageContract;
  let account: typeof ACCOUNTS[0];

  beforeAll(() => {
    account = ACCOUNTS[0];
    storage = new StorageContract(account.privateKey);
  });

  // Pequeña espera entre tests para evitar problemas de nonce
  afterEach(async () => {
    await wait(100);
  });

  describe('Lectura de datos', () => {
    test('Debe poder leer el número almacenado', async () => {
      const number = await storage.retrieve();
      expect(typeof number).toBe('bigint');
    });

    test('Debe poder leer el balance del mapping', async () => {
      const balance = await storage.getBalance();
      expect(typeof balance).toBe('bigint');
    });

    test('Debe retornar la dirección correcta del contrato', () => {
      const address = storage.getContractAddress();
      expect(address).toMatch(/^0x[a-fA-F0-9]{40}$/);
    });

    test('Debe retornar la dirección del signer', async () => {
      const signerAddress = await storage.getSignerAddress();
      expect(signerAddress).toBe(account.address);
    });
  });

  describe('Escritura de datos - store', () => {
    test('Debe almacenar un número correctamente (se suma 1)', async () => {
      const numberToStore = 42;
      await storage.store(numberToStore);
      
      const storedNumber = await storage.retrieve();
      expect(storedNumber).toBe(BigInt(numberToStore + 1));
    });

    test('Debe almacenar cero correctamente', async () => {
      await storage.store(0);
      const storedNumber = await storage.retrieve();
      expect(storedNumber).toBe(1n); // 0 + 1 = 1
    });

    test('Debe almacenar números grandes correctamente', async () => {
      const bigNumber = 999999;
      await storage.store(bigNumber);
      const storedNumber = await storage.retrieve();
      expect(storedNumber).toBe(BigInt(bigNumber + 1));
    });
  });

  describe('Escritura de datos - setBalance', () => {
    test('Debe establecer el balance correctamente', async () => {
      const newBalance = 5000n;
      await storage.setBalance(newBalance);
      
      const balance = await storage.getBalance();
      expect(balance).toBe(newBalance);
    });

    test('Debe poder establecer balance a cero', async () => {
      await storage.setBalance(0n);
      const balance = await storage.getBalance();
      expect(balance).toBe(0n);
    });

    test('Debe mantener balances separados por cuenta', async () => {
      // Establecer balance con cuenta 1
      const storage1 = new StorageContract(ACCOUNTS[0].privateKey);
      await storage1.setBalance(100n);
      
      // Establecer balance diferente con cuenta 2
      const storage2 = new StorageContract(ACCOUNTS[1].privateKey);
      await storage2.setBalance(200n);
      
      // Verificar que cada cuenta mantiene su balance
      const balance1 = await storage1.getBalance();
      const balance2 = await storage2.getBalance();
      
      expect(balance1).toBe(100n);
      expect(balance2).toBe(200n);
    });
  });

  describe('Función payable - pagar', () => {
    test('Debe recibir ETH y actualizar el balance', async () => {
      // Resetear balance primero
      await storage.setBalance(0n);
      
      const amountToSend = '0.1';
      await storage.pagar(amountToSend);
      
      const balance = await storage.getBalance();
      const expectedBalance = ethers.parseEther(amountToSend);
      
      expect(balance).toBe(expectedBalance);
    });

    test('Debe acumular pagos múltiples', async () => {
      await storage.setBalance(0n);
      
      await storage.pagar('0.1');
      await storage.pagar('0.2');
      await storage.pagar('0.3');
      
      const balance = await storage.getBalance();
      const expectedBalance = ethers.parseEther('0.6');
      
      expect(balance).toBe(expectedBalance);
    });

    test('Debe disminuir el balance de ETH del usuario', async () => {
      const signerAddress = await storage.getSignerAddress();
      const balanceBefore = await storage.getEthBalance(signerAddress!);
      
      await storage.pagar('0.01');
      
      const balanceAfter = await storage.getEthBalance(signerAddress!);
      
      // El balance debe haber disminuido (no verificamos el monto exacto por el gas)
      expect(balanceAfter).toBeLessThan(balanceBefore);
    });
  });

  describe('Manejo de errores', () => {
    test('Debe lanzar error si se intenta escribir sin signer', async () => {
      const storageReadOnly = new StorageContract();
      
      await expect(storageReadOnly.store(10)).rejects.toThrow(
        'Se requiere un signer para esta operación'
      );
    });

    test('Debe lanzar error si se intenta setBalance sin signer', async () => {
      const storageReadOnly = new StorageContract();
      
      await expect(storageReadOnly.setBalance(100n)).rejects.toThrow(
        'Se requiere un signer para esta operación'
      );
    });

    test('Debe lanzar error si se intenta pagar sin signer', async () => {
      const storageReadOnly = new StorageContract();
      
      await expect(storageReadOnly.pagar('0.1')).rejects.toThrow(
        'Se requiere un signer para esta operación'
      );
    });
  });

  describe('Integración completa', () => {
    test('Debe ejecutar un flujo completo de operaciones', async () => {
      // 1. Store
      await storage.store(100);
      const number = await storage.retrieve();
      expect(number).toBe(101n);
      
      // 2. SetBalance
      await storage.setBalance(500n);
      let balance = await storage.getBalance();
      expect(balance).toBe(500n);
      
      // 3. Pagar
      await storage.pagar('0.05');
      balance = await storage.getBalance();
      expect(balance).toBe(500n + ethers.parseEther('0.05'));
    });
  });
});

