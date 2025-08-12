import { X, Info, Shield, Settings, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { AboutDialog } from "./about-dialog";

interface MenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MenuSheet({ isOpen, onClose }: MenuSheetProps) {
  const [showAbout, setShowAbout] = useState(false);

  if (!isOpen) return null;

  const handleAboutClick = () => {
    setShowAbout(true);
  };

  const handlePrivacyClick = () => {
    alert("Privacy policy: CheckPoint Alert respects your privacy. Location data is only used locally for map functionality and is not stored or transmitted.");
  };

  const handleSettingsClick = () => {
    alert("Settings functionality coming soon! You can currently filter checkpoints using the filter button in the header.");
  };

  const handleContactClick = () => {
    alert("Contact support: For issues or feedback, please use the report feature within the app or contact your local authorities for emergency situations.");
  };

  return (
    <>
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
                onClick={handleAboutClick}
              >
                <Info className="h-5 w-5 mr-3" />
                About CheckPoint Alert
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start text-left h-12"
                onClick={handlePrivacyClick}
              >
                <Shield className="h-5 w-5 mr-3" />
                Privacy & Safety
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start text-left h-12"
                onClick={handleSettingsClick}
              >
                <Settings className="h-5 w-5 mr-3" />
                Settings
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start text-left h-12"
                onClick={handleContactClick}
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
      
      <AboutDialog 
        isOpen={showAbout} 
        onClose={() => setShowAbout(false)} 
      />
    </>
  );
}