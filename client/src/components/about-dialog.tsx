import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AboutDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutDialog({ isOpen, onClose }: AboutDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black bg-opacity-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">About CheckPoint Alert</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="space-y-4 text-gray-700">
          <p>
            CheckPoint Alert is a community-driven application that helps drivers stay informed about police checkpoints and traffic enforcement activities in real-time.
          </p>
          
          <div className="space-y-2">
            <h3 className="font-medium text-gray-900">Features:</h3>
            <ul className="text-sm space-y-1 ml-4">
              <li>• Real-time checkpoint reporting</li>
              <li>• Community verification system</li>
              <li>• Interactive map with live updates</li>
              <li>• Filter by checkpoint type and distance</li>
            </ul>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> Always drive safely and obey all traffic laws. This app is for informational purposes only.
            </p>
          </div>
        </div>
        
        <Button 
          onClick={onClose}
          className="w-full mt-6 bg-primary hover:bg-primary-dark text-white"
        >
          Got it
        </Button>
      </div>
    </div>
  );
}