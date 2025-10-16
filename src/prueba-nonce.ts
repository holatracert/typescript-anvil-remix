import { StorageContract } from './StorageContract';
import { ACCOUNTS } from './config';

/**
 * Programa de demostración del manejo automático de nonces
 * Demuestra cómo el sistema evita conflictos de nonce
 */

const SEPARADOR = '='.repeat(70);

async function main() {
  console.log('\n' + SEPARADOR);
  console.log('🔢 DEMOSTRACIÓN DE MANEJO AUTOMÁTICO DE NONCES');
  console.log(SEPARADOR + '\n');

  // Usar cuenta #4
  const account = ACCOUNTS[4];
  console.log(`📝 Usando cuenta: ${account.address}\n`);

  const storage = new StorageContract(account.privateKey);
  console.log(`📍 Contrato: ${storage.getContractAddress()}\n`);

  try {
    // ==================================================================
    console.log(SEPARADOR);
    console.log('📊 PASO 1: VERIFICAR NONCE INICIAL');
    console.log(SEPARADOR);
    // ==================================================================

    const nonceInfo = await storage.getNonceInfo();
    console.log(`\nNonce en caché: ${nonceInfo.cached ?? 'null (sin inicializar)'}`);
    console.log(`Nonce en red (latest): ${nonceInfo.network}`);
    console.log(`Nonce pendiente: ${nonceInfo.pending}\n`);

    console.log('💡 El sistema verificará y usará el nonce correcto automáticamente\n');

    // ==================================================================
    console.log(SEPARADOR);
    console.log('⚡ PASO 2: EJECUTAR MÚLTIPLES TRANSACCIONES EN SERIE');
    console.log(SEPARADOR);
    // ==================================================================

    console.log('\n📌 Transacción 1: store(10)');
    let nonceBefore = await storage.getNonceInfo();
    console.log(`   Nonce antes: ${nonceBefore.pending}`);
    
    await storage.store(10);
    
    let nonceAfter = await storage.getNonceInfo();
    console.log(`   Nonce después: ${nonceAfter.pending}`);
    console.log(`   ✓ Almacenado: ${await storage.retrieve()}\n`);

    console.log('📌 Transacción 2: setBalance(1000)');
    nonceBefore = await storage.getNonceInfo();
    console.log(`   Nonce antes: ${nonceBefore.pending}`);
    
    await storage.setBalance(1000n);
    
    nonceAfter = await storage.getNonceInfo();
    console.log(`   Nonce después: ${nonceAfter.pending}`);
    console.log(`   ✓ Balance: ${await storage.getBalance()}\n`);

    console.log('📌 Transacción 3: store(20)');
    nonceBefore = await storage.getNonceInfo();
    console.log(`   Nonce antes: ${nonceBefore.pending}`);
    
    await storage.store(20);
    
    nonceAfter = await storage.getNonceInfo();
    console.log(`   Nonce después: ${nonceAfter.pending}`);
    console.log(`   ✓ Almacenado: ${await storage.retrieve()}\n`);

    console.log('📌 Transacción 4: setBalance(2000)');
    nonceBefore = await storage.getNonceInfo();
    console.log(`   Nonce antes: ${nonceBefore.pending}`);
    
    await storage.setBalance(2000n);
    
    nonceAfter = await storage.getNonceInfo();
    console.log(`   Nonce después: ${nonceAfter.pending}`);
    console.log(`   ✓ Balance: ${await storage.getBalance()}\n`);

    console.log('📌 Transacción 5: pagar(0.1 ETH)');
    nonceBefore = await storage.getNonceInfo();
    console.log(`   Nonce antes: ${nonceBefore.pending}`);
    
    await storage.pagar('0.1');
    
    nonceAfter = await storage.getNonceInfo();
    console.log(`   Nonce después: ${nonceAfter.pending}`);
    console.log(`   ✓ Balance: ${await storage.getBalance()}\n`);

    // ==================================================================
    console.log(SEPARADOR);
    console.log('🔄 PASO 3: EJECUTAR TRANSACCIONES RÁPIDAS SIN ESPERAS');
    console.log(SEPARADOR);
    // ==================================================================

    console.log('\n💨 Ejecutando 5 transacciones consecutivas sin delays...\n');

    console.log('Transacción A: store(100)');
    await storage.store(100);
    console.log(`✓ Número: ${await storage.retrieve()}`);

    console.log('\nTransacción B: store(200)');
    await storage.store(200);
    console.log(`✓ Número: ${await storage.retrieve()}`);

    console.log('\nTransacción C: setBalance(5000)');
    await storage.setBalance(5000n);
    console.log(`✓ Balance: ${await storage.getBalance()}`);

    console.log('\nTransacción D: store(300)');
    await storage.store(300);
    console.log(`✓ Número: ${await storage.retrieve()}`);

    console.log('\nTransacción E: setBalance(8000)');
    await storage.setBalance(8000n);
    console.log(`✓ Balance: ${await storage.getBalance()}\n`);

    // ==================================================================
    console.log(SEPARADOR);
    console.log('📈 PASO 4: VERIFICACIÓN FINAL');
    console.log(SEPARADOR);
    // ==================================================================

    const finalNonceInfo = await storage.getNonceInfo();
    
    console.log(`\n✅ Estado final de nonces:`);
    console.log(`   Nonce en caché: ${finalNonceInfo.cached}`);
    console.log(`   Nonce en red: ${finalNonceInfo.network}`);
    console.log(`   Nonce pendiente: ${finalNonceInfo.pending}`);
    
    const finalNumber = await storage.retrieve();
    const finalBalance = await storage.getBalance();
    
    console.log(`\n✅ Estado final del contrato:`);
    console.log(`   Número almacenado: ${finalNumber}`);
    console.log(`   Balance en mapping: ${finalBalance}\n`);

    // ==================================================================
    console.log(SEPARADOR);
    console.log('🎉 RESUMEN');
    console.log(SEPARADOR);
    // ==================================================================

    console.log(`\n✅ TODAS LAS TRANSACCIONES COMPLETADAS SIN ERRORES DE NONCE\n`);
    
    console.log('Características del sistema de nonces:');
    console.log('  ✓ Verificación automática del nonce antes de cada transacción');
    console.log('  ✓ Comparación entre nonce en caché y nonce en la blockchain');
    console.log('  ✓ Uso del nonce más alto disponible');
    console.log('  ✓ Incremento automático después de cada transacción');
    console.log('  ✓ Ejecución serial garantizada (sin conflictos)');
    console.log('  ✓ Sin necesidad de delays entre transacciones');
    
    console.log('\n🏆 SISTEMA DE NONCES FUNCIONANDO PERFECTAMENTE\n');
    console.log(SEPARADOR + '\n');

    return 0;

  } catch (error: any) {
    console.error('\n❌ ERROR:', error.message);
    
    const nonceInfo = await storage.getNonceInfo();
    console.error('\n📊 Estado del nonce en el momento del error:');
    console.error(`   Nonce en caché: ${nonceInfo.cached}`);
    console.error(`   Nonce en red: ${nonceInfo.network}`);
    console.error(`   Nonce pendiente: ${nonceInfo.pending}\n`);
    
    return 1;
  }
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error('\n❌ Error fatal:', error);
    process.exit(1);
  });

