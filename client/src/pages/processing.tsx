import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FlaskConical, 
  Package, 
  Thermometer, 
  Timer, 
  Scale, 
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
  Beaker
} from "lucide-react";

export default function Processing() {
  const { user } = useAuth();

  const { data: processingEvents, isLoading } = useQuery({
    queryKey: ["/api/processing"],
  });

  const [selectedBatch, setSelectedBatch] = useState<string>("");

  if (user?.role !== 'processor' && user?.role !== 'lab_technician' && user?.role !== 'manufacturer') {
    return (
      <div className="min-h-screen bg-muted/30 p-6">
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <AlertTriangle className="w-8 h-8 text-yellow-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Access Restricted</h2>
                <p className="text-muted-foreground">
                  You don't have permission to access the processing interface.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 h-96 bg-muted rounded"></div>
              <div className="h-96 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-processing-title">
            Processing & Lab Management
          </h2>
          <p className="text-muted-foreground">
            Record processing steps, lab tests, and quality control measures
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="processing" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="processing" data-testid="tab-processing">
                  <Package className="w-4 h-4 mr-2" />
                  Processing
                </TabsTrigger>
                <TabsTrigger value="lab-tests" data-testid="tab-lab-tests">
                  <FlaskConical className="w-4 h-4 mr-2" />
                  Lab Tests
                </TabsTrigger>
                <TabsTrigger value="manufacturing" data-testid="tab-manufacturing">
                  <Beaker className="w-4 h-4 mr-2" />
                  Manufacturing
                </TabsTrigger>
              </TabsList>

              {/* Processing Tab */}
              <TabsContent value="processing">
                <Card data-testid="card-processing-form">
                  <CardHeader>
                    <CardTitle>Record Processing Event</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="batch-id">Batch ID</Label>
                          <Input 
                            id="batch-id"
                            placeholder="COL-2024-XXXXX"
                            value={selectedBatch}
                            onChange={(e) => setSelectedBatch(e.target.value)}
                            data-testid="input-batch-id"
                          />
                        </div>
                        <div>
                          <Label htmlFor="process-type">Process Type</Label>
                          <select 
                            id="process-type"
                            className="w-full border border-input rounded-md px-3 py-2 text-sm"
                            data-testid="select-process-type"
                          >
                            <option value="">Select process type</option>
                            <option value="drying">Drying</option>
                            <option value="grinding">Grinding</option>
                            <option value="extraction">Extraction</option>
                            <option value="purification">Purification</option>
                            <option value="packaging">Packaging</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="input-quantity">Input Quantity (kg)</Label>
                          <Input 
                            id="input-quantity"
                            type="number" 
                            step="0.001"
                            placeholder="0.000"
                            data-testid="input-input-quantity"
                          />
                        </div>
                        <div>
                          <Label htmlFor="output-quantity">Output Quantity (kg)</Label>
                          <Input 
                            id="output-quantity"
                            type="number" 
                            step="0.001"
                            placeholder="0.000"
                            data-testid="input-output-quantity"
                          />
                        </div>
                        <div>
                          <Label htmlFor="temperature">Temperature (°C)</Label>
                          <Input 
                            id="temperature"
                            type="number" 
                            step="0.1"
                            placeholder="25.0"
                            data-testid="input-temperature"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="process-notes">Process Notes</Label>
                        <textarea 
                          id="process-notes"
                          className="w-full border border-input rounded-md px-3 py-2 text-sm"
                          rows={3}
                          placeholder="Processing conditions, observations, quality checks..."
                          data-testid="textarea-process-notes"
                        />
                      </div>

                      <div className="flex items-center space-x-4">
                        <Button data-testid="button-record-processing">
                          <Package className="w-4 h-4 mr-2" />
                          Record Processing Event
                        </Button>
                        <Button variant="outline" data-testid="button-upload-certificates">
                          <FileText className="w-4 h-4 mr-2" />
                          Upload Certificates
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Lab Tests Tab */}
              <TabsContent value="lab-tests">
                <Card data-testid="card-lab-tests-form">
                  <CardHeader>
                    <CardTitle>Record Lab Test Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="test-batch-id">Batch ID</Label>
                          <Input 
                            id="test-batch-id"
                            placeholder="COL-2024-XXXXX"
                            data-testid="input-test-batch-id"
                          />
                        </div>
                        <div>
                          <Label htmlFor="test-type">Test Type</Label>
                          <select 
                            id="test-type"
                            className="w-full border border-input rounded-md px-3 py-2 text-sm"
                            data-testid="select-test-type"
                          >
                            <option value="">Select test type</option>
                            <option value="quality">Quality Analysis</option>
                            <option value="purity">Purity Test</option>
                            <option value="contamination">Contamination Check</option>
                            <option value="potency">Potency Assessment</option>
                            <option value="heavy-metals">Heavy Metals</option>
                            <option value="pesticides">Pesticide Residue</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                        <h4 className="font-medium">Test Parameters</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="withanolide">Withanolide Content (%)</Label>
                            <Input 
                              id="withanolide"
                              type="number" 
                              step="0.1"
                              placeholder="2.8"
                              data-testid="input-withanolide"
                            />
                          </div>
                          <div>
                            <Label htmlFor="moisture">Moisture Content (%)</Label>
                            <Input 
                              id="moisture"
                              type="number" 
                              step="0.1"
                              placeholder="8.2"
                              data-testid="input-moisture"
                            />
                          </div>
                          <div>
                            <Label htmlFor="heavy-metals-result">Heavy Metals Status</Label>
                            <select 
                              id="heavy-metals-result"
                              className="w-full border border-input rounded-md px-3 py-2 text-sm"
                              data-testid="select-heavy-metals"
                            >
                              <option value="">Select status</option>
                              <option value="within-limits">Within Limits</option>
                              <option value="exceeds-limits">Exceeds Limits</option>
                            </select>
                          </div>
                          <div>
                            <Label htmlFor="pesticide-result">Pesticide Residue</Label>
                            <select 
                              id="pesticide-result"
                              className="w-full border border-input rounded-md px-3 py-2 text-sm"
                              data-testid="select-pesticide-residue"
                            >
                              <option value="">Select status</option>
                              <option value="not-detected">Not Detected</option>
                              <option value="detected-within-limits">Detected - Within Limits</option>
                              <option value="detected-exceeds-limits">Detected - Exceeds Limits</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="compliance-status">Compliance Status</Label>
                        <select 
                          id="compliance-status"
                          className="w-full border border-input rounded-md px-3 py-2 text-sm"
                          data-testid="select-compliance-status"
                        >
                          <option value="">Select compliance status</option>
                          <option value="passed">Passed</option>
                          <option value="failed">Failed</option>
                          <option value="conditional">Conditional</option>
                        </select>
                      </div>

                      <div className="flex items-center space-x-4">
                        <Button data-testid="button-record-lab-test">
                          <FlaskConical className="w-4 h-4 mr-2" />
                          Record Test Results
                        </Button>
                        <Button variant="outline" data-testid="button-generate-certificate">
                          <FileText className="w-4 h-4 mr-2" />
                          Generate Certificate
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Manufacturing Tab */}
              <TabsContent value="manufacturing">
                <Card data-testid="card-manufacturing-form">
                  <CardHeader>
                    <CardTitle>Record Manufacturing Event</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="product-name">Product Name</Label>
                          <Input 
                            id="product-name"
                            placeholder="Ashwagandha Tablets"
                            data-testid="input-product-name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="product-type">Product Type</Label>
                          <select 
                            id="product-type"
                            className="w-full border border-input rounded-md px-3 py-2 text-sm"
                            data-testid="select-product-type"
                          >
                            <option value="">Select product type</option>
                            <option value="tablet">Tablet</option>
                            <option value="powder">Powder</option>
                            <option value="extract">Extract</option>
                            <option value="capsule">Capsule</option>
                            <option value="syrup">Syrup</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="input-batches">Input Batch IDs</Label>
                        <Input 
                          id="input-batches"
                          placeholder="COL-2024-XXXXX, COL-2024-YYYYY"
                          data-testid="input-input-batches"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Comma-separated list of input batch IDs
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="manufacturing-quantity">Quantity Produced</Label>
                          <Input 
                            id="manufacturing-quantity"
                            type="number" 
                            step="0.001"
                            placeholder="1000"
                            data-testid="input-manufacturing-quantity"
                          />
                        </div>
                        <div>
                          <Label htmlFor="expiry-date">Expiry Date</Label>
                          <Input 
                            id="expiry-date"
                            type="date"
                            data-testid="input-expiry-date"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="formulation">Formulation Details</Label>
                        <textarea 
                          id="formulation"
                          className="w-full border border-input rounded-md px-3 py-2 text-sm"
                          rows={3}
                          placeholder="Ingredient composition, manufacturing process details..."
                          data-testid="textarea-formulation"
                        />
                      </div>

                      <div className="flex items-center space-x-4">
                        <Button data-testid="button-record-manufacturing">
                          <Beaker className="w-4 h-4 mr-2" />
                          Record Manufacturing Event
                        </Button>
                        <Button variant="outline" data-testid="button-generate-qr">
                          <FileText className="w-4 h-4 mr-2" />
                          Generate QR Code
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Processing Status */}
            <Card data-testid="card-processing-status">
              <CardHeader>
                <CardTitle className="text-lg">Processing Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between" data-testid="status-batch-ash">
                    <div>
                      <p className="text-sm font-medium text-foreground">Batch ASH-2024-0234</p>
                      <p className="text-xs text-muted-foreground">Quality testing</p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">
                      <Clock className="w-3 h-3 mr-1" />
                      Testing
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between" data-testid="status-batch-bra">
                    <div>
                      <p className="text-sm font-medium text-foreground">Batch BRA-2024-0189</p>
                      <p className="text-xs text-muted-foreground">Drying process</p>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      <Timer className="w-3 h-3 mr-1" />
                      Processing
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between" data-testid="status-batch-tur">
                    <div>
                      <p className="text-sm font-medium text-foreground">Batch TUR-2024-0156</p>
                      <p className="text-xs text-muted-foreground">Ready for packaging</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quality Metrics */}
            <Card data-testid="card-quality-metrics">
              <CardHeader>
                <CardTitle className="text-lg">Quality Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Test Success Rate</span>
                      <span className="font-medium">97.3%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '97.3%' }}></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-green-600">45</p>
                      <p className="text-xs text-muted-foreground">Tests Passed</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-red-600">1</p>
                      <p className="text-xs text-muted-foreground">Tests Failed</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card data-testid="card-quick-actions">
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-scan-batch">
                    <Scale className="w-4 h-4 mr-2" />
                    Scan Batch QR
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-view-certificates">
                    <FileText className="w-4 h-4 mr-2" />
                    View Certificates
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-quality-report">
                    <FlaskConical className="w-4 h-4 mr-2" />
                    Quality Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
