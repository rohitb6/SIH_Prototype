import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import QrScanner from "@/components/qr-scanner";
import LocationMap from "@/components/location-map";
import TraceabilityTimeline from "@/components/traceability-timeline";
import {
  QrCode,
  MapPin,
  Leaf,
  Shield,
  Tag,
  Download,
  ExternalLink,
  AlertCircle,
  CheckCircle,
  Calendar,
  User,
  Scale,
} from "lucide-react";
import TreeSliderHeader from "@/components/TreeSliderHeader";

export default function Consumer() {
  const { toast } = useToast();
  const [scannedQr, setScannedQr] = useState<string>("");
  const [manualQr, setManualQr] = useState<string>("");
  const [showScanner, setShowScanner] = useState(false);

  const {
    data: traceabilityData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["/api/traceability", scannedQr],
    queryFn: () =>
      fetch(`/api/traceability/${scannedQr}`).then((res) => res.json()),
    enabled: !!scannedQr,
    retry: false,
  });

  const handleQrScan = (qrCode: string) => {
    console.log("Scanned QR Code:", qrCode);
    setScannedQr(qrCode);
    setShowScanner(false);
    toast({
      title: "QR Code Scanned",
      description: `Fetching traceability data for ${qrCode}`,
    });
  };

  const firstRender = useRef(true);

useEffect(() => {
  if (firstRender.current) {
    firstRender.current = false; // skip first render
    return;
  }

  if (scannedQr) {
    window.open(scannedQr, "_blank");
  }
}, [scannedQr]);

  const handleManualSubmit = () => {
    if (manualQr.trim()) {
      setScannedQr(manualQr.trim());
      setManualQr("");
    }
  };

  const getCertificationIcon = (type: string) => {
    switch (type) {
      case "organic":
        return <Tag className="text-green-600" />;
      case "sustainable":
        return <Leaf className="text-blue-600" />;
      case "ayush":
        return <Shield className="text-purple-600" />;
      case "lab":
        return <CheckCircle className="text-orange-600" />;
      default:
        return <Tag className="text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        {/* <div className="mb-8">
          <h2
            className="text-2xl font-bold text-foreground mb-2"
            data-testid="text-consumer-title"
          >
            Consumer Traceability Portal
          </h2>
          <p className="text-muted-foreground">
            Scan product QR codes to view complete herb provenance and quality
            information
          </p>
        </div> */}
        <TreeSliderHeader />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* QR Scanner Section */}
          <div className="space-y-6">
            <Card data-testid="card-qr-scanner">
              <CardHeader>
                <CardTitle className="text-lg">QR Code Scanner</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {!showScanner ? (
                    <div className="bg-muted/50 rounded-lg p-4 text-center">
                      <div className="w-24 h-24 mx-auto bg-white border-2 border-dashed border-border rounded-lg flex items-center justify-center mb-3">
                        <QrCode className="text-4xl text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Scan product QR code for full traceability
                      </p>
                      <Button
                        onClick={() => setShowScanner(true)}
                        className="w-full bg-secondary text-secondary-foreground"
                        data-testid="button-activate-scanner"
                      >
                        <QrCode className="w-4 h-4 mr-2" />
                        Activate Camera Scanner
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4">
                        <QrScanner
                          onScan={handleQrScan}
                          onClose={() => setShowScanner(false)}
                        />
                      </div>
                    </>
                  )}

                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-2">or</p>
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Enter QR code manually"
                        value={manualQr}
                        onChange={(e) => setManualQr(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" && handleManualSubmit()
                        }
                        data-testid="input-manual-qr"
                      />
                      <Button
                        onClick={handleManualSubmit}
                        disabled={!manualQr.trim()}
                        data-testid="button-submit-manual"
                      >
                        Scan
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sample QR Codes for Demo */}
            <Card data-testid="card-sample-qrs">
              <CardHeader>
                <CardTitle className="text-lg">Sample QR Codes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm"
                    onClick={() => handleQrScan("ASH-2024-0234")}
                    data-testid="button-sample-ashwagandha"
                  >
                    ASH-2024-0234 (Ashwagandha)
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm"
                    onClick={() => handleQrScan("BRA-2024-0189")}
                    data-testid="button-sample-brahmi"
                  >
                    BRA-2024-0189 (Brahmi)
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm"
                    onClick={() => handleQrScan("TUR-2024-0156")}
                    data-testid="button-sample-turmeric"
                  >
                    TUR-2024-0156 (Turmeric)
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Traceability Results */}
          <div className="lg:col-span-2">
            {isLoading && (
              <Card data-testid="loading-traceability">
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">
                      Loading traceability data...
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {error && (
              <Card data-testid="error-traceability">
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">
                      QR Code Not Found
                    </h3>
                    <p className="text-muted-foreground">
                      The scanned QR code could not be found in our system.
                      Please verify the code and try again.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {traceabilityData && (
              <div className="space-y-6" data-testid="traceability-results">
                {/* Product Information */}
                <Card data-testid="card-product-info">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Leaf className="w-5 h-5 text-primary" />
                      Product Information: {scannedQr}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">
                            Species:
                          </span>
                          <span
                            className="text-sm font-medium"
                            data-testid="text-species"
                          >
                            {traceabilityData.herbSpecies?.scientificName ||
                              "Unknown"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">
                            Common Name:
                          </span>
                          <span
                            className="text-sm font-medium"
                            data-testid="text-common-name"
                          >
                            {traceabilityData.herbSpecies?.commonName ||
                              "Unknown"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">
                            Collection Date:
                          </span>
                          <span
                            className="text-sm font-medium"
                            data-testid="text-collection-date"
                          >
                            {traceabilityData.collectionEvent?.timestamp
                              ? new Date(
                                  traceabilityData.collectionEvent.timestamp
                                ).toLocaleDateString()
                              : "Unknown"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">
                            Quality Grade:
                          </span>
                          <Badge
                            className="bg-green-100 text-green-800"
                            data-testid="badge-quality-grade"
                          >
                            Grade{" "}
                            {traceabilityData.collectionEvent?.qualityGrade ||
                              "Unknown"}
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">
                            Collection Location:
                          </span>
                          <span className="text-sm font-medium">
                            Odisha Botanical Garden
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">
                            Quantity:
                          </span>
                          <span
                            className="text-sm font-medium"
                            data-testid="text-quantity"
                          >
                            {traceabilityData.collectionEvent?.quantity ||
                              "Unknown"}{" "}
                            kg
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">
                            Batch Scans:
                          </span>
                          <span
                            className="text-sm font-medium"
                            data-testid="text-scan-count"
                          >
                            {traceabilityData.qrData?.scanCount || 0} times
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">
                            Geo-fence Status:
                          </span>
                          <Badge
                            className={
                              traceabilityData.collectionEvent?.isWithinGeofence
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }
                            data-testid="badge-geofence-status"
                          >
                            {traceabilityData.collectionEvent?.isWithinGeofence
                              ? "✓ Verified"
                              : "✗ Invalid"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Supply Chain Timeline */}
                  <Card data-testid="card-timeline">
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Supply Chain Journey
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <TraceabilityTimeline
                        collectionEvent={traceabilityData.collectionEvent}
                        processingEvents={traceabilityData.processingEvents}
                        labTestEvents={traceabilityData.labTestEvents}
                        manufacturingEvent={traceabilityData.manufacturingEvent}
                      />
                    </CardContent>
                  </Card>

                  {/* Location Map */}
                  <Card data-testid="card-location-map">
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Collection Location
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <LocationMap
                        latitude={traceabilityData.collectionEvent?.latitude}
                        longitude={traceabilityData.collectionEvent?.longitude}
                        isWithinGeofence={
                          traceabilityData.collectionEvent?.isWithinGeofence
                        }
                      />
                    </CardContent>
                  </Card>
                </div>

                {/* Certifications */}
                <Card data-testid="card-certifications">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Certifications & Compliance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
                        {getCertificationIcon("organic")}
                        <p className="text-xs font-medium text-green-800 mt-1">
                          Organic Certified
                        </p>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                        {getCertificationIcon("sustainable")}
                        <p className="text-xs font-medium text-blue-800 mt-1">
                          Sustainable Source
                        </p>
                      </div>
                      <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200">
                        {getCertificationIcon("ayush")}
                        <p className="text-xs font-medium text-purple-800 mt-1">
                          AYUSH Approved
                        </p>
                      </div>
                      <div className="text-center p-3 bg-orange-50 rounded-lg border border-orange-200">
                        {getCertificationIcon("lab")}
                        <p className="text-xs font-medium text-orange-800 mt-1">
                          Lab Verified
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Lab Test Results */}
                {traceabilityData.labTestEvents &&
                  traceabilityData.labTestEvents.length > 0 && (
                    <Card data-testid="card-lab-results">
                      <CardHeader>
                        <CardTitle className="text-lg">
                          Quality Test Results
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {traceabilityData.labTestEvents.map(
                            (test: any, index: number) => (
                              <div
                                key={test.id || index}
                                className="bg-muted/30 rounded-lg p-4"
                              >
                                <div className="flex items-center justify-between mb-3">
                                  <h4 className="font-medium">
                                    {test.testType || "Quality Test"}
                                  </h4>
                                  <Badge
                                    className={
                                      test.complianceStatus === "passed"
                                        ? "bg-green-100 text-green-800"
                                        : test.complianceStatus === "failed"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }
                                    data-testid={`badge-test-status-${index}`}
                                  >
                                    {test.complianceStatus || "Unknown"}
                                  </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                      Test Date:
                                    </span>
                                    <span>
                                      {new Date(
                                        test.testDate
                                      ).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                      Technician:
                                    </span>
                                    <span>
                                      {test.technicianId || "Unknown"}
                                    </span>
                                  </div>
                                </div>
                                {test.testCertificate && (
                                  <div className="mt-3 pt-3 border-t border-border">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      data-testid={`button-download-certificate-${index}`}
                                    >
                                      <Download className="w-3 h-3 mr-1" />
                                      Download Tag
                                    </Button>
                                  </div>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
              </div>
            )}

            {!scannedQr && !isLoading && !error && (
              <Card data-testid="card-welcome-message">
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <QrCode className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">
                      Welcome to AyuTrace Consumer Portal
                    </h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                      Scan any product QR code to view its complete journey from
                      collection to your hands. Verify authenticity, quality,
                      and sustainability compliance.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
