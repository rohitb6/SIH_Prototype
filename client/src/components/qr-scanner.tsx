import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, Camera, AlertCircle } from "lucide-react";

interface QrScannerProps {
  onScan: (qrCode: string) => void;
  onClose: () => void;
}

export default function QrScanner({ onScan, onClose }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string>("");
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setError("");
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "environment" // Use back camera on mobile
        }
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
        setIsScanning(true);
        // Start QR detection
        setTimeout(() => detectQR(), 500);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Unable to access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsScanning(false);
  };

  const detectQR = () => {
    if (!isScanning || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      // Simple QR detection simulation
      // In a real implementation, you would use a QR code detection library
      // such as jsQR or @zxing/library
      
      // For demo purposes, simulate QR detection
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      
      // This is a mock implementation - replace with actual QR detection
      const mockQrCodes = [
        "ASH-2024-0234",
        "BRA-2024-0189", 
        "TUR-2024-0156",
        "COL-2024-0157"
      ];
      
      // Simulate random QR detection after a few scans
      if (Math.random() < 0.1) { // 10% chance per scan
        const randomQr = mockQrCodes[Math.floor(Math.random() * mockQrCodes.length)];
        onScan(randomQr);
        return;
      }

    } catch (err) {
      console.error("Error detecting QR code:", err);
    }

    // Continue scanning
    if (isScanning) {
      setTimeout(() => detectQR(), 200);
    }
  };

  const handleManualClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <Card className="w-full max-w-md mx-auto" data-testid="qr-scanner">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">QR Code Scanner</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleManualClose}
            data-testid="button-close-scanner"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {error ? (
          <div className="text-center py-8" data-testid="scanner-error">
            <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-4" />
            <p className="text-sm text-destructive mb-4">{error}</p>
            <Button onClick={startCamera} data-testid="button-retry-camera">
              <Camera className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: "4/3" }}>
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
                data-testid="scanner-video"
              />
              
              {/* QR Detection Overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 border-2 border-primary border-dashed rounded-lg flex items-center justify-center">
                  <div className="text-center text-primary-foreground">
                    <Camera className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-xs">Position QR code here</p>
                  </div>
                </div>
              </div>
              
              {/* Scanning indicator */}
              {isScanning && (
                <div className="absolute top-4 left-4">
                  <div className="bg-green-500 w-3 h-3 rounded-full animate-pulse"></div>
                </div>
              )}
            </div>

            <canvas
              ref={canvasRef}
              className="hidden"
              data-testid="scanner-canvas"
            />

            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                {isScanning ? "Scanning for QR codes..." : "Initializing camera..."}
              </p>
              <p className="text-xs text-muted-foreground">
                Make sure the QR code is well-lit and clearly visible
              </p>
            </div>

            {/* Demo buttons for testing */}
            <div className="space-y-2 pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground text-center">Demo QR Codes:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => onScan("ASH-2024-0234")}
                  data-testid="button-demo-ash"
                >
                  ASH-2024
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => onScan("BRA-2024-0189")}
                  data-testid="button-demo-bra"
                >
                  BRA-2024
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => onScan("TUR-2024-0156")}
                  data-testid="button-demo-tur"
                >
                  TUR-2024
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
