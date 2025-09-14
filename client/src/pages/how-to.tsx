import { 
  Leaf, 
  Shield, 
  MapPin, 
  QrCode, 
  Users, 
  Package, 
  FlaskConical, 
  Factory, 
  Smartphone,
  ChevronRight,
  CheckCircle,
  Globe,
  Lock,
  Eye,
  ArrowRight,
  Play,
  User,
  UserCheck,
  UserCog,
  UserX,
  Bell,
  TrendingUp,
  FileText,
  Camera,
  Thermometer,
  Navigation,
  Zap,
  Link as LinkIcon,
  Target,
  Clock,
  Database,
  Hash,
  Fingerprint,
  Home
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function HowTo() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* SEO Meta and Page Title */}
        <div className="mb-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <Leaf className="text-primary text-4xl mr-3" />
              <h1 className="text-3xl md:text-4xl font-bold text-foreground" data-testid="text-page-title">
                AyuTrace System Guide
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Complete documentation for the Blockchain-Based Botanical Traceability System for Ayurvedic Herbs. 
              Learn how to track herbs from collection at Odisha Botanical Garden to consumer verification.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Button variant="outline" className="h-16 flex-col gap-2" data-testid="button-nav-overview">
              <Globe className="w-5 h-5" />
              <span className="text-xs">System Overview</span>
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-2" data-testid="button-nav-blockchain">
              <Shield className="w-5 h-5" />
              <span className="text-xs">Blockchain Tech</span>
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-2" data-testid="button-nav-workflow">
              <Users className="w-5 h-5" />
              <span className="text-xs">User Workflow</span>
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-2" data-testid="button-nav-demo">
              <Play className="w-5 h-5" />
              <span className="text-xs">Demo Users</span>
            </Button>
          </div>
        </div>

        {/* System Overview Section */}
        <section className="mb-12" data-testid="section-overview">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Globe className="text-primary w-6 h-6" />
                System Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">What is AyuTrace?</h3>
                <p className="text-muted-foreground leading-relaxed">
                  AyuTrace is a comprehensive blockchain-based traceability system designed specifically for 
                  Ayurvedic herbs collected from the Odisha Botanical Garden. The system ensures complete 
                  transparency and authenticity from collection to consumer, providing immutable records 
                  of every step in the supply chain.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <CheckCircle className="text-green-500 w-4 h-4" />
                    Key Features
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• GPS-verified collection locations with geo-fencing</li>
                    <li>• Immutable blockchain records for each batch</li>
                    <li>• QR code-based consumer verification</li>
                    <li>• Real-time quality tracking and compliance</li>
                    <li>• Multi-role workflow management</li>
                    <li>• Comprehensive audit trails</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Target className="text-blue-500 w-4 h-4" />
                    Benefits
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Ensures authenticity of Ayurvedic herbs</li>
                    <li>• Prevents counterfeit products</li>
                    <li>• Improves consumer trust and confidence</li>
                    <li>• Enables regulatory compliance</li>
                    <li>• Supports sustainable harvesting</li>
                    <li>• Facilitates quality control</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Blockchain Technology Section */}
        <section className="mb-12" data-testid="section-blockchain">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Shield className="text-primary w-6 h-6" />
                Blockchain Technology
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">How Immutable Records Work</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Every action in the supply chain creates a cryptographically secured record that cannot 
                  be altered or deleted. This ensures complete transparency and trust in the system.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
                  <CardContent className="p-4 text-center">
                    <Hash className="text-blue-600 w-8 h-8 mx-auto mb-2" />
                    <h4 className="font-semibold text-sm mb-2">Cryptographic Hash</h4>
                    <p className="text-xs text-muted-foreground">
                      Each record generates a unique digital fingerprint
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
                  <CardContent className="p-4 text-center">
                    <LinkIcon className="text-green-600 w-8 h-8 mx-auto mb-2" />
                    <h4 className="font-semibold text-sm mb-2">Linked Chain</h4>
                    <p className="text-xs text-muted-foreground">
                      Records are cryptographically linked in sequence
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-800">
                  <CardContent className="p-4 text-center">
                    <Lock className="text-purple-600 w-8 h-8 mx-auto mb-2" />
                    <h4 className="font-semibold text-sm mb-2">Tamper-Proof</h4>
                    <p className="text-xs text-muted-foreground">
                      Any alteration attempt is immediately detected
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Alert>
                <Fingerprint className="h-4 w-4" />
                <AlertDescription>
                  <strong>Verification Process:</strong> Consumers can scan QR codes to view the complete 
                  blockchain history, verifying authenticity and ensuring the product hasn't been tampered with.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </section>

        {/* Role-Based Workflow Section */}
        <section className="mb-12" data-testid="section-workflow">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Users className="text-primary w-6 h-6" />
                Role-Based Workflow
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="collector" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="collector" data-testid="tab-collector">Collector</TabsTrigger>
                  <TabsTrigger value="processor" data-testid="tab-processor">Processor</TabsTrigger>
                  <TabsTrigger value="lab" data-testid="tab-lab">Lab Tech</TabsTrigger>
                  <TabsTrigger value="manufacturer" data-testid="tab-manufacturer">Manufacturer</TabsTrigger>
                  <TabsTrigger value="consumer" data-testid="tab-consumer">Consumer</TabsTrigger>
                </TabsList>

                <TabsContent value="collector" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Package className="text-green-600 w-6 h-6" />
                      <h3 className="text-lg font-semibold">Herb Collection Process</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-green-100 dark:bg-green-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-green-700 dark:text-green-300 w-5 h-5 flex items-center justify-center">1</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Location Verification</h4>
                          <p className="text-sm text-muted-foreground">
                            Navigate to authorized collection zones within Odisha Botanical Garden. 
                            GPS coordinates are automatically verified against geo-fence boundaries.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-green-100 dark:bg-green-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-green-700 dark:text-green-300 w-5 h-5 flex items-center justify-center">2</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Herb Selection & Documentation</h4>
                          <p className="text-sm text-muted-foreground">
                            Select mature herbs, record species information, quantity, and quality grade. 
                            Take photos and note environmental conditions.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-green-100 dark:bg-green-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-green-700 dark:text-green-300 w-5 h-5 flex items-center justify-center">3</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Blockchain Record Creation</h4>
                          <p className="text-sm text-muted-foreground">
                            Generate unique batch ID and create immutable blockchain record with GPS coordinates, 
                            timestamp, and collection details.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="processor" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <FlaskConical className="text-blue-600 w-6 h-6" />
                      <h3 className="text-lg font-semibold">Processing & Preparation</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 w-5 h-5 flex items-center justify-center">1</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Receive & Verify Batches</h4>
                          <p className="text-sm text-muted-foreground">
                            Scan batch QR codes to verify authenticity and review collection records. 
                            Check quality and condition of received herbs.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 w-5 h-5 flex items-center justify-center">2</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Processing Operations</h4>
                          <p className="text-sm text-muted-foreground">
                            Perform processing steps (drying, grinding, extraction). Record process parameters, 
                            temperatures, duration, and quality metrics.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 w-5 h-5 flex items-center justify-center">3</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Update Blockchain</h4>
                          <p className="text-sm text-muted-foreground">
                            Record processing events on blockchain with input/output quantities, 
                            process parameters, and quality assessments.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="lab" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Shield className="text-yellow-600 w-6 h-6" />
                      <h3 className="text-lg font-semibold">Laboratory Testing & Quality Control</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-yellow-100 dark:bg-yellow-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-yellow-700 dark:text-yellow-300 w-5 h-5 flex items-center justify-center">1</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Sample Collection</h4>
                          <p className="text-sm text-muted-foreground">
                            Collect representative samples from processed batches. Record sampling 
                            methodology and maintain chain of custody.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-yellow-100 dark:bg-yellow-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-yellow-700 dark:text-yellow-300 w-5 h-5 flex items-center justify-center">2</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Quality Testing</h4>
                          <p className="text-sm text-muted-foreground">
                            Perform quality, purity, and contamination tests. Record test parameters, 
                            results, and compliance status against standards.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-yellow-100 dark:bg-yellow-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-yellow-700 dark:text-yellow-300 w-5 h-5 flex items-center justify-center">3</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Certification & Records</h4>
                          <p className="text-sm text-muted-foreground">
                            Generate test certificates and update blockchain with test results, 
                            compliance status, and expiry dates.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="manufacturer" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Factory className="text-purple-600 w-6 h-6" />
                      <h3 className="text-lg font-semibold">Manufacturing & QR Generation</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-purple-100 dark:bg-purple-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 w-5 h-5 flex items-center justify-center">1</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Batch Combination</h4>
                          <p className="text-sm text-muted-foreground">
                            Combine certified processed batches according to formulation. 
                            Record input batches and their blockchain histories.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-purple-100 dark:bg-purple-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 w-5 h-5 flex items-center justify-center">2</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Product Manufacturing</h4>
                          <p className="text-sm text-muted-foreground">
                            Manufacture final products (tablets, powders, extracts). Record formulation, 
                            packaging details, and expiry dates.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-purple-100 dark:bg-purple-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 w-5 h-5 flex items-center justify-center">3</span>
                        </div>
                        <div>
                          <h4 className="font-medium">QR Code Generation</h4>
                          <p className="text-sm text-muted-foreground">
                            Generate unique QR codes for each product batch linking to complete 
                            traceability records and blockchain history.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="consumer" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Smartphone className="text-red-600 w-6 h-6" />
                      <h3 className="text-lg font-semibold">Consumer Verification Process</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-red-100 dark:bg-red-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-red-700 dark:text-red-300 w-5 h-5 flex items-center justify-center">1</span>
                        </div>
                        <div>
                          <h4 className="font-medium">QR Code Scanning</h4>
                          <p className="text-sm text-muted-foreground">
                            Use the AyuTrace app or web portal to scan the QR code on the product package. 
                            This instantly retrieves the complete traceability record.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-red-100 dark:bg-red-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-red-700 dark:text-red-300 w-5 h-5 flex items-center justify-center">2</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Traceability Timeline</h4>
                          <p className="text-sm text-muted-foreground">
                            View complete journey from collection at Odisha Botanical Garden through 
                            processing, testing, and manufacturing with timestamps and locations.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-red-100 dark:bg-red-900/30 rounded-full p-1">
                          <span className="text-xs font-semibold text-red-700 dark:text-red-300 w-5 h-5 flex items-center justify-center">3</span>
                        </div>
                        <div>
                          <h4 className="font-medium">Authenticity Verification</h4>
                          <p className="text-sm text-muted-foreground">
                            Verify blockchain integrity, check certificates, and confirm product authenticity. 
                            Report any suspicious products through the app.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </section>

        {/* GPS & Geo-fencing Section */}
        <section className="mb-12" data-testid="section-gps">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <MapPin className="text-primary w-6 h-6" />
                GPS & Geo-fencing Technology
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Navigation className="text-blue-500 w-5 h-5" />
                    Location Verification
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    GPS coordinates are automatically captured and verified against authorized collection zones 
                    within the Odisha Botanical Garden boundaries.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="text-green-500 w-4 h-4" />
                      <span>Real-time GPS accuracy monitoring</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="text-green-500 w-4 h-4" />
                      <span>Automatic geo-fence boundary checking</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="text-green-500 w-4 h-4" />
                      <span>Altitude and accuracy data recording</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Target className="text-green-500 w-5 h-5" />
                    Compliance Monitoring
                  </h3>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <div className="text-center mb-3">
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        <MapPin className="w-3 h-3 mr-1" />
                        Odisha Botanical Garden
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <div>📍 Coordinates: 20.2540° N, 85.8281° E</div>
                      <div>🔒 Authorized Zone Radius: 2.5 km</div>
                      <div>✅ Real-time Compliance: 98.7%</div>
                    </div>
                  </div>
                </div>
              </div>

              <Alert>
                <MapPin className="h-4 w-4" />
                <AlertDescription>
                  <strong>Important:</strong> Collections outside authorized geo-fence boundaries are 
                  automatically flagged and require manual review for compliance verification.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </section>

        {/* QR Code Traceability Section */}
        <section className="mb-12" data-testid="section-qr">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <QrCode className="text-primary w-6 h-6" />
                QR Code Traceability System
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="text-center p-4">
                  <QrCode className="text-primary w-12 h-12 mx-auto mb-3" />
                  <h4 className="font-semibold mb-2">Unique QR Codes</h4>
                  <p className="text-sm text-muted-foreground">
                    Each product gets a unique QR code linking to its complete blockchain history
                  </p>
                </Card>
                <Card className="text-center p-4">
                  <Eye className="text-blue-500 w-12 h-12 mx-auto mb-3" />
                  <h4 className="font-semibold mb-2">Consumer Scanning</h4>
                  <p className="text-sm text-muted-foreground">
                    Instant access to origin, processing, testing, and manufacturing details
                  </p>
                </Card>
                <Card className="text-center p-4">
                  <Database className="text-green-500 w-12 h-12 mx-auto mb-3" />
                  <h4 className="font-semibold mb-2">Analytics Tracking</h4>
                  <p className="text-sm text-muted-foreground">
                    Scan locations and frequencies provide valuable consumer insights
                  </p>
                </Card>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">What Consumers See When Scanning</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Collection Info</Badge>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>• Collection date and location</li>
                      <li>• GPS coordinates and geo-fence status</li>
                      <li>• Collector information and certification</li>
                      <li>• Environmental conditions during collection</li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Processing & Quality</Badge>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>• Processing methods and parameters</li>
                      <li>• Laboratory test results and certificates</li>
                      <li>• Quality grades and compliance status</li>
                      <li>• Manufacturing details and expiry dates</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Demo Users Section */}
        <section className="mb-12" data-testid="section-demo-users">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Users className="text-primary w-6 h-6" />
                Demo User Accounts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                Use these demo accounts to explore different roles and workflows in the AyuTrace system:
              </p>
              
              <div className="grid gap-4">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3 font-semibold">Role</th>
                        <th className="text-left p-3 font-semibold">Username</th>
                        <th className="text-left p-3 font-semibold">Password</th>
                        <th className="text-left p-3 font-semibold">Description</th>
                        <th className="text-left p-3 font-semibold">Key Features</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b bg-green-50 dark:bg-green-950/20" data-testid="row-collector">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Package className="text-green-600 w-4 h-4" />
                            <span className="font-medium">Collector</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono">collector@demo.com</td>
                        <td className="p-3 font-mono">collector123</td>
                        <td className="p-3 text-sm">Responsible for herb collection at Odisha Botanical Garden</td>
                        <td className="p-3 text-sm">
                          <ul className="text-xs space-y-1">
                            <li>• GPS location recording</li>
                            <li>• Batch ID generation</li>
                            <li>• Quality assessment</li>
                            <li>• Photo documentation</li>
                          </ul>
                        </td>
                      </tr>
                      <tr className="border-b bg-blue-50 dark:bg-blue-950/20" data-testid="row-processor">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <FlaskConical className="text-blue-600 w-4 h-4" />
                            <span className="font-medium">Processor</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono">processor@demo.com</td>
                        <td className="p-3 font-mono">processor123</td>
                        <td className="p-3 text-sm">Handles processing and preparation of collected herbs</td>
                        <td className="p-3 text-sm">
                          <ul className="text-xs space-y-1">
                            <li>• Batch verification</li>
                            <li>• Process parameter recording</li>
                            <li>• Quality tracking</li>
                            <li>• Yield calculations</li>
                          </ul>
                        </td>
                      </tr>
                      <tr className="border-b bg-yellow-50 dark:bg-yellow-950/20" data-testid="row-lab-tech">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Shield className="text-yellow-600 w-4 h-4" />
                            <span className="font-medium">Lab Technician</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono">lab@demo.com</td>
                        <td className="p-3 font-mono">lab123</td>
                        <td className="p-3 text-sm">Conducts quality testing and compliance verification</td>
                        <td className="p-3 text-sm">
                          <ul className="text-xs space-y-1">
                            <li>• Quality testing</li>
                            <li>• Purity analysis</li>
                            <li>• Compliance certification</li>
                            <li>• Test result recording</li>
                          </ul>
                        </td>
                      </tr>
                      <tr className="border-b bg-purple-50 dark:bg-purple-950/20" data-testid="row-manufacturer">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Factory className="text-purple-600 w-4 h-4" />
                            <span className="font-medium">Manufacturer</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono">manufacturer@demo.com</td>
                        <td className="p-3 font-mono">manufacturer123</td>
                        <td className="p-3 text-sm">Creates final products and generates QR codes</td>
                        <td className="p-3 text-sm">
                          <ul className="text-xs space-y-1">
                            <li>• Batch combination</li>
                            <li>• Product formulation</li>
                            <li>• QR code generation</li>
                            <li>• Packaging details</li>
                          </ul>
                        </td>
                      </tr>
                      <tr className="bg-red-50 dark:bg-red-950/20" data-testid="row-consumer">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <User className="text-red-600 w-4 h-4" />
                            <span className="font-medium">Consumer</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono">consumer@demo.com</td>
                        <td className="p-3 font-mono">consumer123</td>
                        <td className="p-3 text-sm">Can verify product authenticity and view traceability</td>
                        <td className="p-3 text-sm">
                          <ul className="text-xs space-y-1">
                            <li>• QR code scanning</li>
                            <li>• Traceability timeline</li>
                            <li>• Authenticity verification</li>
                            <li>• Report suspicious products</li>
                          </ul>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <Alert className="mt-6">
                <UserCheck className="h-4 w-4" />
                <AlertDescription>
                  <strong>Getting Started:</strong> Log in with any demo account to explore role-specific features. 
                  Start with the Collector role to understand the complete workflow from herb collection to consumer verification.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </section>

        {/* Getting Started Section */}
        <section className="mb-12" data-testid="section-getting-started">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Play className="text-primary w-6 h-6" />
                Getting Started Guide
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Zap className="text-yellow-500 w-5 h-5" />
                    Quick Start (5 minutes)
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-semibold">1</div>
                      <div>
                        <h4 className="font-medium">Choose Your Role</h4>
                        <p className="text-sm text-muted-foreground">Select a demo account based on your interest</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-semibold">2</div>
                      <div>
                        <h4 className="font-medium">Log In</h4>
                        <p className="text-sm text-muted-foreground">Use the credentials from the demo users table</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-semibold">3</div>
                      <div>
                        <h4 className="font-medium">Explore Dashboard</h4>
                        <p className="text-sm text-muted-foreground">Review role-specific features and navigation</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-semibold">4</div>
                      <div>
                        <h4 className="font-medium">Try Key Features</h4>
                        <p className="text-sm text-muted-foreground">Create records or scan QR codes based on your role</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <FileText className="text-blue-500 w-5 h-5" />
                    Key Features to Try
                  </h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <h4 className="font-medium text-sm mb-1">For Collectors</h4>
                      <p className="text-xs text-muted-foreground">Try recording a new herb collection with GPS verification</p>
                    </div>
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <h4 className="font-medium text-sm mb-1">For Processors</h4>
                      <p className="text-xs text-muted-foreground">Review and process existing collection batches</p>
                    </div>
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <h4 className="font-medium text-sm mb-1">For Lab Techs</h4>
                      <p className="text-xs text-muted-foreground">Record quality test results and certifications</p>
                    </div>
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <h4 className="font-medium text-sm mb-1">For Consumers</h4>
                      <p className="text-xs text-muted-foreground">Scan QR codes to view complete traceability records</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Action Buttons */}
              <div className="bg-muted/30 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-center">Ready to Get Started?</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {user ? (
                    <>
                      <Link href="/">
                        <Button className="w-full h-12 flex-col gap-1 text-xs" data-testid="button-dashboard">
                          <Home className="w-4 h-4" />
                          Dashboard
                        </Button>
                      </Link>
                      <Link href="/collection">
                        <Button variant="outline" className="w-full h-12 flex-col gap-1 text-xs" data-testid="button-collection">
                          <Package className="w-4 h-4" />
                          Collection
                        </Button>
                      </Link>
                      <Link href="/consumer">
                        <Button variant="outline" className="w-full h-12 flex-col gap-1 text-xs" data-testid="button-qr-scan">
                          <QrCode className="w-4 h-4" />
                          QR Scanner
                        </Button>
                      </Link>
                      <Link href="/reports">
                        <Button variant="outline" className="w-full h-12 flex-col gap-1 text-xs" data-testid="button-reports">
                          <TrendingUp className="w-4 h-4" />
                          Reports
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <div className="col-span-full text-center">
                      <p className="text-muted-foreground mb-4">Please log in to start using the system</p>
                      <Button asChild data-testid="button-login">
                        <Link href="/">
                          Get Started
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Additional Resources */}
        <section className="mb-8" data-testid="section-resources">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-xl">
                <Bell className="text-primary w-5 h-5" />
                Additional Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Clock className="text-blue-500 w-4 h-4" />
                    System Updates
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    The system receives real-time notifications for all blockchain events and quality updates.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Shield className="text-green-500 w-4 h-4" />
                    Security Features
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    All data is encrypted and secured with cryptographic hashing to prevent tampering.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Globe className="text-purple-500 w-4 h-4" />
                    Compliance Standards
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    System follows international standards for pharmaceutical traceability and quality control.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}