import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { DashboardStats, ComplianceMetrics, CollectionEvent } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Leaf, 
  Package, 
  QrCode, 
  Shield, 
  TrendingUp, 
  MapPin,
  Users,
  Activity
} from "lucide-react";
import { Link } from "wouter";
import DashboardSlider from "@/components/DashboardSlider";

export default function Home() {
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: complianceMetrics } = useQuery<ComplianceMetrics>({
    queryKey: ["/api/compliance/metrics"],
  });

  const { data: recentCollections } = useQuery<CollectionEvent[]>({
    queryKey: ["/api/collection"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <DashboardSlider/>
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground" data-testid="text-dashboard-title">
                Supply Chain Dashboard
              </h2>
              <p className="text-muted-foreground">
                Welcome back, {user?.firstName || 'User'}! Real-time monitoring of Ayurvedic herb traceability
              </p>
            </div>
            <div className="flex items-center space-x-2 mt-4 sm:mt-0">
              <span className="text-sm text-muted-foreground">Odisha Botanical Garden</span>
              <Badge variant="outline" className="bg-green-100 text-green-800" data-testid="badge-location">
                <MapPin className="w-3 h-3 mr-1" />
                20.2540° N, 85.8281° E
              </Badge>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card data-testid="card-total-collections">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Collections</p>
                    <p className="text-2xl font-bold text-foreground">
                      {stats?.totalCollections || 0}
                    </p>
                  </div>
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <Leaf className="text-primary w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-3 h-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">12% from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-active-batches">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Batches</p>
                    <p className="text-2xl font-bold text-foreground">
                      {stats?.activeBatches || 0}
                    </p>
                  </div>
                  <div className="bg-secondary/10 p-3 rounded-lg">
                    <Package className="text-secondary w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center mt-2">
                  <span className="text-xs text-muted-foreground">Processing pipeline</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-qr-scans">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">QR Scans Today</p>
                    <p className="text-2xl font-bold text-foreground">
                      {stats?.qrScansToday || 0}
                    </p>
                  </div>
                  <div className="bg-accent/10 p-3 rounded-lg">
                    <QrCode className="text-accent w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-3 h-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">8% from yesterday</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-compliance-rate">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Compliance Rate</p>
                    <p className="text-2xl font-bold text-foreground">
                      {stats?.complianceRate || 0}%
                    </p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-lg">
                    <Shield className="text-green-600 w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center mt-2">
                  <span className="text-xs text-green-600">All validations passed</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <Card data-testid="card-quick-actions">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {user?.role === 'collector' && (
                    <Link href="/collection">
                      <Button className="w-full h-20 flex-col gap-2" data-testid="button-new-collection">
                        <Leaf className="w-6 h-6" />
                        Record New Collection
                      </Button>
                    </Link>
                  )}
                  
                  {user?.role === 'lab_technician' && (
                    <Link href="/processing">
                      <Button variant="outline" className="w-full h-20 flex-col gap-2" data-testid="button-lab-tests">
                        <Shield className="w-6 h-6" />
                        Record Lab Tests
                      </Button>
                    </Link>
                  )}

                  <Link href="/consumer">
                    <Button variant="outline" className="w-full h-20 flex-col gap-2" data-testid="button-scan-qr">
                      <QrCode className="w-6 h-6" />
                      Scan QR Code
                    </Button>
                  </Link>

                  <Link href="/reports">
                    <Button variant="outline" className="w-full h-20 flex-col gap-2" data-testid="button-view-reports">
                      <TrendingUp className="w-6 h-6" />
                      View Reports
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Recent Collections */}
            {recentCollections && recentCollections.length > 0 && (
              <Card className="mt-6" data-testid="card-recent-collections">
                <CardHeader>
                  <CardTitle>Recent Collection Events</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentCollections.slice(0, 5).map((collection: any) => (
                      <div key={collection.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="bg-primary/10 p-2 rounded-lg">
                            <Leaf className="text-primary w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{collection.batchId}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(collection.timestamp).toLocaleDateString()} • 
                              Grade {collection.qualityGrade} • {collection.quantity}kg
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            variant={collection.isWithinGeofence ? "default" : "destructive"}
                            className="text-xs"
                          >
                            {collection.isWithinGeofence ? "Verified" : "Out of bounds"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* System Status */}
            <Card data-testid="card-system-status">
              <CardHeader>
                <CardTitle className="text-lg">System Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Blockchain Network</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-green-600">Healthy</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">GPS Services</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-green-600">Active</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">QR Generator</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-green-600">Online</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Compliance Overview */}
            {complianceMetrics && (
              <Card data-testid="card-compliance-overview">
                <CardHeader>
                  <CardTitle className="text-lg">Compliance Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Geo-fencing</span>
                        <span className="font-medium">{complianceMetrics.geoCompliance.rate}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${complianceMetrics.geoCompliance.rate}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="text-xs text-muted-foreground">Grade A</p>
                        <p className="text-sm font-medium text-green-600">{complianceMetrics.qualityDistribution.A}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Grade B</p>
                        <p className="text-sm font-medium text-blue-600">{complianceMetrics.qualityDistribution.B}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Grade C</p>
                        <p className="text-sm font-medium text-yellow-600">{complianceMetrics.qualityDistribution.C}%</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Active Users */}
            <Card data-testid="card-active-users">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Your Role
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Users className="text-primary w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {user?.role?.replace('_', ' ')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
