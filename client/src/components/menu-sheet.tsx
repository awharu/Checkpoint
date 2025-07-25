import { X, Info, Shield, Settings, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MenuSheet({ isOpen, onClose }: MenuSheetProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black bg-opacity-50" onClick={onClose}>
      <div 
        className="absolute top-0 right-0 w-80 h-full bg-white shadow-2xl transform transition-transform duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium text-gray-900">Menu</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-600" />
            </Button>
          </div>

          <div className="space-y-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-left h-12"
              onClick={() => {
                // Handle about click
                onClose();
              }}
            >
              <Info className="h-5 w-5 mr-3" />
              About CheckPoint Alert
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start text-left h-12"
              onClick={() => {
                // Handle privacy click
                onClose();
              }}
            >
              <Shield className="h-5 w-5 mr-3" />
              Privacy & Safety
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start text-left h-12"
              onClick={() => {
                // Handle settings click
                onClose();
              }}
            >
              <Settings className="h-5 w-5 mr-3" />
              Settings
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start text-left h-12"
              onClick={() => {
                // Handle contact click
                onClose();
              }}
            >
              <Phone className="h-5 w-5 mr-3" />
              Contact Support
            </Button>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="text-sm text-gray-500 space-y-2">
              <p><strong>CheckPoint Alert</strong></p>
              <p>Community-driven checkpoint reporting for safer roads.</p>
              <p className="text-xs">Always drive safely and obey traffic laws.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}