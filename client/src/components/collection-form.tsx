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
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Camera, Download, Shield, X, Upload } from "lucide-react";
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
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Handle photo upload
  const handlePhotoUpload = async (files: FileList) => {
    if (!files.length) return;

    setIsUploading(true);
    
    try {
      const formData = new FormData();
      const maxPhotos = 10 - photos.length;
      const filesToUpload = Array.from(files).slice(0, maxPhotos);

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
    } catch (error) {
      console.error('Photo upload error:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload photos. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Remove photo
  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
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

  const onSubmit = (data: CollectionFormData) => {
    if (!currentLocation) {
      toast({
        title: "GPS Required",
        description: "Please enable GPS location before recording collection.",
        variant: "destructive",
      });
      return;
    }
    createCollectionMutation.mutate(data);
  };

  return (
    <Form {...form}>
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
          {photos.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {photos.map((photo, index) => (
                <div key={index} className="relative group">
                  <img
                    src={photo}
                    alt={`Collection photo ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-border"
                    data-testid={`img-photo-${index}`}
                  />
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
            </div>
          )}
        </div>

        <div className="flex items-center space-x-4 pt-4">
          <Button 
            type="submit" 
            disabled={createCollectionMutation.isPending || !currentLocation}
            data-testid="button-submit-collection"
          >
            <Shield className="w-4 h-4 mr-2" />
            {createCollectionMutation.isPending ? "Recording..." : "Record to Blockchain"}
          </Button>
          
          <Button 
            type="button" 
            variant="outline"
            data-testid="button-offline-sync"
          >
            <Download className="w-4 h-4 mr-2" />
            Offline Sync
          </Button>
        </div>
      </form>
    </Form>
  );
}
