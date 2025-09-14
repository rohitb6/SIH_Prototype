import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { DashboardStats, ComplianceMetrics, CollectionEvent } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart3, 
  Download, 
  FileText, 
  TrendingUp, 
  Shield, 
  MapPin,
  Calendar,
  Users,
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw
} from "lucide-react";

export default function Reports() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState("month");
  const [reportType, setReportType] = useState("overview");

  const { data: dashboardStats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: complianceMetrics, isLoading: complianceLoading } = useQuery<ComplianceMetrics>({
    queryKey: ["/api/compliance/metrics"],
  });

  const { data: recentCollections } = useQuery<CollectionEvent[]>({
    queryKey: ["/api/collection"],
  });

  const isLoading = statsLoading || complianceLoading;

  if (user?.role !== 'lab_technician' && user?.role !== 'processor' && user?.role !== 'manufacturer') {
    return (
      <div className="min-h-screen bg-muted/30 p-6">
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <AlertTriangle className="w-8 h-8 text-yellow-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Access Restricted</h2>
                <p className="text-muted-foreground">
                  You don't have permission to access detailed reports.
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
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96 bg-muted rounded"></div>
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
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-reports-title">
                Compliance & Analytics Dashboard
              </h2>
              <p className="text-muted-foreground">
                Comprehensive reporting and analytics for supply chain monitoring
              </p>
            </div>
            <div className="flex items-center space-x-4 mt-4 sm:mt-0">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32" data-testid="select-time-range">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Last Week</SelectItem>
                  <SelectItem value="month">Last Month</SelectItem>
                  <SelectItem value="quarter">Last Quarter</SelectItem>
                  <SelectItem value="year">Last Year</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" data-testid="button-refresh-data">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Button data-testid="button-export-report">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card data-testid="card-total-collections-metric">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Collections</p>
                  <p className="text-2xl font-bold text-foreground">
                    {dashboardStats?.totalCollections || 0}
                  </p>
                  <p className="text-xs text-green-600 mt-1">↗ 12% from last period</p>
                </div>
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Package className="text-primary w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-compliance-rate-metric">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Compliance Rate</p>
                  <p className="text-2xl font-bold text-foreground">
                    {dashboardStats?.complianceRate || 0}%
                  </p>
                  <p className="text-xs text-green-600 mt-1">↗ 2% from last period</p>
                </div>
                <div className="bg-green-100 p-3 rounded-lg">
                  <Shield className="text-green-600 w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-qr-scans-metric">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">QR Scans Today</p>
                  <p className="text-2xl font-bold text-foreground">
                    {dashboardStats?.qrScansToday || 0}
                  </p>
                  <p className="text-xs text-green-600 mt-1">↗ 8% from yesterday</p>
                </div>
                <div className="bg-secondary/10 p-3 rounded-lg">
                  <TrendingUp className="text-secondary w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-active-batches-metric">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Batches</p>
                  <p className="text-2xl font-bold text-foreground">
                    {dashboardStats?.activeBatches || 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Processing pipeline</p>
                </div>
                <div className="bg-accent/10 p-3 rounded-lg">
                  <Clock className="text-accent w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Compliance Analytics */}
          <Card className="lg:col-span-2" data-testid="card-compliance-analytics">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Compliance Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {complianceMetrics ? (
                <div className="space-y-6">
                  {/* Geo-fencing Compliance */}
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-medium text-foreground">Geo-fencing Compliance</h4>
                      <Badge className="bg-green-100 text-green-800" data-testid="badge-geo-compliance">
                        {complianceMetrics.geoCompliance?.rate || 0}%
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Valid Collections:</span>
                        <span className="font-medium text-green-600">
                          {complianceMetrics.geoCompliance?.valid || 0} ({complianceMetrics.geoCompliance?.rate || 0}%)
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Out of Bounds:</span>
                        <span className="font-medium text-red-600">
                          {complianceMetrics.geoCompliance?.outOfBounds || 0}
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-3">
                        <div 
                          className="bg-green-500 h-3 rounded-full"
                          style={{ width: `${complianceMetrics.geoCompliance?.rate || 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* Quality Distribution */}
                  <div>
                    <h4 className="font-medium text-foreground mb-3">Quality Grade Distribution</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-3 bg-green-50 rounded-lg border">
                        <p className="text-2xl font-bold text-green-600">
                          {complianceMetrics.qualityDistribution?.gradeA || 0}%
                        </p>
                        <p className="text-sm text-green-800">Grade A</p>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg border">
                        <p className="text-2xl font-bold text-blue-600">
                          {complianceMetrics.qualityDistribution?.gradeB || 0}%
                        </p>
                        <p className="text-sm text-blue-800">Grade B</p>
                      </div>
                      <div className="text-center p-3 bg-yellow-50 rounded-lg border">
                        <p className="text-2xl font-bold text-yellow-600">
                          {complianceMetrics.qualityDistribution?.gradeC || 0}%
                        </p>
                        <p className="text-sm text-yellow-800">Grade C</p>
                      </div>
                    </div>
                  </div>

                  {/* Blockchain Activity */}
                  <div>
                    <h4 className="font-medium text-foreground mb-3">Blockchain Network Status</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Total Transactions:</span>
                        <span className="text-sm font-medium">
                          {complianceMetrics.blockchain?.totalTransactions || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Failed Validations:</span>
                        <span className="text-sm font-medium text-red-600">
                          {complianceMetrics.blockchain?.failedValidations || 0}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-muted-foreground">Network healthy</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Loading compliance metrics...</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity & Actions */}
          <div className="space-y-6">
            {/* Export Options */}
            <Card data-testid="card-export-options">
              <CardHeader>
                <CardTitle className="text-lg">Export Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-export-compliance">
                    <FileText className="w-4 h-4 mr-2" />
                    Compliance Report (PDF)
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-export-analytics">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Analytics Dashboard (Excel)
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-export-traceability">
                    <MapPin className="w-4 h-4 mr-2" />
                    Traceability Audit (CSV)
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-export-blockchain">
                    <Shield className="w-4 h-4 mr-2" />
                    Blockchain Ledger (JSON)
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* System Health */}
            <Card data-testid="card-system-health">
              <CardHeader>
                <CardTitle className="text-lg">System Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Database Status</span>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-green-600">Online</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">API Services</span>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-green-600">Operational</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">QR Scanner</span>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-green-600">Active</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">GPS Services</span>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-green-600">Available</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Collections Summary */}
            {recentCollections && recentCollections.length > 0 && (
              <Card data-testid="card-recent-collections-summary">
                <CardHeader>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentCollections.slice(0, 5).map((collection: any, index: number) => (
                      <div key={collection.id} className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <Package className="text-primary w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">
                            {collection.batchId}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(collection.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge 
                          variant={collection.isWithinGeofence ? "default" : "destructive"}
                          className="text-xs"
                          data-testid={`badge-collection-status-${index}`}
                        >
                          {collection.isWithinGeofence ? "✓" : "✗"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Detailed Analytics Section */}
        <Card className="mt-8" data-testid="card-detailed-analytics">
          <CardHeader>
            <CardTitle>Detailed Performance Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Collection Performance */}
              <div>
                <h4 className="font-medium text-foreground mb-4">Collection Performance</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Average Daily Collections:</span>
                    <span className="text-sm font-medium">12.3</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Peak Collection Time:</span>
                    <span className="text-sm font-medium">8:00 AM - 10:00 AM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Most Collected Species:</span>
                    <span className="text-sm font-medium">Ashwagandha (42%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Average GPS Accuracy:</span>
                    <span className="text-sm font-medium">±3.2m</span>
                  </div>
                </div>
              </div>

              {/* Quality Metrics */}
              <div>
                <h4 className="font-medium text-foreground mb-4">Quality Metrics</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Lab Test Success Rate:</span>
                    <span className="text-sm font-medium text-green-600">97.3%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Average Processing Time:</span>
                    <span className="text-sm font-medium">2.4 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Contamination Rate:</span>
                    <span className="text-sm font-medium text-green-600">0.02%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Certificate Issuance:</span>
                    <span className="text-sm font-medium">100%</span>
                  </div>
                </div>
              </div>

              {/* Consumer Engagement */}
              <div>
                <h4 className="font-medium text-foreground mb-4">Consumer Engagement</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Unique Scans Today:</span>
                    <span className="text-sm font-medium">{dashboardStats?.qrScansToday || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Repeat Scan Rate:</span>
                    <span className="text-sm font-medium">23%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Peak Scan Time:</span>
                    <span className="text-sm font-medium">2:00 PM - 6:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Mobile Scans:</span>
                    <span className="text-sm font-medium">89%</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
