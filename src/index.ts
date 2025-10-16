import { ethers } from 'ethers';
import { StorageContract } from './StorageContract';
import { ACCOUNTS } from './config';

/**
 * Función principal de demostración
 */
async function main() {
  console.log('🚀 Iniciando interacción con el contrato Storage...\n');

  // Usar la primera cuenta de Anvil
  const account = ACCOUNTS[0];
  console.log(`📝 Usando cuenta: ${account.address}\n`);

  // Crear instancia del contrato
  const storage = new StorageContract(account.privateKey);

  try {
    // 1. Obtener el número actual
    console.log('1️⃣  Obteniendo número almacenado...');
    const currentNumber = await storage.retrieve();
    console.log(`   Número actual: ${currentNumber}\n`);

    // 2. Almacenar un nuevo número
    console.log('2️⃣  Almacenando nuevo número (10)...');
    await storage.store(10);
    const newNumber = await storage.retrieve();
    console.log(`   Número después de store(10): ${newNumber} (debería ser 11)\n`);

    // 3. Obtener balance del mapping
    console.log('3️⃣  Obteniendo balance del mapping...');
    const balance = await storage.getBalance();
    console.log(`   Balance actual en el mapping: ${balance}\n`);

    // 4. Establecer un balance
    console.log('4️⃣  Estableciendo balance a 1000...');
    await storage.setBalance(1000n);
    const updatedBalance = await storage.getBalance();
    console.log(`   Balance actualizado: ${updatedBalance}\n`);

    // 5. Enviar ETH al contrato
    console.log('5️⃣  Enviando 0.5 ETH al contrato...');
    const signerAddress = await storage.getSignerAddress();
    const ethBalanceBefore = await storage.getEthBalance(signerAddress!);
    console.log(`   Balance ETH antes: ${ethers.formatEther(ethBalanceBefore)} ETH`);

    await storage.pagar('0.5');
    const balanceAfterPagar = await storage.getBalance();
    
    const ethBalanceAfter = await storage.getEthBalance(signerAddress!);
    console.log(`   Balance ETH después: ${ethers.formatEther(ethBalanceAfter)} ETH`);
    console.log(`   Balance en mapping después de pagar: ${balanceAfterPagar}`);
    console.log(`   (Debería ser 1000 + 0.5 ETH en wei = ${1000n + ethers.parseEther('0.5')})\n`);

    console.log('✅ ¡Todas las operaciones completadas exitosamente!');

  } catch (error) {
    console.error('❌ Error durante la ejecución:', error);
    throw error;
  }
}

// Ejecutar solo si es el archivo principal
if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { main };

