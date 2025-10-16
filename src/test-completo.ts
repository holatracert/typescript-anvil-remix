import { ethers } from 'ethers';
import { StorageContract } from './StorageContract';
import { ACCOUNTS } from './config';

/**
 * Programa de Pruebas Completo del Contrato Storage
 * Este script ejecuta todas las pruebas posibles del contrato
 */

const SEPARADOR = '='.repeat(70);
const LINEA = '-'.repeat(70);

async function main() {
  console.log('\n' + SEPARADOR);
  console.log('🧪 PROGRAMA DE PRUEBAS COMPLETO - CONTRATO STORAGE');
  console.log(SEPARADOR + '\n');

  // Usar cuenta limpia (cuenta #5)
  const account = ACCOUNTS[5];
  console.log(`📝 Cuenta de prueba: ${account.address}\n`);

  const storage = new StorageContract(account.privateKey);
  console.log(`📍 Contrato desplegado en: ${storage.getContractAddress()}\n`);

  let testsPasados = 0;
  let testsFallados = 0;

  // Helper para tests
  const test = async (nombre: string, fn: () => Promise<void>) => {
    try {
      process.stdout.write(`⏳ ${nombre}... `);
      await fn();
      console.log('✅ PASÓ');
      testsPasados++;
    } catch (error: any) {
      console.log('❌ FALLÓ');
      console.log(`   Error: ${error.message}\n`);
      testsFallados++;
    }
  };

  // ==================================================================
  console.log(SEPARADOR);
  console.log('🔍 PRUEBAS DE LECTURA');
  console.log(SEPARADOR);
  // ==================================================================

  await test('1. Leer número almacenado inicial', async () => {
    const num = await storage.retrieve();
    console.log(`\n   Valor inicial: ${num}`);
    if (typeof num !== 'bigint') throw new Error('No es bigint');
  });

  await test('2. Leer balance inicial del mapping', async () => {
    const balance = await storage.getBalance();
    console.log(`\n   Balance inicial: ${balance}`);
    if (typeof balance !== 'bigint') throw new Error('No es bigint');
  });

  await test('3. Obtener dirección del signer', async () => {
    const addr = await storage.getSignerAddress();
    console.log(`\n   Signer: ${addr}`);
    if (addr !== account.address) throw new Error('Dirección incorrecta');
  });

  await test('4. Obtener balance de ETH de la cuenta', async () => {
    const ethBalance = await storage.getEthBalance(account.address);
    console.log(`\n   ETH disponible: ${ethers.formatEther(ethBalance)} ETH`);
    if (typeof ethBalance !== 'bigint') throw new Error('No es bigint');
  });

  // ==================================================================
  console.log('\n' + SEPARADOR);
  console.log('✍️  PRUEBAS DE ESCRITURA - STORE');
  console.log(SEPARADOR);
  // ==================================================================

  await test('5. Almacenar número 0 (debería guardarse como 1)', async () => {
    await storage.store(0);
    const resultado = await storage.retrieve();
    console.log(`\n   store(0) → ${resultado}`);
    if (resultado !== 1n) throw new Error(`Esperado 1, obtenido ${resultado}`);
  });

  await test('6. Almacenar número 99 (debería guardarse como 100)', async () => {
    await storage.store(99);
    const resultado = await storage.retrieve();
    console.log(`\n   store(99) → ${resultado}`);
    if (resultado !== 100n) throw new Error(`Esperado 100, obtenido ${resultado}`);
  });

  await test('7. Almacenar número grande 999999', async () => {
    await storage.store(999999);
    const resultado = await storage.retrieve();
    console.log(`\n   store(999999) → ${resultado}`);
    if (resultado !== 1000000n) throw new Error(`Esperado 1000000, obtenido ${resultado}`);
  });

  // ==================================================================
  console.log('\n' + SEPARADOR);
  console.log('💰 PRUEBAS DE BALANCE - SET/GET');
  console.log(SEPARADOR);
  // ==================================================================

  await test('8. Establecer balance a 1000', async () => {
    await storage.setBalance(1000n);
    const balance = await storage.getBalance();
    console.log(`\n   setBalance(1000) → ${balance}`);
    if (balance !== 1000n) throw new Error(`Esperado 1000, obtenido ${balance}`);
  });

  await test('9. Establecer balance a 0', async () => {
    await storage.setBalance(0n);
    const balance = await storage.getBalance();
    console.log(`\n   setBalance(0) → ${balance}`);
    if (balance !== 0n) throw new Error(`Esperado 0, obtenido ${balance}`);
  });

  await test('10. Establecer balance grande (1 millón)', async () => {
    await storage.setBalance(1000000n);
    const balance = await storage.getBalance();
    console.log(`\n   setBalance(1000000) → ${balance}`);
    if (balance !== 1000000n) throw new Error(`Esperado 1000000, obtenido ${balance}`);
  });

  // ==================================================================
  console.log('\n' + SEPARADOR);
  console.log('💸 PRUEBAS DE FUNCIÓN PAYABLE - PAGAR');
  console.log(SEPARADOR);
  // ==================================================================

  await test('11. Resetear balance a 0 para pruebas payable', async () => {
    await storage.setBalance(0n);
    const balance = await storage.getBalance();
    if (balance !== 0n) throw new Error('No se pudo resetear');
  });

  await test('12. Enviar 0.1 ETH al contrato', async () => {
    const ethBefore = await storage.getEthBalance(account.address);
    await storage.pagar('0.1');
    const balance = await storage.getBalance();
    const expected = ethers.parseEther('0.1');
    console.log(`\n   pagar(0.1 ETH) → balance mapping: ${balance}`);
    console.log(`   Esperado: ${expected}`);
    if (balance !== expected) throw new Error(`Balance incorrecto`);
    
    const ethAfter = await storage.getEthBalance(account.address);
    console.log(`\n   ETH antes: ${ethers.formatEther(ethBefore)}`);
    console.log(`   ETH después: ${ethers.formatEther(ethAfter)}`);
  });

  await test('13. Enviar 0.25 ETH más (acumulativo)', async () => {
    await storage.pagar('0.25');
    const balance = await storage.getBalance();
    const expected = ethers.parseEther('0.35'); // 0.1 + 0.25
    console.log(`\n   Balance acumulado: ${balance}`);
    console.log(`   Esperado: ${expected}`);
    if (balance !== expected) throw new Error(`Balance incorrecto`);
  });

  await test('14. Enviar 1.5 ETH más', async () => {
    await storage.pagar('1.5');
    const balance = await storage.getBalance();
    const expected = ethers.parseEther('1.85'); // 0.35 + 1.5
    console.log(`\n   Balance acumulado: ${balance}`);
    console.log(`   Esperado: ${expected}`);
    if (balance !== expected) throw new Error(`Balance incorrecto`);
  });

  // ==================================================================
  console.log('\n' + SEPARADOR);
  console.log('🔀 PRUEBAS DE MÚLTIPLES CUENTAS');
  console.log(SEPARADOR);
  // ==================================================================

  await test('15. Verificar que cada cuenta tiene su propio balance', async () => {
    // Cuenta 5 (actual)
    const balance5 = await storage.getBalance();
    console.log(`\n   Balance cuenta 5: ${balance5}`);
    
    // Cuenta 6
    const storage6 = new StorageContract(ACCOUNTS[6].privateKey);
    await storage6.setBalance(5000n);
    const balance6 = await storage6.getBalance();
    console.log(`   Balance cuenta 6: ${balance6}`);
    
    // Cuenta 7
    const storage7 = new StorageContract(ACCOUNTS[7].privateKey);
    await storage7.setBalance(7000n);
    const balance7 = await storage7.getBalance();
    console.log(`   Balance cuenta 7: ${balance7}`);
    
    // Verificar que los balances son diferentes
    if (balance5 === balance6 || balance6 === balance7) {
      throw new Error('Los balances no son independientes');
    }
    
    console.log(`\n   ✓ Cada cuenta mantiene su propio balance`);
  });

  // ==================================================================
  console.log('\n' + SEPARADOR);
  console.log('🔄 PRUEBA DE INTEGRACIÓN COMPLETA');
  console.log(SEPARADOR);
  // ==================================================================

  await test('16. Flujo completo: store → setBalance → pagar', async () => {
    const storage8 = new StorageContract(ACCOUNTS[8].privateKey);
    
    // 1. Store
    await storage8.store(777);
    const num = await storage8.retrieve();
    console.log(`\n   1. store(777) → ${num}`);
    if (num !== 778n) throw new Error('Store falló');
    
    // 2. SetBalance
    await storage8.setBalance(2000n);
    const balance1 = await storage8.getBalance();
    console.log(`   2. setBalance(2000) → ${balance1}`);
    if (balance1 !== 2000n) throw new Error('SetBalance falló');
    
    // 3. Pagar
    await storage8.pagar('0.5');
    const balance2 = await storage8.getBalance();
    const expected = 2000n + ethers.parseEther('0.5');
    console.log(`   3. pagar(0.5 ETH) → ${balance2}`);
    console.log(`      Esperado: ${expected}`);
    if (balance2 !== expected) throw new Error('Pagar falló');
    
    console.log(`\n   ✓ Flujo completo exitoso`);
  });

  // ==================================================================
  console.log('\n' + SEPARADOR);
  console.log('📊 RESUMEN DE PRUEBAS');
  console.log(SEPARADOR);
  // ==================================================================

  const totalTests = testsPasados + testsFallados;
  const porcentaje = ((testsPasados / totalTests) * 100).toFixed(1);

  console.log(`\n✅ Tests pasados: ${testsPasados}/${totalTests}`);
  console.log(`❌ Tests fallados: ${testsFallados}/${totalTests}`);
  console.log(`📈 Éxito: ${porcentaje}%\n`);

  if (testsFallados === 0) {
    console.log('🎉 ¡TODAS LAS PRUEBAS PASARON EXITOSAMENTE!');
    console.log('✓ El contrato está funcionando perfectamente');
    console.log('✓ Todas las funciones operan correctamente');
    console.log('✓ El manejo de balances es correcto');
    console.log('✓ Las funciones payable funcionan bien\n');
  } else {
    console.log('⚠️  Algunas pruebas fallaron. Revisa los errores arriba.\n');
  }

  console.log(SEPARADOR);
  console.log('🏁 PRUEBAS COMPLETADAS');
  console.log(SEPARADOR + '\n');

  return testsFallados === 0 ? 0 : 1;
}

// Ejecutar
main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error('\n❌ Error fatal:', error);
    process.exit(1);
  });

