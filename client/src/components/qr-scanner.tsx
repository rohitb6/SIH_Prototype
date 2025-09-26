import { useEffect } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { X, Camera, AlertCircle } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";

interface QrScannerProps {
  onScan: (qrCode: string) => void;
  onClose: () => void;
}

export default function QrScanner({ onScan, onClose }: QrScannerProps) {
  useEffect(() => {
    const scanner = new Html5Qrcode("qr-reader");

    scanner
      .start(
        { facingMode: "environment" }, // back camera
        { fps: 10, qrbox: 250 },
        (decodedText) => {
          console.log("QR Code detected:", decodedText);
          onScan(decodedText);
        },
        (errorMessage) => {
          // optional: handle scanning errors
          console.log("QR Scan error:" + errorMessage);
        }
      )
      .catch((err) => {
        console.error("Unable to start scanner:", err);
      });

    return () => {
      scanner.stop().catch((err) => console.error("Stop failed:", err));
    };
  }, [onScan]);

  const demoQRCodes = [
    "ASH-2024-0234",
    "BRA-2024-0189",
    "TUR-2024-0156",
    "COL-2024-0157",
  ];

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">QR Code Scanner</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* QR Scanner */}
        <div
          id="qr-reader"
          style={{ width: "100%", maxWidth: "400px", margin: "0 auto" }}
        />

        {/* Instructions */}
        <p className="text-sm text-muted-foreground mt-2 text-center">
          Make sure the QR code is well-lit and clearly visible.
        </p>

        {/* Demo buttons */}
        <div className="space-y-2 pt-2 border-t border-border mt-4">
          <p className="text-xs text-muted-foreground text-center">
            Demo QR Codes (Instant Scan):
          </p>
          <div className="flex flex-wrap gap-2 justify-center mt-1">
            {demoQRCodes.map((code) => (
              <Button
                key={code}
                variant="outline"
                size="sm"
                onClick={() => {
                  console.log("Manual demo scan:", code);
                  onScan(code);
                }}
              >
                {code.split("-")[0]}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
