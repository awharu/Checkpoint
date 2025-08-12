import { Menu, Music2, Navigation, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  onFilterClick: () => void;
  onMenuClick: () => void;
  activeAlertsCount: number;
  onRouteClick?: () => void;
  hasActiveRoute?: boolean;
  onClearRoute?: () => void;
}

export function AppHeader({ 
  onFilterClick, 
  onMenuClick, 
  activeAlertsCount, 
  onRouteClick,
  hasActiveRoute = false,
  onClearRoute
}: AppHeaderProps) {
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
          {hasActiveRoute && onClearRoute && (
            <Button 
              variant="ghost" 
              size="icon"
              onClick={onClearRoute}
              className="rounded-full hover:bg-gray-100 text-red-600"
              title="Clear Route"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
          {onRouteClick && (
            <Button 
              variant="ghost" 
              size="icon"
              onClick={onRouteClick}
              className={`rounded-full hover:bg-gray-100 ${hasActiveRoute ? 'text-primary' : 'text-gray-600'}`}
              title="Plan Route"
            >
              <Navigation className="h-5 w-5" />
            </Button>
          )}
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onFilterClick}
            className="rounded-full hover:bg-gray-100"
            title="Filter Checkpoints"
          >
            <Music2 className="h-5 w-5 text-gray-600" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onMenuClick}
            className="rounded-full hover:bg-gray-100"
            title="Menu"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </Button>
        </div>
      </div>
    </header>
  );
}
