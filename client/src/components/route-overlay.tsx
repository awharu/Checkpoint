import { useEffect } from 'react';
import { Polyline, Popup } from 'react-leaflet';
import { TrafficRoute } from './routing-service';

interface RouteOverlayProps {
  route: TrafficRoute | null;
  isVisible: boolean;
}

export function RouteOverlay({ route, isVisible }: RouteOverlayProps) {
  if (!route || !isVisible) return null;

  const getRouteColor = (trafficLevel: string) => {
    switch (trafficLevel) {
      case 'low': return '#22c55e'; // Green
      case 'moderate': return '#eab308'; // Yellow
      case 'heavy': return '#f97316'; // Orange  
      case 'severe': return '#ef4444'; // Red
      default: return '#3b82f6'; // Blue
    }
  };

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

  // Convert coordinates from [lng, lat] to [lat, lng] for Leaflet
  const leafletCoordinates: [number, number][] = route.coordinates.map(coord => [coord[1], coord[0]]);

  return (
    <>
      <Polyline
        positions={leafletCoordinates}
        color={getRouteColor(route.traffic_level)}
        weight={6}
        opacity={0.8}
        dashArray={route.traffic_level === 'severe' ? '10, 10' : undefined}
      >
        <Popup>
          <div className="p-2 min-w-48">
            <h3 className="font-medium text-gray-900 mb-2">{route.name}</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">
                  {formatDuration(route.traffic_duration || route.duration)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Distance:</span>
                <span className="font-medium">{formatDistance(route.distance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Traffic:</span>
                <span className={`font-medium capitalize ${
                  route.traffic_level === 'low' ? 'text-green-600' :
                  route.traffic_level === 'moderate' ? 'text-yellow-600' :
                  route.traffic_level === 'heavy' ? 'text-orange-600' :
                  'text-red-600'
                }`}>
                  {route.traffic_level}
                </span>
              </div>
              {route.checkpoints_avoided > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Checkpoints avoided:</span>
                  <span className="font-medium text-green-600">{route.checkpoints_avoided}</span>
                </div>
              )}
            </div>
          </div>
        </Popup>
      </Polyline>
    </>
  );
}