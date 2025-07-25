import { Menu, Music2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  onFilterClick: () => void;
  onMenuClick: () => void;
  activeAlertsCount: number;
}

export function AppHeader({ onFilterClick, onMenuClick, activeAlertsCount }: AppHeaderProps) {
  return (
    <header className="bg-white shadow-md relative z-[40]">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-sm"></div>
          </div>
          <h1 className="text-xl font-medium text-gray-900">CheckPoint Alert</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onFilterClick}
            className="rounded-full hover:bg-gray-100"
          >
            <Music2 className="h-5 w-5 text-gray-600" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onMenuClick}
            className="rounded-full hover:bg-gray-100"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </Button>
        </div>
      </div>
    </header>
  );
}
