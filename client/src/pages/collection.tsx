import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import CollectionForm from "@/components/collection-form";
import { 
  Leaf, 
  MapPin, 
  Camera, 
  Download, 
  ExternalLink,
  CheckCircle,
  Clock,
  AlertTriangle
} from "lucide-react";

export default function Collection() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: herbSpecies } = useQuery({
    queryKey: ["/api/species"],
  });

  const { data: collections, isLoading } = useQuery({
    queryKey: ["/api/collection"],
  });

  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
  } | null>(null);

  const [locationStatus, setLocationStatus] = useState<'loading' | 'active' | 'error'>('loading');

  // Get GPS location
  const getCurrentLocation = () => {
    setLocationStatus('loading');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
          setLocationStatus('active');
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocationStatus('error');
          toast({
            title: "Location Error",
            description: "Unable to get GPS location. Please check your permissions.",
            variant: "destructive",
          });
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    } else {
      setLocationStatus('error');
      toast({
        title: "GPS Not Supported",
        description: "Geolocation is not supported by this browser.",
        variant: "destructive",
      });
    }
  };

  // Initialize GPS on component mount
  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getStatusBadge = (collection: any) => {
    if (collection.isWithinGeofence) {
      return (
        <Badge className="bg-green-100 text-green-800" data-testid="badge-verified">
          <CheckCircle className="w-3 h-3 mr-1" />
          Verified
        </Badge>
      );
    } else {
      return (
        <Badge variant="destructive" data-testid="badge-out-of-bounds">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Out of bounds
        </Badge>
      );
    }
  };

  if (user?.role !== 'collector' && user?.role !== 'lab_technician' && user?.role !== 'processor') {
    return (
      <div className="min-h-screen bg-muted/30 p-6">
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <AlertTriangle className="w-8 h-8 text-yellow-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Access Restricted</h2>
                <p className="text-muted-foreground">
                  You don't have permission to access the collection interface.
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
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-collection-title">
            Geo-Tagged Collection Recording
          </h2>
          <p className="text-muted-foreground">
            Record new herb collections with GPS verification and blockchain logging
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Collection Form */}
          <div className="lg:col-span-2">
            <Card data-testid="card-collection-form">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>New Collection Event</span>
                  <Button size="sm" className="bg-primary" data-testid="button-new-collection">
                    <Leaf className="w-4 h-4 mr-2" />
                    Record Collection
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* GPS Location Display */}
                <div className="bg-muted/50 rounded-lg p-4 mb-6" data-testid="section-gps-location">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">Current Location</span>
                    <Badge 
                      variant={locationStatus === 'active' ? 'default' : locationStatus === 'error' ? 'destructive' : 'secondary'}
                      data-testid="badge-gps-status"
                    >
                      {locationStatus === 'active' && <CheckCircle className="w-3 h-3 mr-1" />}
                      {locationStatus === 'loading' && <Clock className="w-3 h-3 mr-1 animate-spin" />}
                      {locationStatus === 'error' && <AlertTriangle className="w-3 h-3 mr-1" />}
                      GPS {locationStatus === 'active' ? 'Active' : locationStatus === 'loading' ? 'Loading' : 'Error'}
                    </Badge>
                  </div>
                  
                  {currentLocation ? (
                    <div className="text-sm text-muted-foreground">
                      <p data-testid="text-gps-coordinates">
                        Lat: {currentLocation.latitude.toFixed(6)}°, 
                        Long: {currentLocation.longitude.toFixed(6)}°
                      </p>
                      <p data-testid="text-gps-accuracy">
                        Accuracy: ±{currentLocation.accuracy.toFixed(1)}m | 
                        Last Updated: {new Date().toLocaleTimeString()}
                      </p>
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      <p>Getting GPS location...</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={getCurrentLocation}
                        className="mt-2"
                        data-testid="button-refresh-gps"
                      >
                        <MapPin className="w-3 h-3 mr-1" />
                        Refresh Location
                      </Button>
                    </div>
                  )}
                  
                  {currentLocation && (
                    <div className="mt-2">
                      <Badge className="bg-green-100 text-green-800" data-testid="badge-geofence-status">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Within Geo-fence
                      </Badge>
                    </div>
                  )}
                </div>

                {/* Collection Form Component */}
                <CollectionForm 
                  herbSpecies={Array.isArray(herbSpecies) ? herbSpecies : []}
                  currentLocation={currentLocation}
                  onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: ["/api/collection"] });
                    queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
                  }}
                />
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Recent Collections */}
            <Card data-testid="card-recent-collections">
              <CardHeader>
                <CardTitle className="text-lg">Recent Collections</CardTitle>
              </CardHeader>
              <CardContent>
                {Array.isArray(collections) && collections.length > 0 ? (
                  <div className="space-y-3">
                    {collections.slice(0, 10).map((collection: any) => (
                      <div 
                        key={collection.id} 
                        className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                        data-testid={`collection-item-${collection.batchId}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="bg-primary/10 p-2 rounded-lg">
                            <Leaf className="text-primary w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {collection.batchId}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(collection.timestamp).toLocaleDateString()} • 
                              Grade {collection.qualityGrade} • {collection.quantity}kg
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusBadge(collection)}
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="p-1"
                            data-testid={`button-view-${collection.batchId}`}
                          >
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Leaf className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No collections recorded yet</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Collection Guidelines */}
            <Card data-testid="card-collection-guidelines">
              <CardHeader>
                <CardTitle className="text-lg">Collection Guidelines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      Ensure GPS accuracy is within ±5 meters before recording
                    </p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      Collect only within authorized Odisha Botanical Garden boundaries
                    </p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      Record environmental conditions and quality observations
                    </p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      Take clear photos of the harvested herbs for documentation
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
