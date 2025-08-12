import { X, Navigation, Clock, MapPin, AlertTriangle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TrafficRoute } from "./routing-service";

interface RoutePanelProps {
  isOpen: boolean;
  onClose: () => void;
  routes: TrafficRoute[];
  selectedRoute?: TrafficRoute;
  onRouteSelect: (route: TrafficRoute) => void;
  onStartNavigation: (route: TrafficRoute) => void;
}

export function RoutePanel({ 
  isOpen, 
  onClose, 
  routes, 
  selectedRoute, 
  onRouteSelect, 
  onStartNavigation 
}: RoutePanelProps) {
  if (!isOpen) return null;

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatDistance = (meters: number) => {
    if (meters < 1000) {
      return `${meters}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const getTrafficColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50';
      case 'moderate': return 'text-yellow-600 bg-yellow-50';
      case 'heavy': return 'text-orange-600 bg-orange-50';
      case 'severe': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrafficIcon = (level: string) => {
    switch (level) {
      case 'low': return <CheckCircle className="h-4 w-4" />;
      case 'moderate': return <Clock className="h-4 w-4" />;
      case 'heavy': 
      case 'severe': return <AlertTriangle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black bg-opacity-50" onClick={onClose}>
      <div 
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl max-h-[70vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Route Options</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full hover:bg-gray-100"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="overflow-y-auto pb-6">
          {routes.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <Navigation className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No routes calculated yet</p>
              <p className="text-sm">Select a destination to see route options</p>
            </div>
          ) : (
            <div className="space-y-4 p-4">
              {routes.map((route) => (
                <div
                  key={route.id}
                  className={`border rounded-xl p-4 cursor-pointer transition-all ${
                    selectedRoute?.id === route.id
                      ? 'border-primary bg-primary/5 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                  onClick={() => onRouteSelect(route)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-gray-900">{route.name}</h3>
                      <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {formatDuration(route.traffic_duration || route.duration)}
                        </span>
                        <span className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {formatDistance(route.distance)}
                        </span>
                      </div>
                    </div>
                    
                    <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTrafficColor(route.traffic_level)}`}>
                      {getTrafficIcon(route.traffic_level)}
                      <span className="ml-1 capitalize">{route.traffic_level}</span>
                    </div>
                  </div>

                  {route.traffic_duration && route.traffic_duration > route.duration && (
                    <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center text-sm text-yellow-800">
                        <AlertTriangle className="h-4 w-4 mr-2" />
                        <span>
                          +{formatDuration(route.traffic_duration - route.duration)} due to traffic
                        </span>
                      </div>
                    </div>
                  )}

                  {route.checkpoints_avoided > 0 && (
                    <div className="mb-3 p-2 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center text-sm text-green-800">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <span>
                          Avoids {route.checkpoints_avoided} checkpoint{route.checkpoints_avoided > 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm text-gray-700">Route Instructions:</h4>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {route.instructions.slice(0, 3).map((instruction, index) => (
                        <div key={index} className="flex items-start text-sm text-gray-600">
                          <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center mr-2 mt-0.5 text-xs font-medium">
                            {index + 1}
                          </div>
                          <span>{instruction.text}</span>
                        </div>
                      ))}
                      {route.instructions.length > 3 && (
                        <div className="text-xs text-gray-500 ml-7">
                          +{route.instructions.length - 3} more steps
                        </div>
                      )}
                    </div>
                  </div>

                  {selectedRoute?.id === route.id && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartNavigation(route);
                      }}
                      className="w-full mt-4 bg-primary hover:bg-primary-dark text-white"
                    >
                      <Navigation className="h-4 w-4 mr-2" />
                      Start Navigation
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}