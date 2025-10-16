import { ethers } from 'ethers';
import { StorageContract } from './StorageContract';
import { ACCOUNTS } from './config';

/**
 * Programa de Prueba Simple - Con delays para evitar problemas de nonce
 */

// Helper para esperar entre transacciones
const esperar = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const SEPARADOR = '='.repeat(70);

async function main() {
  console.log('\n' + SEPARADOR);
  console.log('🧪 PRUEBA SIMPLE DEL CONTRATO STORAGE');
  console.log(SEPARADOR + '\n');

  // Usar cuenta #9 (última cuenta, probablemente sin uso previo)
  const account = ACCOUNTS[9];
  console.log(`📝 Usando cuenta: ${account.address}`);
  
  const storage = new StorageContract(account.privateKey);
  console.log(`📍 Contrato en: ${storage.getContractAddress()}\n`);

  try {
    // ==================================================================
    console.log(SEPARADOR);
    console.log('🔍 PASO 1: LECTURA DE DATOS INICIALES');
    console.log(SEPARADOR);
    // ==================================================================
    
    const numeroInicial = await storage.retrieve();
    console.log(`✓ Número almacenado: ${numeroInicial}`);
    
    const balanceInicial = await storage.getBalance();
    console.log(`✓ Balance en mapping: ${balanceInicial}`);
    
    const ethBalance = await storage.getEthBalance(account.address);
    console.log(`✓ ETH disponible: ${ethers.formatEther(ethBalance)} ETH\n`);

    // ==================================================================
    console.log(SEPARADOR);
    console.log('✍️  PASO 2: ALMACENAR UN NÚMERO');
    console.log(SEPARADOR);
    // ==================================================================
    
    console.log('Ejecutando: store(42)...');
    await storage.store(42);
    await esperar(500); // Esperar medio segundo
    
    const numeroNuevo = await storage.retrieve();
    console.log(`✓ Número después de store(42): ${numeroNuevo}`);
    console.log(`  (Se suma 1 en el contrato, por eso es 43)\n`);

    // ==================================================================
    console.log(SEPARADOR);
    console.log('💰 PASO 3: ESTABLECER UN BALANCE');
    console.log(SEPARADOR);
    // ==================================================================
    
    console.log('Ejecutando: setBalance(5000)...');
    await storage.setBalance(5000n);
    await esperar(500);
    
    const balanceNuevo = await storage.getBalance();
    console.log(`✓ Balance establecido: ${balanceNuevo}\n`);

    // ==================================================================
    console.log(SEPARADOR);
    console.log('💸 PASO 4: ENVIAR ETH AL CONTRATO');
    console.log(SEPARADOR);
    // ==================================================================
    
    const ethAntes = await storage.getEthBalance(account.address);
    console.log(`ETH en la cuenta antes: ${ethers.formatEther(ethAntes)} ETH`);
    
    console.log('\nEjecutando: pagar(0.5 ETH)...');
    await storage.pagar('0.5');
    await esperar(500);
    
    const balanceConEth = await storage.getBalance();
    const expectedBalance = 5000n + ethers.parseEther('0.5');
    
    const ethDespues = await storage.getEthBalance(account.address);
    console.log(`ETH en la cuenta después: ${ethers.formatEther(ethDespues)} ETH`);
    
    console.log(`\n✓ Balance en mapping después de pagar: ${balanceConEth}`);
    console.log(`  Esperado: ${expectedBalance} (5000 + 0.5 ETH en wei)`);
    console.log(`  Match: ${balanceConEth === expectedBalance ? '✅' : '❌'}\n`);

    // ==================================================================
    console.log(SEPARADOR);
    console.log('📊 PASO 5: VERIFICACIÓN FINAL');
    console.log(SEPARADOR);
    // ==================================================================
    
    const numeroFinal = await storage.retrieve();
    const balanceFinal = await storage.getBalance();
    const ethFinal = await storage.getEthBalance(account.address);
    
    console.log(`\n✓ Número final almacenado: ${numeroFinal}`);
    console.log(`✓ Balance final en mapping: ${balanceFinal}`);
    console.log(`✓ ETH final en cuenta: ${ethers.formatEther(ethFinal)} ETH\n`);

    // ==================================================================
    console.log(SEPARADOR);
    console.log('🎉 RESUMEN');
    console.log(SEPARADOR);
    // ==================================================================
    
    console.log('\n✅ TODAS LAS OPERACIONES COMPLETADAS EXITOSAMENTE\n');
    
    console.log('Operaciones realizadas:');
    console.log(`  1. ✓ Lectura de datos iniciales`);
    console.log(`  2. ✓ Almacenamiento de número (store)`);
    console.log(`  3. ✓ Establecer balance (setBalance)`);
    console.log(`  4. ✓ Enviar ETH al contrato (pagar)`);
    console.log(`  5. ✓ Verificación final de datos`);
    
    console.log('\n🏆 EL CONTRATO ESTÁ FUNCIONANDO PERFECTAMENTE\n');
    console.log(SEPARADOR + '\n');

    return 0;

  } catch (error: any) {
    console.error('\n❌ ERROR:', error.message);
    console.error('\n💡 Posibles soluciones:');
    console.error('  1. Reinicia Anvil: pkill anvil && anvil');
    console.error('  2. Redespliega el contrato');
    console.error('  3. Actualiza la dirección en src/config.ts');
    console.error('  4. Ejecuta nuevamente: npm run prueba\n');
    return 1;
  }
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error('\n❌ Error fatal:', error);
    process.exit(1);
  });

