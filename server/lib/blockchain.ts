import crypto from 'crypto';
import { storage } from '../storage';

export interface BlockchainRecord {
  eventType: 'collection' | 'processing' | 'testing' | 'manufacturing';
  eventId: string;
  payload: any;
}

export interface BlockData {
  blockNumber: number;
  previousHash: string;
  timestamp: Date;
  transactions: BlockchainRecord[];
  merkleRoot: string;
  nonce: number;
}

class BlockchainService {
  private difficulty = 4; // Number of leading zeros required in hash

  public async createBlockchainRecord(record: BlockchainRecord): Promise<string> {
    try {
      // Get the latest block to determine the next block number and previous hash
      const latestTransaction = await storage.getLatestBlockchainTransaction();
      const blockNumber = latestTransaction ? latestTransaction.blockNumber + 1 : 1;
      const previousHash = latestTransaction ? latestTransaction.transactionHash : '0';

      // Create transaction payload
      const payload = {
        ...record.payload,
        timestamp: new Date(),
        eventType: record.eventType,
        eventId: record.eventId,
      };

      // Generate Merkle root (simplified version)
      const merkleRoot = this.generateMerkleRoot([payload]);

      // Create the block data
      const blockData: BlockData = {
        blockNumber,
        previousHash,
        timestamp: new Date(),
        transactions: [record],
        merkleRoot,
        nonce: 0,
      };

      // Mine the block (proof of work)
      const { hash, nonce } = this.mineBlock(blockData);

      // Store the blockchain transaction
      const transaction = await storage.createBlockchainTransaction({
        transactionHash: hash,
        blockNumber,
        eventType: record.eventType,
        eventId: record.eventId,
        previousHash,
        merkleRoot,
        payload,
        validatorSignatures: this.generateValidatorSignatures(hash),
        isValid: true,
      });

      return hash;
    } catch (error) {
      console.error('Error creating blockchain record:', error);
      throw new Error('Failed to create blockchain record');
    }
  }

  private mineBlock(blockData: BlockData): { hash: string; nonce: number } {
    const target = '0'.repeat(this.difficulty);
    let nonce = 0;
    let hash = '';

    // Proof of work: find a nonce that produces a hash with required difficulty
    do {
      nonce++;
      const blockString = JSON.stringify({
        ...blockData,
        nonce,
      });
      hash = crypto.createHash('sha256').update(blockString).digest('hex');
    } while (!hash.startsWith(target) && nonce < 1000000); // Limit iterations for demo

    return { hash, nonce };
  }

  private generateMerkleRoot(transactions: any[]): string {
    if (transactions.length === 0) return '';
    if (transactions.length === 1) {
      return crypto.createHash('sha256').update(JSON.stringify(transactions[0])).digest('hex');
    }

    // Simplified Merkle tree construction
    const hashes = transactions.map(tx => 
      crypto.createHash('sha256').update(JSON.stringify(tx)).digest('hex')
    );

    while (hashes.length > 1) {
      const newHashes = [];
      for (let i = 0; i < hashes.length; i += 2) {
        const left = hashes[i];
        const right = hashes[i + 1] || left; // If odd number, duplicate last hash
        const combined = crypto.createHash('sha256').update(left + right).digest('hex');
        newHashes.push(combined);
      }
      hashes.splice(0, hashes.length, ...newHashes);
    }

    return hashes[0];
  }

  private generateValidatorSignatures(hash: string): any {
    // Simplified validator signature simulation
    // In a real blockchain, this would involve actual validator nodes
    const validators = [
      'validator_1',
      'validator_2', 
      'validator_3'
    ];

    return validators.map(validator => ({
      validator,
      signature: crypto.createHash('sha256').update(validator + hash).digest('hex'),
      timestamp: new Date(),
    }));
  }

  public validateTransaction(transactionHash: string): Promise<boolean> {
    // In a real implementation, this would verify the entire blockchain
    return Promise.resolve(true);
  }
}

const blockchainService = new BlockchainService();

export const createBlockchainRecord = (record: BlockchainRecord) => 
  blockchainService.createBlockchainRecord(record);

export const validateGeofence = (latitude: number, longitude: number): boolean => {
  // Odisha Botanical Garden coordinates and boundaries
  const GARDEN_LAT = 20.2540;
  const GARDEN_LNG = 85.8281;
  const GEOFENCE_RADIUS = 0.01; // Roughly 1km radius in degrees

  const distance = Math.sqrt(
    Math.pow(latitude - GARDEN_LAT, 2) + 
    Math.pow(longitude - GARDEN_LNG, 2)
  );

  return distance <= GEOFENCE_RADIUS;
};

export const generateQrCode = (productBatchId: string): string => {
  // Generate a unique QR code for the product batch
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${productBatchId}-${timestamp}-${randomSuffix}`;
};

export const verifyBlockchainIntegrity = async (): Promise<boolean> => {
  // Simplified blockchain integrity check
  try {
    const latestTransaction = await storage.getLatestBlockchainTransaction();
    if (!latestTransaction) return true; // Empty blockchain is valid

    // In a real implementation, this would verify the entire chain
    return latestTransaction.isValid;
  } catch (error) {
    console.error('Error verifying blockchain integrity:', error);
    return false;
  }
};
