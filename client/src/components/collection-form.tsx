import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import { offlineDB, fileToBlob, blobToDataUrl } from "@/lib/offline";
import { Camera, Download, Shield, X, Upload, Wifi, WifiOff, Clock, AlertCircle } from "lucide-react";
import { frontendCollectionEventSchema } from "@shared/schema";

type CollectionFormData = z.infer<typeof frontendCollectionEventSchema>;

interface CollectionFormProps {
  herbSpecies: any[];
  currentLocation: {
    latitude: number;
    longitude: number;
    accuracy: number;
  } | null;
  onSuccess?: () => void;
}

export default function CollectionForm({ herbSpecies, currentLocation, onSuccess }: CollectionFormProps) {
  const { toast } = useToast();
  const [photos, setPhotos] = useState<string[]>([]);
  const [offlinePhotos, setOfflinePhotos] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmittingOffline, setIsSubmittingOffline] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Offline sync functionality
  const {
    isOnline,
    saveCollectionOffline,
    hasPendingData,
    pendingCount,
    isSyncing
  } = useOfflineSync({
    autoSync: true,
    enableNotifications: true
  });

  const form = useForm<CollectionFormData>({
    resolver: zodResolver(frontendCollectionEventSchema),
    defaultValues: {
      speciesId: "",
      latitude: currentLocation?.latitude.toString() || "",
      longitude: currentLocation?.longitude.toString() || "",
      altitude: "",
      gpsAccuracy: currentLocation?.accuracy.toString() || "",
      quantity: "",
      qualityGrade: "A",
      collectionNotes: "",
      environmentalConditions: {
        temperature: "",
        humidity: "",
        weather: "",
      },
    },
  });

  // Update form when location changes
  useEffect(() => {
    if (currentLocation) {
      form.setValue("latitude", currentLocation.latitude.toString());
      form.setValue("longitude", currentLocation.longitude.toString());
      form.setValue("gpsAccuracy", currentLocation.accuracy.toString());
    }
  }, [currentLocation, form]);

  // Image compression helper
  const compressImage = (file: File, maxWidth: number = 1200, quality: number = 0.8): Promise<Blob> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(resolve, 'image/jpeg', quality);
      };
      
      img.src = URL.createObjectURL(file);
    });
  };

  // Handle photo upload (enhanced for offline support)
  const handlePhotoUpload = async (files: FileList) => {
    if (!files.length) return;

    setIsUploading(true);
    
    try {
      const maxPhotos = 10 - (photos.length + offlinePhotos.length);
      const filesToUpload = Array.from(files).slice(0, maxPhotos);

      if (isOnline) {
        // Online: Upload to server immediately
        const formData = new FormData();
        
        for (const file of filesToUpload) {
          if (file.size > 5 * 1024 * 1024) {
            // Compress large images
            const compressedBlob = await compressImage(file);
            const compressedFile = new File([compressedBlob!], file.name, { type: 'image/jpeg' });
            formData.append('photos', compressedFile);
          } else {
            formData.append('photos', file);
          }
        }

        const response = await fetch('/api/upload/photos', {
          method: 'POST',
          body: formData,
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Upload failed');
        }

        const result = await response.json();
        setPhotos(prev => [...prev, ...result.photos]);
        
        toast({
          title: "Photos Uploaded",
          description: `${result.count} photo(s) uploaded successfully.`,
        });
      } else {
        // Offline: Store photos locally for later upload
        const processedFiles: File[] = [];
        
        for (const file of filesToUpload) {
          if (file.size > 5 * 1024 * 1024) {
            // Compress large images
            const compressedBlob = await compressImage(file);
            const compressedFile = new File([compressedBlob!], file.name, { type: 'image/jpeg' });
            processedFiles.push(compressedFile);
          } else {
            processedFiles.push(file);
          }
        }

        // Store files for offline processing
        setOfflinePhotos(prev => [...prev, ...processedFiles]);
        
        // Save photos to IndexedDB for persistence
        for (const file of processedFiles) {
          const blob = await fileToBlob(file);
          await offlineDB.savePhoto(blob, file.name);
        }
        
        toast({
          title: "Photos Saved Offline",
          description: `${processedFiles.length} photo(s) saved. Will upload when online.`,
          variant: "secondary",
        });
      }
    } catch (error) {
      console.error('Photo upload error:', error);
      toast({
        title: "Photo Processing Failed",
        description: "Failed to process photos. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Remove photo (enhanced for offline support)
  const removePhoto = (index: number) => {
    const totalOnlinePhotos = photos.length;
    
    if (index < totalOnlinePhotos) {
      // Remove online photo
      setPhotos(prev => prev.filter((_, i) => i !== index));
    } else {
      // Remove offline photo
      const offlineIndex = index - totalOnlinePhotos;
      setOfflinePhotos(prev => prev.filter((_, i) => i !== offlineIndex));
    }
  };

  // Handle file input change
  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      handlePhotoUpload(files);
    }
  };

  const createCollectionMutation = useMutation({
    mutationFn: async (data: CollectionFormData) => {
      const response = await apiRequest("POST", "/api/collection", {
        ...data,
        latitude: parseFloat(data.latitude),
        longitude: parseFloat(data.longitude),
        altitude: data.altitude ? parseFloat(data.altitude) : null,
        gpsAccuracy: data.gpsAccuracy ? parseFloat(data.gpsAccuracy) : null,
        quantity: parseFloat(data.quantity),
        photos,
        environmentalConditions: data.environmentalConditions,
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Collection Recorded",
        description: `Collection event ${data.batchId} has been recorded to the blockchain.`,
      });
      form.reset();
      setPhotos([]);
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to record collection event. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Enhanced submission logic for online/offline
  const handleOfflineSubmit = async (data: CollectionFormData) => {
    if (!currentLocation) {
      toast({
        title: "GPS Required",
        description: "Please enable GPS location before recording collection.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmittingOffline(true);
    
    try {
      // Convert offline photos to data URLs for storage
      const offlinePhotoUrls: string[] = [];
      for (const file of offlinePhotos) {
        const blob = await fileToBlob(file);
        const dataUrl = await blobToDataUrl(blob);
        offlinePhotoUrls.push(dataUrl);
      }

      // Prepare collection data for offline storage
      const collectionData = {
        ...data,
        latitude: parseFloat(data.latitude),
        longitude: parseFloat(data.longitude),
        altitude: data.altitude ? parseFloat(data.altitude) : null,
        gpsAccuracy: data.gpsAccuracy ? parseFloat(data.gpsAccuracy) : null,
        quantity: parseFloat(data.quantity),
        photos: [...photos, ...offlinePhotoUrls],
        environmentalConditions: data.environmentalConditions,
      };

      // Save to offline storage
      await saveCollectionOffline(collectionData);
      
      // Reset form
      form.reset();
      setPhotos([]);
      setOfflinePhotos([]);
      
      if (onSuccess) onSuccess();

    } catch (error) {
      console.error('Offline submission error:', error);
      toast({
        title: "Save Failed",
        description: "Failed to save collection offline. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingOffline(false);
    }
  };

  const onSubmit = (data: CollectionFormData) => {
    if (!currentLocation) {
      toast({
        title: "GPS Required",
        description: "Please enable GPS location before recording collection.",
        variant: "destructive",
      });
      return;
    }

    if (isOnline) {
      // Online submission - use existing mutation
      createCollectionMutation.mutate(data);
    } else {
      // Offline submission - save locally
      handleOfflineSubmit(data);
    }
  };

  return (
    <Form {...form}>
      {/* Offline Status Indicator */}
      {!isOnline && (
        <Alert className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/50">
          <WifiOff className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-700 dark:text-orange-300">
            Working offline. Your collection will be saved locally and synced when connection returns.
            {hasPendingData && (
              <span className="block text-sm mt-1">
                {pendingCount} item(s) pending sync
              </span>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Sync Status Indicator */}
      {isOnline && isSyncing && (
        <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/50">
          <Clock className="h-4 w-4 text-blue-600 animate-pulse" />
          <AlertDescription className="text-blue-700 dark:text-blue-300">
            Syncing pending data in background...
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-collection">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="speciesId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Herb Species</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-species">
                      <SelectValue placeholder="Select herb species" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {herbSpecies.map((species) => (
                      <SelectItem key={species.id} value={species.id}>
                        {species.scientificName} ({species.commonName})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="qualityGrade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quality Grade</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-quality-grade">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="A">Grade A - Premium</SelectItem>
                    <SelectItem value="B">Grade B - Standard</SelectItem>
                    <SelectItem value="C">Grade C - Commercial</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity (kg)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.001" 
                    placeholder="0.000" 
                    {...field} 
                    data-testid="input-quantity"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="altitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Altitude (m) <span className="text-muted-foreground">(Optional)</span></FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.1" 
                    placeholder="Sea level" 
                    {...field} 
                    data-testid="input-altitude"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* GPS Coordinates (read-only) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="latitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Latitude</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    readOnly 
                    className="bg-muted/50" 
                    data-testid="input-latitude"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="longitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Longitude</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    readOnly 
                    className="bg-muted/50" 
                    data-testid="input-longitude"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Environmental Conditions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="environmentalConditions.temperature"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Temperature (°C) <span className="text-muted-foreground">(Optional)</span></FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.1" 
                    placeholder="25.0" 
                    {...field} 
                    data-testid="input-temperature"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="environmentalConditions.humidity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Humidity (%) <span className="text-muted-foreground">(Optional)</span></FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="1" 
                    placeholder="60" 
                    {...field} 
                    data-testid="input-humidity"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="environmentalConditions.weather"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Weather <span className="text-muted-foreground">(Optional)</span></FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Sunny, Cloudy, etc." 
                    {...field} 
                    data-testid="input-weather"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="collectionNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Collection Notes <span className="text-muted-foreground">(Optional)</span></FormLabel>
              <FormControl>
                <Textarea 
                  rows={3} 
                  placeholder="Environmental conditions, harvesting method, observations..." 
                  {...field} 
                  data-testid="textarea-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Photo Upload Section */}
        <div className="space-y-4">
          <Label>Photos <span className="text-muted-foreground">(Optional - up to 10 photos)</span></Label>
          
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            onChange={handleFileInputChange}
            className="hidden"
            data-testid="input-photo-upload"
          />
          
          {/* Upload button */}
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || photos.length >= 10}
            data-testid="button-add-photos"
            className="w-full"
          >
            {isUploading ? (
              <>
                <Upload className="w-4 h-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Camera className="w-4 h-4 mr-2" />
                Take/Upload Photos ({photos.length}/10)
              </>
            )}
          </Button>

          {/* Photo Preview Grid */}
          {(photos.length > 0 || offlinePhotos.length > 0) && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {/* Online Photos */}
              {photos.map((photo, index) => (
                <div key={`online-${index}`} className="relative group">
                  <img
                    src={photo}
                    alt={`Collection photo ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-border"
                    data-testid={`img-photo-${index}`}
                  />
                  <Badge 
                    variant="secondary" 
                    className="absolute top-1 left-1 text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  >
                    <Wifi className="w-3 h-3 mr-1" />
                    Uploaded
                  </Badge>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removePhoto(index)}
                    className="absolute top-2 right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    data-testid={`button-remove-photo-${index}`}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
              
              {/* Offline Photos */}
              {offlinePhotos.map((file, index) => {
                const globalIndex = photos.length + index;
                return (
                  <div key={`offline-${index}`} className="relative group">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Offline photo ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border border-border"
                      data-testid={`img-photo-${globalIndex}`}
                    />
                    <Badge 
                      variant="secondary" 
                      className="absolute top-1 left-1 text-xs bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
                    >
                      <WifiOff className="w-3 h-3 mr-1" />
                      Pending
                    </Badge>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => removePhoto(globalIndex)}
                      className="absolute top-2 right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`button-remove-photo-${globalIndex}`}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center space-x-4 pt-4">
          <Button 
            type="submit" 
            disabled={(createCollectionMutation.isPending || isSubmittingOffline) || !currentLocation}
            data-testid="button-submit-collection"
            className={cn(
              isOnline 
                ? "bg-primary hover:bg-primary/90" 
                : "bg-orange-600 hover:bg-orange-700"
            )}
          >
            <Shield className="w-4 h-4 mr-2" />
            {createCollectionMutation.isPending || isSubmittingOffline 
              ? isOnline ? "Recording..." : "Saving Offline..." 
              : isOnline ? "Record to Blockchain" : "Save Offline"
            }
          </Button>
          
          {isOnline && hasPendingData && (
            <Button 
              type="button" 
              variant="outline"
              disabled={isSyncing}
              onClick={() => {
                // This button will be handled by the navigation sync controls
                toast({
                  title: "Use Navigation Sync",
                  description: "Use the sync button in the navigation bar to manually sync pending data.",
                  variant: "secondary",
                });
              }}
              data-testid="button-offline-sync"
            >
              {isSyncing ? (
                <>
                  <Upload className="w-4 h-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  {pendingCount} Pending
                </>
              )}
            </Button>
          )}
          
          {!isOnline && (
            <div className="flex items-center space-x-2 text-sm text-orange-600 dark:text-orange-400">
              <WifiOff className="w-4 h-4" />
              <span>Working Offline</span>
            </div>
          )}
        </div>
      </form>
    </Form>
  );
}
