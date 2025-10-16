import { ethers, Contract, Wallet, Provider } from 'ethers';
import { STORAGE_ABI } from './abi';
import { ANVIL_RPC_URL, STORAGE_CONTRACT_ADDRESS } from './config';

/**
 * Clase para interactuar con el contrato Storage
 * Con manejo manual de nonces para evitar errores
 */
export class StorageContract {
  private provider: Provider;
  private contract: Contract;
  private signer?: Wallet;
  private currentNonce?: number; // Cache del nonce actual

  constructor(privateKey?: string) {
    // Conectar al provider de Anvil
    this.provider = new ethers.JsonRpcProvider(ANVIL_RPC_URL);

    // Si se proporciona una clave privada, crear un signer
    if (privateKey) {
      this.signer = new Wallet(privateKey, this.provider);
      this.contract = new Contract(STORAGE_CONTRACT_ADDRESS, STORAGE_ABI, this.signer);
    } else {
      this.contract = new Contract(STORAGE_CONTRACT_ADDRESS, STORAGE_ABI, this.provider);
    }
  }

  /**
   * Obtiene el siguiente nonce disponible
   * Verifica el nonce actual en la blockchain y usa el mayor entre el cache y la blockchain
   */
  private async getNextNonce(): Promise<number> {
    if (!this.signer) {
      throw new Error('Se requiere un signer para obtener el nonce');
    }

    const address = await this.signer.getAddress();
    const networkNonce = await this.provider.getTransactionCount(address, 'pending');
    
    // Si tenemos un nonce cacheado, usar el mayor
    if (this.currentNonce !== undefined) {
      this.currentNonce = Math.max(this.currentNonce, networkNonce);
    } else {
      this.currentNonce = networkNonce;
    }
    
    return this.currentNonce;
  }

  /**
   * Incrementa el nonce después de enviar una transacción
   */
  private incrementNonce(): void {
    if (this.currentNonce !== undefined) {
      this.currentNonce++;
    }
  }

  /**
   * Reinicia el cache de nonce (útil si hay problemas)
   */
  async resetNonce(): Promise<void> {
    this.currentNonce = undefined;
  }

  /**
   * Obtiene el nonce actual de la cuenta en la blockchain
   * Útil para debugging
   */
  async getCurrentNonce(): Promise<number> {
    if (!this.signer) {
      throw new Error('Se requiere un signer para obtener el nonce');
    }
    const address = await this.signer.getAddress();
    return await this.provider.getTransactionCount(address, 'pending');
  }

  /**
   * Obtiene información detallada del nonce
   * Útil para debugging
   */
  async getNonceInfo(): Promise<{
    cached: number | undefined;
    network: number;
    pending: number;
  }> {
    if (!this.signer) {
      throw new Error('Se requiere un signer para obtener el nonce');
    }
    const address = await this.signer.getAddress();
    return {
      cached: this.currentNonce,
      network: await this.provider.getTransactionCount(address, 'latest'),
      pending: await this.provider.getTransactionCount(address, 'pending')
    };
  }

  /**
   * Obtiene el número almacenado públicamente
   */
  async getNumber(): Promise<bigint> {
    const number = await this.contract.number();
    return number;
  }

  /**
   * Almacena un número (se suma 1 en el contrato)
   * Usa nonce manual para evitar conflictos
   */
  async store(num: number): Promise<ethers.ContractTransactionResponse> {
    if (!this.signer) {
      throw new Error('Se requiere un signer para esta operación');
    }
    
    const nonce = await this.getNextNonce();
    const tx = await this.contract.store(num, { nonce });
    this.incrementNonce();
    await tx.wait();
    return tx;
  }

  /**
   * Recupera el número almacenado
   */
  async retrieve(): Promise<bigint> {
    const number = await this.contract.retrieve();
    return number;
  }

  /**
   * Obtiene el balance del msg.sender
   */
  async getBalance(): Promise<bigint> {
    const balance = await this.contract.getBalance();
    return balance;
  }

  /**
   * Establece el balance del msg.sender
   * Usa nonce manual para evitar conflictos
   */
  async setBalance(amount: bigint): Promise<ethers.ContractTransactionResponse> {
    if (!this.signer) {
      throw new Error('Se requiere un signer para esta operación');
    }
    
    const nonce = await this.getNextNonce();
    const tx = await this.contract.setBalance(amount, { nonce });
    this.incrementNonce();
    await tx.wait();
    return tx;
  }

  /**
   * Envía ETH al contrato y actualiza el balance
   * Usa nonce manual para evitar conflictos
   */
  async pagar(amountInEther: string): Promise<ethers.ContractTransactionResponse> {
    if (!this.signer) {
      throw new Error('Se requiere un signer para esta operación');
    }
    
    const value = ethers.parseEther(amountInEther);
    const nonce = await this.getNextNonce();
    const tx = await this.contract.pagar({ value, nonce });
    this.incrementNonce();
    await tx.wait();
    return tx;
  }

  /**
   * Obtiene la dirección del contrato
   */
  getContractAddress(): string {
    return STORAGE_CONTRACT_ADDRESS;
  }

  /**
   * Obtiene la dirección del signer actual
   */
  async getSignerAddress(): Promise<string | null> {
    if (!this.signer) {
      return null;
    }
    return await this.signer.getAddress();
  }

  /**
   * Obtiene el balance de ETH de una dirección
   */
  async getEthBalance(address: string): Promise<bigint> {
    return await this.provider.getBalance(address);
  }
}

