import { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, ExternalLink, Navigation } from "lucide-react";

interface LocationMapProps {
  latitude?: string | number;
  longitude?: string | number;
  isWithinGeofence?: boolean;
  showControls?: boolean;
}

// Odisha Botanical Garden coordinates
const BOTANICAL_GARDEN_LAT = 20.2540;
const BOTANICAL_GARDEN_LNG = 85.8281;

export default function LocationMap({ 
  latitude, 
  longitude, 
  isWithinGeofence = false,
  showControls = true 
}: LocationMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  const lat = latitude ? parseFloat(latitude.toString()) : BOTANICAL_GARDEN_LAT;
  const lng = longitude ? parseFloat(longitude.toString()) : BOTANICAL_GARDEN_LNG;

  useEffect(() => {
    // In a real implementation, you would integrate with Google Maps, Leaflet, or OpenStreetMap
    // For this demo, we'll create a visual representation
    initializeMap();
  }, [lat, lng]);

  const initializeMap = () => {
    if (!mapRef.current) return;

    // Clear existing content
    mapRef.current.innerHTML = '';

    // Create a visual map representation
    const mapContainer = document.createElement('div');
    mapContainer.className = 'relative w-full h-full bg-green-50 rounded-lg overflow-hidden';
    mapContainer.style.backgroundImage = `
      radial-gradient(circle at 30% 40%, rgba(34, 197, 94, 0.2) 0%, transparent 50%),
      radial-gradient(circle at 70% 60%, rgba(34, 197, 94, 0.3) 0%, transparent 50%),
      linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(22, 163, 74, 0.1) 100%)
    `;

    // Add botanical garden outline
    const gardenArea = document.createElement('div');
    gardenArea.className = 'absolute inset-4 border-2 border-green-400 border-dashed rounded-lg bg-green-100/50';
    mapContainer.appendChild(gardenArea);

    // Add collection point marker
    const marker = document.createElement('div');
    marker.className = `absolute w-6 h-6 -ml-3 -mt-3 rounded-full border-2 border-white shadow-lg flex items-center justify-center transform transition-all duration-300 ${
      isWithinGeofence 
        ? 'bg-green-500 animate-pulse' 
        : 'bg-red-500'
    }`;
    
    // Position marker based on coordinates
    const relativeX = 50 + (lng - BOTANICAL_GARDEN_LNG) * 1000; // Scale factor for demo
    const relativeY = 50 - (lat - BOTANICAL_GARDEN_LAT) * 1000; // Scale factor for demo
    
    marker.style.left = `${Math.max(10, Math.min(90, relativeX))}%`;
    marker.style.top = `${Math.max(10, Math.min(90, relativeY))}%`;
    
    const markerIcon = document.createElement('div');
    markerIcon.innerHTML = '📍';
    markerIcon.className = 'text-xs';
    marker.appendChild(markerIcon);
    
    mapContainer.appendChild(marker);

    // Add coordinate display
    const coordDisplay = document.createElement('div');
    coordDisplay.className = 'absolute top-4 left-4 bg-white rounded-lg p-3 shadow-lg text-xs';
    coordDisplay.innerHTML = `
      <div class="flex items-center space-x-2 mb-2">
        <div class="w-3 h-3 ${isWithinGeofence ? 'bg-green-500' : 'bg-red-500'} rounded-full"></div>
        <span class="font-medium">${isWithinGeofence ? 'Collection Point' : 'Out of Bounds'}</span>
      </div>
      <div class="text-gray-600">
        <div>Lat: ${lat.toFixed(6)}°</div>
        <div>Lng: ${lng.toFixed(6)}°</div>
      </div>
    `;
    mapContainer.appendChild(coordDisplay);

    // Add garden label
    const gardenLabel = document.createElement('div');
    gardenLabel.className = 'absolute bottom-4 right-4 bg-white rounded-lg p-2 shadow-lg text-xs font-medium text-green-800';
    gardenLabel.textContent = 'Odisha Botanical Garden';
    mapContainer.appendChild(gardenLabel);

    // Add scale indicator
    const scale = document.createElement('div');
    scale.className = 'absolute bottom-4 left-4 bg-white rounded-lg p-2 shadow-lg text-xs';
    scale.innerHTML = `
      <div class="flex items-center space-x-2">
        <div class="w-8 h-0.5 bg-gray-400"></div>
        <span class="text-gray-600">100m</span>
      </div>
    `;
    mapContainer.appendChild(scale);

    mapRef.current.appendChild(mapContainer);
  };

  const openInMaps = () => {
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, '_blank');
  };

  const getDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4" data-testid="location-map">
      <div 
        ref={mapRef} 
        className="w-full bg-muted/50 rounded-lg border"
        style={{ height: '300px' }}
        data-testid="map-container"
      />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium" data-testid="text-coordinates">
            {lat.toFixed(6)}°, {lng.toFixed(6)}°
          </span>
          <Badge 
            variant={isWithinGeofence ? "default" : "destructive"}
            data-testid="badge-geofence-status"
          >
            {isWithinGeofence ? "Within Bounds" : "Out of Bounds"}
          </Badge>
        </div>
        
        {showControls && (
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={getDirections}
              data-testid="button-get-directions"
            >
              <Navigation className="w-3 h-3 mr-1" />
              Directions
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={openInMaps}
              data-testid="button-open-maps"
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Open in Maps
            </Button>
          </div>
        )}
      </div>

      <div className="bg-muted/30 rounded-lg p-3 text-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="font-medium">Collection Area Information</span>
          <Badge variant="outline">Authorized Zone</Badge>
        </div>
        <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
          <div>
            <p><strong>Garden:</strong> State Botanical Garden of Odisha</p>
            <p><strong>Location:</strong> Nandankanan, Bhubaneswar</p>
          </div>
          <div>
            <p><strong>Established:</strong> 1964</p>
            <p><strong>Area:</strong> 1,064 acres</p>
          </div>
        </div>
      </div>
    </div>
  );
}
