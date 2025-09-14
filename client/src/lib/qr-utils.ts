export interface QrCodeData {
  batchId: string;
  productBatchId?: string;
  qrType: 'batch' | 'product';
  generatedAt: Date;
  expiresAt?: Date;
}

export class QrCodeGenerator {
  static generateBatchQr(batchId: string): string {
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${batchId}-QR-${randomSuffix}`;
  }

  static generateProductQr(productBatchId: string): string {
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `PRD-${productBatchId}-${timestamp}-${randomSuffix}`;
  }

  static parseQrCode(qrCode: string): { type: string; id: string } | null {
    try {
      // Parse different QR code formats
      if (qrCode.startsWith('PRD-')) {
        return {
          type: 'product',
          id: qrCode.split('-').slice(1, -2).join('-')
        };
      } else if (qrCode.includes('-QR-')) {
        return {
          type: 'batch',
          id: qrCode.split('-QR-')[0]
        };
      } else if (qrCode.match(/^[A-Z]{3}-\d{4}-\d+$/)) {
        // Simple batch ID format (e.g., ASH-2024-0234)
        return {
          type: 'batch',
          id: qrCode
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error parsing QR code:', error);
      return null;
    }
  }

  static validateQrCode(qrCode: string): boolean {
    if (!qrCode || qrCode.trim().length === 0) return false;
    
    // Basic validation patterns
    const validPatterns = [
      /^[A-Z]{3}-\d{4}-\d+$/, // Batch format: ASH-2024-0234
      /^PRD-.+-\d+-[A-Z0-9]+$/, // Product format: PRD-ASH-2024-0234-timestamp-suffix
      /^[A-Z0-9]+-QR-[A-Z0-9]+$/ // QR format: BATCH-QR-SUFFIX
    ];

    return validPatterns.some(pattern => pattern.test(qrCode));
  }
}

export interface QrScanResult {
  isValid: boolean;
  data?: QrCodeData;
  error?: string;
}

export class QrCodeScanner {
  static async scanFromCamera(): Promise<string | null> {
    // This would integrate with a camera QR scanning library
    // For demo purposes, return null (handled by component)
    return null;
  }

  static validateScanResult(qrCode: string): QrScanResult {
    if (!QrCodeGenerator.validateQrCode(qrCode)) {
      return {
        isValid: false,
        error: 'Invalid QR code format'
      };
    }

    const parsed = QrCodeGenerator.parseQrCode(qrCode);
    if (!parsed) {
      return {
        isValid: false,
        error: 'Unable to parse QR code'
      };
    }

    return {
      isValid: true,
      data: {
        batchId: parsed.type === 'batch' ? parsed.id : '',
        productBatchId: parsed.type === 'product' ? parsed.id : undefined,
        qrType: parsed.type as 'batch' | 'product',
        generatedAt: new Date(),
      }
    };
  }
}

export const generateTraceabilityUrl = (qrCode: string): string => {
  return `/consumer?qr=${encodeURIComponent(qrCode)}`;
};

export const generateQrCodeImage = (qrCode: string): string => {
  // In a real implementation, this would generate an actual QR code image
  // using libraries like qrcode or similar
  return `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="white"/>
      <rect x="20" y="20" width="20" height="20" fill="black"/>
      <rect x="60" y="20" width="20" height="20" fill="black"/>
      <rect x="100" y="20" width="20" height="20" fill="black"/>
      <rect x="140" y="20" width="20" height="20" fill="black"/>
      <rect x="20" y="60" width="20" height="20" fill="black"/>
      <rect x="100" y="60" width="20" height="20" fill="black"/>
      <rect x="160" y="60" width="20" height="20" fill="black"/>
      <rect x="60" y="100" width="20" height="20" fill="black"/>
      <rect x="140" y="100" width="20" height="20" fill="black"/>
      <rect x="20" y="140" width="20" height="20" fill="black"/>
      <rect x="80" y="140" width="20" height="20" fill="black"/>
      <rect x="160" y="140" width="20" height="20" fill="black"/>
      <rect x="40" y="180" width="20" height="20" fill="black"/>
      <rect x="120" y="180" width="20" height="20" fill="black"/>
      <text x="100" y="195" text-anchor="middle" font-family="monospace" font-size="8" fill="black">${qrCode}</text>
    </svg>
  `)}`;
};

export const downloadQrCode = (qrCode: string, filename?: string) => {
  const svg = generateQrCodeImage(qrCode);
  const link = document.createElement('a');
  link.download = filename || `qr-${qrCode}.svg`;
  link.href = svg;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
