import { useState, useEffect } from "react";
import { X, MapPin, AlertTriangle, Zap, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { InsertCheckpoint } from "@shared/schema";

interface ReportSheetProps {
  isOpen: boolean;
  onClose: () => void;
  userLocation: [number, number] | null;
}

export function ReportSheet({ isOpen, onClose, userLocation }: ReportSheetProps) {
  const [type, setType] = useState<string>("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [currentLocation, setCurrentLocation] = useState<[number, number] | null>(userLocation);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [customLocation, setCustomLocation] = useState(false);
  const [customLat, setCustomLat] = useState("");
  const [customLng, setCustomLng] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const reportMutation = useMutation({
    mutationFn: async (data: InsertCheckpoint) => {
      const response = await apiRequest("POST", "/api/checkpoints", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checkpoints"] });
      toast({
        title: "Checkpoint reported",
        description: "Thank you for helping keep the community informed!",
      });
      handleClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to report checkpoint. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update current location when userLocation changes
  useEffect(() => {
    if (userLocation && !customLocation) {
      setCurrentLocation(userLocation);
    }
  }, [userLocation, customLocation]);

  const getCurrentLocation = () => {
    setIsLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation: [number, number] = [position.coords.latitude, position.coords.longitude];
          setCurrentLocation(newLocation);
          setIsLoadingLocation(false);
          toast({
            title: "Location updated",
            description: "Using your current location for the checkpoint report.",
          });
        },
        (error) => {
          console.warn('Geolocation failed:', error.message);
          setIsLoadingLocation(false);
          toast({
            title: "Location unavailable",
            description: "Please enter coordinates manually or try again.",
            variant: "destructive",
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      setIsLoadingLocation(false);
      toast({
        title: "Geolocation not supported",
        description: "Please enter coordinates manually.",
        variant: "destructive",
      });
    }
  };

  const handleCustomLocationToggle = () => {
    setCustomLocation(!customLocation);
    if (!customLocation) {
      // Switching to custom mode, populate with current location if available
      if (currentLocation) {
        setCustomLat(currentLocation[0].toString());
        setCustomLng(currentLocation[1].toString());
      }
    } else {
      // Switching back to auto mode
      setCustomLat("");
      setCustomLng("");
      setCurrentLocation(userLocation);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!type) {
      toast({
        title: "Checkpoint type required",
        description: "Please select what type of checkpoint you're reporting.",
        variant: "destructive",
      });
      return;
    }

    let finalLocation = currentLocation;
    
    if (customLocation) {
      const lat = parseFloat(customLat);
      const lng = parseFloat(customLng);
      
      if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        toast({
          title: "Invalid coordinates",
          description: "Please enter valid latitude (-90 to 90) and longitude (-180 to 180).",
          variant: "destructive",
        });
        return;
      }
      
      finalLocation = [lat, lng];
    }

    if (!finalLocation) {
      toast({
        title: "Location required",
        description: "Please provide a location for the checkpoint report.",
        variant: "destructive",
      });
      return;
    }

    const data: InsertCheckpoint = {
      type,
      latitude: finalLocation[0],
      longitude: finalLocation[1],
      address: address || (customLocation ? "Custom location" : "Current location"),
      description: description || undefined,
    };

    reportMutation.mutate(data);
  };

  const handleClose = () => {
    setType("");
    setDescription("");
    setAddress("");
    setCustomLocation(false);
    setCustomLat("");
    setCustomLng("");
    setCurrentLocation(userLocation);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000]" style={{ zIndex: 2000 }}>
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={handleClose} />
      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-300">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium text-gray-900">Report Checkpoint</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="rounded-full hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-600" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Location */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2">Location</Label>
              <div className="relative">
                <Input
                  value={address || "Current location will be used"}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter specific address (optional)"
                  className="pl-4 pr-10"
                />
              </div>
              {userLocation && (
                <p className="text-xs text-gray-500 mt-1">
                  GPS coordinates: {userLocation[0].toFixed(6)}, {userLocation[1].toFixed(6)}
                </p>
              )}
            </div>

            {/* Checkpoint Type */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2">Checkpoint Type</Label>
              <RadioGroup value={type} onValueChange={setType} className="space-y-3">
                <div className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="dui" id="dui" className="text-alert" />
                  <Label htmlFor="dui" className="ml-3 cursor-pointer flex-1">
                    <div className="text-sm font-medium text-gray-900">DUI Checkpoint</div>
                    <div className="text-xs text-gray-500">Sobriety testing location</div>
                  </Label>
                </div>
                <div className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="speed" id="speed" className="text-warning" />
                  <Label htmlFor="speed" className="ml-3 cursor-pointer flex-1">
                    <div className="text-sm font-medium text-gray-900">Speed Trap</div>
                    <div className="text-xs text-gray-500">Speed enforcement area</div>
                  </Label>
                </div>
                <div className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="general" id="general" className="text-primary" />
                  <Label htmlFor="general" className="ml-3 cursor-pointer flex-1">
                    <div className="text-sm font-medium text-gray-900">General Traffic Stop</div>
                    <div className="text-xs text-gray-500">General police presence</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Additional Info */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2">
                Additional Information (Optional)
              </Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Any additional details about the checkpoint..."
                rows={3}
                className="resize-none"
              />
            </div>

            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="flex-1"
                disabled={reportMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-alert hover:bg-red-600"
                disabled={reportMutation.isPending}
              >
                {reportMutation.isPending ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
