export interface GpsCoordinates {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy: number;
  timestamp: Date;
}

export interface GeofenceArea {
  name: string;
  centerLat: number;
  centerLng: number;
  radius: number; // in meters
  type: 'circle' | 'polygon';
  coordinates?: Array<{ lat: number; lng: number }>; // for polygon geofences
}

// Odisha Botanical Garden geofence definition
export const BOTANICAL_GARDEN_GEOFENCE: GeofenceArea = {
  name: 'Odisha Botanical Garden',
  centerLat: 20.2540,
  centerLng: 85.8281,
  radius: 1000, // 1km radius
  type: 'circle'
};

export class GeoUtils {
  /**
   * Calculate distance between two GPS coordinates using Haversine formula
   */
  static calculateDistance(
    lat1: number, 
    lng1: number, 
    lat2: number, 
    lng2: number
  ): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lng2 - lng1) * Math.PI) / 180;

    const a = 
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Check if coordinates are within a circular geofence
   */
  static isWithinCircularGeofence(
    lat: number, 
    lng: number, 
    geofence: GeofenceArea
  ): boolean {
    if (geofence.type !== 'circle') return false;
    
    const distance = this.calculateDistance(
      lat, lng, 
      geofence.centerLat, geofence.centerLng
    );
    
    return distance <= geofence.radius;
  }

  /**
   * Check if coordinates are within the Odisha Botanical Garden geofence
   */
  static isWithinBotanicalGarden(lat: number, lng: number): boolean {
    return this.isWithinCircularGeofence(lat, lng, BOTANICAL_GARDEN_GEOFENCE);
  }

  /**
   * Get current GPS location
   */
  static getCurrentLocation(): Promise<GpsCoordinates> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            altitude: position.coords.altitude || undefined,
            accuracy: position.coords.accuracy,
            timestamp: new Date(position.timestamp),
          });
        },
        (error) => {
          let message = 'Unknown geolocation error';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              message = 'Geolocation permission denied by user';
              break;
            case error.POSITION_UNAVAILABLE:
              message = 'Location information unavailable';
              break;
            case error.TIMEOUT:
              message = 'Location request timed out';
              break;
          }
          reject(new Error(message));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // Cache for 5 minutes
        }
      );
    });
  }

  /**
   * Watch GPS location changes
   */
  static watchLocation(
    callback: (coords: GpsCoordinates) => void,
    errorCallback?: (error: Error) => void
  ): number {
    if (!navigator.geolocation) {
      if (errorCallback) {
        errorCallback(new Error('Geolocation is not supported'));
      }
      return -1;
    }

    return navigator.geolocation.watchPosition(
      (position) => {
        callback({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          altitude: position.coords.altitude || undefined,
          accuracy: position.coords.accuracy,
          timestamp: new Date(position.timestamp),
        });
      },
      (error) => {
        if (errorCallback) {
          let message = 'Unknown geolocation error';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              message = 'Geolocation permission denied';
              break;
            case error.POSITION_UNAVAILABLE:
              message = 'Location information unavailable';
              break;
            case error.TIMEOUT:
              message = 'Location request timed out';
              break;
          }
          errorCallback(new Error(message));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  }

  /**
   * Stop watching location
   */
  static clearWatch(watchId: number): void {
    navigator.geolocation.clearWatch(watchId);
  }

  /**
   * Format coordinates for display
   */
  static formatCoordinates(lat: number, lng: number, precision = 6): string {
    return `${lat.toFixed(precision)}°, ${lng.toFixed(precision)}°`;
  }

  /**
   * Convert coordinates to different formats
   */
  static convertToDecimalMinutes(decimal: number): { degrees: number; minutes: number } {
    const degrees = Math.floor(Math.abs(decimal));
    const minutes = (Math.abs(decimal) - degrees) * 60;
    
    return {
      degrees: decimal < 0 ? -degrees : degrees,
      minutes
    };
  }

  /**
   * Generate Google Maps URL for coordinates
   */
  static getGoogleMapsUrl(lat: number, lng: number): string {
    return `https://www.google.com/maps?q=${lat},${lng}`;
  }

  /**
   * Generate directions URL to coordinates
   */
  static getDirectionsUrl(lat: number, lng: number): string {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }

  /**
   * Validate GPS accuracy
   */
  static isAccuracyAcceptable(accuracy: number, threshold = 10): boolean {
    return accuracy <= threshold; // accuracy in meters
  }

  /**
   * Get geofence status with detailed information
   */
  static getGeofenceStatus(lat: number, lng: number) {
    const isWithin = this.isWithinBotanicalGarden(lat, lng);
    const distance = this.calculateDistance(
      lat, lng,
      BOTANICAL_GARDEN_GEOFENCE.centerLat,
      BOTANICAL_GARDEN_GEOFENCE.centerLng
    );

    return {
      isWithinGeofence: isWithin,
      distance: Math.round(distance),
      geofenceName: BOTANICAL_GARDEN_GEOFENCE.name,
      coordinates: this.formatCoordinates(lat, lng),
      status: isWithin ? 'valid' : 'out_of_bounds',
      message: isWithin 
        ? 'Collection location is within authorized boundaries'
        : `Collection location is ${Math.round(distance)}m outside authorized boundaries`
    };
  }
}

export const getCurrentLocation = () => GeoUtils.getCurrentLocation();
export const isWithinBotanicalGarden = (lat: number, lng: number) => 
  GeoUtils.isWithinBotanicalGarden(lat, lng);
export const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) =>
  GeoUtils.calculateDistance(lat1, lng1, lat2, lng2);
export const formatCoordinates = (lat: number, lng: number, precision?: number) =>
  GeoUtils.formatCoordinates(lat, lng, precision);
