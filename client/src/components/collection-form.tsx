import { useState, useEffect } from "react";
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
import { Camera, Download, Shield } from "lucide-react";

const collectionSchema = z.object({
  speciesId: z.string().min(1, "Please select a herb species"),
  latitude: z.string().min(1, "GPS latitude is required"),
  longitude: z.string().min(1, "GPS longitude is required"),
  altitude: z.string().optional(),
  gpsAccuracy: z.string().optional(),
  quantity: z.string().min(1, "Quantity is required").refine((val) => parseFloat(val) > 0, "Quantity must be greater than 0"),
  qualityGrade: z.enum(["A", "B", "C"], { required_error: "Please select a quality grade" }),
  collectionNotes: z.string().optional(),
  environmentalConditions: z.object({
    temperature: z.string().optional(),
    humidity: z.string().optional(),
    weather: z.string().optional(),
  }).optional(),
});

type CollectionFormData = z.infer<typeof collectionSchema>;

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

  const form = useForm<CollectionFormData>({
    resolver: zodResolver(collectionSchema),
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
            data-testid="button-add-photos"
          >
            <Camera className="w-4 h-4 mr-2" />
            Add Photos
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
