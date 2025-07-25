import { X, ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Checkpoint } from "@shared/schema";

interface AlertDetailSheetProps {
  isOpen: boolean;
  onClose: () => void;
  checkpoint: Checkpoint | null;
}

export function AlertDetailSheet({ isOpen, onClose, checkpoint }: AlertDetailSheetProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateMutation = useMutation({
    mutationFn: async ({ action }: { action: "confirm" | "deny" }) => {
      if (!checkpoint) throw new Error("No checkpoint selected");
      const response = await apiRequest("PATCH", `/api/checkpoints/${checkpoint.id}`, { action });
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/checkpoints"] });
      toast({
        title: variables.action === "confirm" ? "Confirmed" : "Reported as not there",
        description: "Thank you for your feedback!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update checkpoint. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleConfirm = () => {
    updateMutation.mutate({ action: "confirm" });
  };

  const handleDeny = () => {
    updateMutation.mutate({ action: "deny" });
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `Reported ${diffInMinutes} minutes ago`;
    }
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `Reported ${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    }
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `Reported ${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  };

  const getCheckpointTypeDetails = (type: string) => {
    switch (type) {
      case "dui":
        return { 
          title: "DUI Checkpoint", 
          color: "bg-alert",
          icon: "🚔"
        };
      case "speed":
        return { 
          title: "Speed Trap", 
          color: "bg-warning",
          icon: "⚡"
        };
      case "general":
        return { 
          title: "General Traffic Stop", 
          color: "bg-primary",
          icon: "👮"
        };
      default:
        return { 
          title: "Traffic Alert", 
          color: "bg-gray-500",
          icon: "🚨"
        };
    }
  };

  if (!isOpen || !checkpoint) return null;

  const typeDetails = getCheckpointTypeDetails(checkpoint.type);

  return (
    <div className="fixed inset-0 z-60">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 ${typeDetails.color} rounded-full flex items-center justify-center text-white text-sm`}>
                {typeDetails.icon}
              </div>
              <div>
                <h2 className="text-lg font-medium text-gray-900">{typeDetails.title}</h2>
                <p className="text-sm text-gray-500">{formatTimeAgo(new Date(checkpoint.reportedAt))}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-600" />
            </Button>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Location</h3>
              <p className="text-sm text-gray-900">{checkpoint.address}</p>
              <p className="text-xs text-gray-500">
                Coordinates: {checkpoint.latitude.toFixed(6)}, {checkpoint.longitude.toFixed(6)}
              </p>
            </div>

            {checkpoint.description && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Details</h3>
                <p className="text-sm text-gray-900">{checkpoint.description}</p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Verification</h3>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <ThumbsUp className="h-4 w-4 text-success" />
                  <span className="text-sm text-gray-600">
                    {checkpoint.confirmations} confirmation{checkpoint.confirmations !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <ThumbsDown className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {checkpoint.denials} denial{checkpoint.denials !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex space-x-3 mt-6">
            <Button
              onClick={handleConfirm}
              disabled={updateMutation.isPending}
              className="flex-1 bg-success hover:bg-green-600 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center space-x-2"
            >
              <ThumbsUp className="h-4 w-4" />
              <span>Confirm</span>
            </Button>
            <Button
              onClick={handleDeny}
              disabled={updateMutation.isPending}
              variant="outline"
              className="flex-1 font-medium py-3 px-4 rounded-lg flex items-center justify-center space-x-2"
            >
              <ThumbsDown className="h-4 w-4" />
              <span>Not There</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
