export interface BlockchainTransaction {
  id: string;
  transactionHash: string;
  blockNumber: number;
  eventType: 'collection' | 'processing' | 'testing' | 'manufacturing';
  eventId: string;
  previousHash: string;
  merkleRoot: string;
  payload: any;
  validatorSignatures: ValidatorSignature[];
  isValid: boolean;
  timestamp: Date;
}

export interface ValidatorSignature {
  validator: string;
  signature: string;
  timestamp: Date;
}

export interface BlockchainRecord {
  eventType: 'collection' | 'processing' | 'testing' | 'manufacturing';
  eventId: string;
  payload: any;
}

export interface BlockchainVerificationResult {
  isValid: boolean;
  confidence: number; // 0-100%
  validatorCount: number;
  consensusReached: boolean;
  errors: string[];
}

export interface SupplyChainEvent {
  id: string;
  type: 'collection' | 'processing' | 'testing' | 'manufacturing' | 'distribution';
  timestamp: Date;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  actorId: string;
  actorType: 'collector' | 'processor' | 'lab_technician' | 'manufacturer' | 'distributor';
  data: any;
  blockchainHash?: string;
  previousEventHash?: string;
}

export interface TraceabilityChain {
  batchId: string;
  productBatchId?: string;
  events: SupplyChainEvent[];
  isComplete: boolean;
  complianceScore: number;
  verificationStatus: 'verified' | 'pending' | 'failed';
}

export class BlockchainClient {
  private readonly API_BASE = '/api';

  /**
   * Verify the integrity of a blockchain transaction
   */
  async verifyTransaction(transactionHash: string): Promise<BlockchainVerificationResult> {
    try {
      const response = await fetch(`${this.API_BASE}/blockchain/verify/${transactionHash}`);
      if (!response.ok) {
        throw new Error(`Failed to verify transaction: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      return {
        isValid: data.isValid || false,
        confidence: data.confidence || 0,
        validatorCount: data.validatorCount || 0,
        consensusReached: data.consensusReached || false,
        errors: data.errors || []
      };
    } catch (error) {
      console.error('Error verifying blockchain transaction:', error);
      return {
        isValid: false,
        confidence: 0,
        validatorCount: 0,
        consensusReached: false,
        errors: [error instanceof Error ? error.message : 'Unknown verification error']
      };
    }
  }

  /**
   * Get blockchain transaction by hash
   */
  async getTransaction(transactionHash: string): Promise<BlockchainTransaction | null> {
    try {
      const response = await fetch(`${this.API_BASE}/blockchain/transaction/${transactionHash}`);
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`Failed to fetch transaction: ${response.statusText}`);
      }
      
      const data = await response.json();
      return {
        ...data,
        timestamp: new Date(data.timestamp)
      };
    } catch (error) {
      console.error('Error fetching blockchain transaction:', error);
      return null;
    }
  }

  /**
   * Get all transactions for a specific batch
   */
  async getBatchTransactions(batchId: string): Promise<BlockchainTransaction[]> {
    try {
      const response = await fetch(`${this.API_BASE}/blockchain/batch/${batchId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch batch transactions: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.map((tx: any) => ({
        ...tx,
        timestamp: new Date(tx.timestamp)
      }));
    } catch (error) {
      console.error('Error fetching batch transactions:', error);
      return [];
    }
  }

  /**
   * Validate blockchain chain integrity
   */
  async validateChainIntegrity(): Promise<{
    isValid: boolean;
    lastValidBlock: number;
    totalBlocks: number;
    brokenChains: string[];
  }> {
    try {
      const response = await fetch(`${this.API_BASE}/blockchain/validate-chain`);
      if (!response.ok) {
        throw new Error(`Failed to validate chain: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error validating blockchain chain:', error);
      return {
        isValid: false,
        lastValidBlock: 0,
        totalBlocks: 0,
        brokenChains: []
      };
    }
  }
}

export class SupplyChainTracker {
  private blockchainClient: BlockchainClient;

  constructor() {
    this.blockchainClient = new BlockchainClient();
  }

  /**
   * Build complete traceability chain for a product
   */
  async buildTraceabilityChain(qrCode: string): Promise<TraceabilityChain | null> {
    try {
      const response = await fetch(`/api/traceability/${qrCode}`);
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`Failed to fetch traceability data: ${response.statusText}`);
      }

      const data = await response.json();
      const events: SupplyChainEvent[] = [];

      // Collection event
      if (data.collectionEvent) {
        events.push({
          id: data.collectionEvent.id,
          type: 'collection',
          timestamp: new Date(data.collectionEvent.timestamp),
          location: {
            latitude: parseFloat(data.collectionEvent.latitude),
            longitude: parseFloat(data.collectionEvent.longitude),
            address: 'Odisha Botanical Garden, Bhubaneswar'
          },
          actorId: data.collectionEvent.collectorId,
          actorType: 'collector',
          data: {
            species: data.herbSpecies?.scientificName,
            quantity: data.collectionEvent.quantity,
            qualityGrade: data.collectionEvent.qualityGrade,
            isWithinGeofence: data.collectionEvent.isWithinGeofence,
            environmentalConditions: data.collectionEvent.environmentalConditions
          },
          blockchainHash: data.collectionEvent.blockchainHash
        });
      }

      // Processing events
      if (data.processingEvents) {
        data.processingEvents.forEach((event: any) => {
          events.push({
            id: event.id,
            type: 'processing',
            timestamp: new Date(event.timestamp),
            actorId: event.processorId,
            actorType: 'processor',
            data: {
              processType: event.processType,
              inputQuantity: event.inputQuantity,
              outputQuantity: event.outputQuantity,
              processParameters: event.processParameters,
              qualityMetrics: event.qualityMetrics
            },
            blockchainHash: event.blockchainHash
          });
        });
      }

      // Lab test events
      if (data.labTestEvents) {
        data.labTestEvents.forEach((event: any) => {
          events.push({
            id: event.id,
            type: 'testing',
            timestamp: new Date(event.timestamp),
            actorId: event.technicianId,
            actorType: 'lab_technician',
            data: {
              testType: event.testType,
              testResults: event.testResults,
              complianceStatus: event.complianceStatus,
              testCertificate: event.testCertificate
            },
            blockchainHash: event.blockchainHash
          });
        });
      }

      // Manufacturing event
      if (data.manufacturingEvent) {
        events.push({
          id: data.manufacturingEvent.id,
          type: 'manufacturing',
          timestamp: new Date(data.manufacturingEvent.timestamp),
          actorId: data.manufacturingEvent.manufacturerId,
          actorType: 'manufacturer',
          data: {
            productName: data.manufacturingEvent.productName,
            productType: data.manufacturingEvent.productType,
            quantity: data.manufacturingEvent.quantity,
            formulation: data.manufacturingEvent.formulation,
            qrCode: data.manufacturingEvent.qrCode,
            expiryDate: data.manufacturingEvent.expiryDate
          },
          blockchainHash: data.manufacturingEvent.blockchainHash
        });
      }

      // Sort events by timestamp
      events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

      // Calculate compliance score
      const complianceScore = this.calculateComplianceScore(events);

      // Determine verification status
      const verificationStatus = await this.determineVerificationStatus(events);

      return {
        batchId: data.qrData?.batchId || qrCode,
        productBatchId: data.qrData?.productBatchId,
        events,
        isComplete: events.length > 0 && events.some(e => e.type === 'manufacturing'),
        complianceScore,
        verificationStatus
      };

    } catch (error) {
      console.error('Error building traceability chain:', error);
      return null;
    }
  }

  /**
   * Calculate compliance score based on supply chain events
   */
  private calculateComplianceScore(events: SupplyChainEvent[]): number {
    if (events.length === 0) return 0;

    let score = 0;
    let maxScore = 0;

    events.forEach(event => {
      maxScore += 100; // Each event can contribute up to 100 points

      switch (event.type) {
        case 'collection':
          // Check geofence compliance
          if (event.data?.isWithinGeofence) score += 50;
          // Check if location data is present
          if (event.location) score += 25;
          // Check if environmental conditions are recorded
          if (event.data?.environmentalConditions) score += 25;
          break;

        case 'processing':
          // Check if input/output quantities are recorded
          if (event.data?.inputQuantity && event.data?.outputQuantity) score += 40;
          // Check if process parameters are documented
          if (event.data?.processParameters) score += 30;
          // Check if quality metrics are available
          if (event.data?.qualityMetrics) score += 30;
          break;

        case 'testing':
          // Check compliance status
          if (event.data?.complianceStatus === 'passed') score += 60;
          else if (event.data?.complianceStatus === 'conditional') score += 30;
          // Check if test certificate is available
          if (event.data?.testCertificate) score += 40;
          break;

        case 'manufacturing':
          // Check if formulation is documented
          if (event.data?.formulation) score += 40;
          // Check if expiry date is set
          if (event.data?.expiryDate) score += 30;
          // Check if QR code is generated
          if (event.data?.qrCode) score += 30;
          break;

        default:
          score += 50; // Default score for unknown event types
      }

      // Bonus for blockchain verification
      if (event.blockchainHash) score += 20;
      maxScore += 20;
    });

    return Math.round((score / maxScore) * 100);
  }

  /**
   * Determine overall verification status of the supply chain
   */
  private async determineVerificationStatus(
    events: SupplyChainEvent[]
  ): Promise<'verified' | 'pending' | 'failed'> {
    if (events.length === 0) return 'failed';

    let verifiedCount = 0;
    let totalCount = 0;

    for (const event of events) {
      if (event.blockchainHash) {
        totalCount++;
        try {
          const verification = await this.blockchainClient.verifyTransaction(event.blockchainHash);
          if (verification.isValid && verification.consensusReached) {
            verifiedCount++;
          }
        } catch (error) {
          console.warn(`Failed to verify transaction ${event.blockchainHash}:`, error);
        }
      }
    }

    if (totalCount === 0) return 'failed';
    
    const verificationRatio = verifiedCount / totalCount;
    
    if (verificationRatio >= 0.8) return 'verified';
    if (verificationRatio >= 0.5) return 'pending';
    return 'failed';
  }

  /**
   * Get supply chain analytics
   */
  async getSupplyChainAnalytics(timeRange: 'week' | 'month' | 'quarter' | 'year' = 'month') {
    try {
      const response = await fetch(`/api/analytics/supply-chain?timeRange=${timeRange}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch analytics: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching supply chain analytics:', error);
      return {
        totalBatches: 0,
        verifiedBatches: 0,
        averageComplianceScore: 0,
        commonIssues: [],
        trendData: []
      };
    }
  }
}

export class GeoComplianceValidator {
  private readonly BOTANICAL_GARDEN_LAT = 20.2540;
  private readonly BOTANICAL_GARDEN_LNG = 85.8281;
  private readonly GEOFENCE_RADIUS = 0.01; // ~1km in degrees

  /**
   * Validate if coordinates are within the authorized collection area
   */
  validateGeofence(latitude: number, longitude: number): {
    isValid: boolean;
    distance: number;
    message: string;
  } {
    const distance = this.calculateDistance(
      latitude, longitude,
      this.BOTANICAL_GARDEN_LAT, this.BOTANICAL_GARDEN_LNG
    );

    const isValid = distance <= (this.GEOFENCE_RADIUS * 111000); // Convert degrees to meters

    return {
      isValid,
      distance: Math.round(distance),
      message: isValid 
        ? 'Collection location is within authorized boundaries'
        : `Collection location is ${Math.round(distance)}m outside authorized boundaries`
    };
  }

  /**
   * Calculate distance between two coordinates in meters
   */
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lng2 - lng1) * Math.PI) / 180;

    const a = 
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Get geofence boundaries for mapping
   */
  getGeofenceBoundaries(): {
    center: { lat: number; lng: number };
    radius: number;
    bounds: {
      north: number;
      south: number;
      east: number;
      west: number;
    };
  } {
    return {
      center: {
        lat: this.BOTANICAL_GARDEN_LAT,
        lng: this.BOTANICAL_GARDEN_LNG
      },
      radius: this.GEOFENCE_RADIUS * 111000, // Convert to meters
      bounds: {
        north: this.BOTANICAL_GARDEN_LAT + this.GEOFENCE_RADIUS,
        south: this.BOTANICAL_GARDEN_LAT - this.GEOFENCE_RADIUS,
        east: this.BOTANICAL_GARDEN_LNG + this.GEOFENCE_RADIUS,
        west: this.BOTANICAL_GARDEN_LNG - this.GEOFENCE_RADIUS
      }
    };
  }
}

// Export singleton instances
export const blockchainClient = new BlockchainClient();
export const supplyChainTracker = new SupplyChainTracker();
export const geoComplianceValidator = new GeoComplianceValidator();

// Utility functions
export const formatBlockchainHash = (hash: string): string => {
  if (!hash || hash.length < 8) return hash;
  return `${hash.substring(0, 6)}...${hash.substring(hash.length - 6)}`;
};

export const getEventTypeIcon = (eventType: string): string => {
  switch (eventType) {
    case 'collection': return '🌿';
    case 'processing': return '⚙️';
    case 'testing': return '🧪';
    case 'manufacturing': return '🏭';
    case 'distribution': return '🚚';
    default: return '📋';
  }
};

export const getComplianceScoreColor = (score: number): string => {
  if (score >= 90) return 'text-green-600';
  if (score >= 75) return 'text-blue-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
};

export const getVerificationStatusBadge = (status: 'verified' | 'pending' | 'failed'): {
  variant: string;
  className: string;
  label: string;
} => {
  switch (status) {
    case 'verified':
      return {
        variant: 'default',
        className: 'bg-green-100 text-green-800',
        label: '✓ Verified'
      };
    case 'pending':
      return {
        variant: 'secondary',
        className: 'bg-yellow-100 text-yellow-800',
        label: '⏳ Pending'
      };
    case 'failed':
      return {
        variant: 'destructive',
        className: 'bg-red-100 text-red-800',
        label: '✗ Failed'
      };
  }
};
