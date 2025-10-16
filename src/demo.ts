import { ethers } from 'ethers';
import { StorageContract } from './StorageContract';
import { ACCOUNTS } from './config';

/**
 * Script de demostración simple usando una cuenta limpia
 */
async function demo() {
  console.log('🎯 Demostración del contrato Storage\n');
  console.log('=' .repeat(60));

  // Usar una cuenta que no se haya usado antes (cuenta #8)
  const account = ACCOUNTS[8];
  console.log(`\n📝 Cuenta utilizada: ${account.address}`);
  
  const storage = new StorageContract(account.privateKey);
  
  console.log(`📍 Contrato en: ${storage.getContractAddress()}\n`);

  try {
    // 1. Lectura básica
    console.log('📖 LECTURA DE DATOS');
    console.log('-'.repeat(60));
    
    const currentNumber = await storage.retrieve();
    console.log(`✓ Número almacenado actual: ${currentNumber}`);
    
    const currentBalance = await storage.getBalance();
    console.log(`✓ Balance en mapping: ${currentBalance}\n`);

    // 2. Almacenar número
    console.log('📝 ALMACENANDO NÚMERO');
    console.log('-'.repeat(60));
    console.log('Ejecutando: store(99)...');
    await storage.store(99);
    
    const newNumber = await storage.retrieve();
    console.log(`✓ Número después de store(99): ${newNumber}`);
    console.log(`  (Se suma 1 en el contrato, por eso es 100)\n`);

    // 3. Establecer balance
    console.log('💰 ESTABLECIENDO BALANCE');
    console.log('-'.repeat(60));
    console.log('Ejecutando: setBalance(5000)...');
    await storage.setBalance(5000n);
    
    const updatedBalance = await storage.getBalance();
    console.log(`✓ Balance actualizado: ${updatedBalance}\n`);

    // 4. Enviar ETH
    console.log('💸 ENVIANDO ETH AL CONTRATO');
    console.log('-'.repeat(60));
    
    const ethBefore = await storage.getEthBalance(account.address);
    console.log(`ETH en la cuenta antes: ${ethers.formatEther(ethBefore)} ETH`);
    
    console.log('Ejecutando: pagar(1.5 ETH)...');
    await storage.pagar('1.5');
    
    const balanceAfterPagar = await storage.getBalance();
    const ethAfter = await storage.getEthBalance(account.address);
    
    console.log(`ETH en la cuenta después: ${ethers.formatEther(ethAfter)} ETH`);
    console.log(`✓ Balance en mapping después de pagar: ${balanceAfterPagar}`);
    console.log(`  Esperado: ${5000n + ethers.parseEther('1.5')}`);
    console.log(`  (5000 + 1.5 ETH en wei)\n`);

    // 5. Verificación final
    console.log('✅ VERIFICACIÓN FINAL');
    console.log('='.repeat(60));
    console.log(`Número final: ${await storage.retrieve()}`);
    console.log(`Balance final en mapping: ${await storage.getBalance()}`);
    console.log('\n🎉 ¡Demostración completada exitosamente!');

  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    console.error('\n💡 Sugerencia: Asegúrate de que Anvil esté ejecutándose y el contrato esté desplegado');
  }
}

demo()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

