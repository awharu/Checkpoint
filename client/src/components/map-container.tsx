import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { LocateFixed, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Checkpoint } from "@shared/schema";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default markers in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom marker icons
const createCustomIcon = (type: string, color: string, iconChar: string) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div class="w-6 h-6 bg-${color} rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold">${iconChar}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

const alertIcon = L.divIcon({
  className: 'custom-marker',
  html: '<div class="w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold" style="background-color: #FF5722;">🚔</div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const warningIcon = L.divIcon({
  className: 'custom-marker',
  html: '<div class="w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold" style="background-color: #FFC107;">⚡</div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const generalIcon = L.divIcon({
  className: 'custom-marker',
  html: '<div class="w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold" style="background-color: #1976D2;">👮</div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const userIcon = L.divIcon({
  className: 'user-marker',
  html: '<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

interface MapContainerComponentProps {
  checkpoints: Checkpoint[];
  activeAlertsCount: number;
  onReportClick: () => void;
  onMarkerClick: (checkpoint: Checkpoint) => void;
}



function MapController({ userLocation }: { userLocation: [number, number] | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (userLocation) {
      map.setView(userLocation, 15);
    }
  }, [map, userLocation]);
  
  return null;
}

export function MapContainerComponent({ 
  checkpoints, 
  activeAlertsCount, 
  onReportClick, 
  onMarkerClick 
}: MapContainerComponentProps) {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setUserLocation([lat, lng]);
        },
        (error) => {
          console.error('Error getting location:', error);
          // Fallback to San Francisco coordinates
          setUserLocation([37.7749, -122.4194]);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      // Fallback to San Francisco coordinates
      setUserLocation([37.7749, -122.4194]);
    }
  };

  useEffect(() => {
    getUserLocation();
  }, []);

  const getMarkerIcon = (type: string) => {
    switch (type) {
      case 'dui': return alertIcon;
      case 'speed': return warningIcon;
      case 'general': return generalIcon;
      default: return generalIcon;
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    }
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    }
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  };

  if (!userLocation) {
    return (
      <div className="relative w-full h-screen flex items-center justify-center" style={{ height: 'calc(100vh - 64px)' }}>
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full" style={{ height: 'calc(100vh - 64px)' }}>
      <MapContainer 
        center={userLocation} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        <MapController userLocation={userLocation} />
        
        {/* User location marker */}
        <Marker position={userLocation} icon={userIcon} />
        
        {/* Checkpoint markers */}
        {checkpoints.map((checkpoint) => (
          <Marker
            key={checkpoint.id}
            position={[checkpoint.latitude, checkpoint.longitude]}
            icon={getMarkerIcon(checkpoint.type)}
            eventHandlers={{
              click: () => onMarkerClick(checkpoint)
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-medium capitalize">{checkpoint.type} Checkpoint</h3>
                <p className="text-sm text-gray-600">{checkpoint.address}</p>
                <p className="text-xs text-gray-500">{formatTimeAgo(new Date(checkpoint.reportedAt))}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Overlay Controls */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Location button */}
        <button
          onClick={getUserLocation}
          className="absolute top-4 right-4 pointer-events-auto bg-white hover:bg-gray-50 text-gray-700 rounded-full w-12 h-12 shadow-lg border border-gray-200 flex items-center justify-center transition-colors"
        >
          <LocateFixed className="h-5 w-5" />
        </button>

        {/* Active alerts counter */}
        <div className="absolute top-4 left-4 pointer-events-auto bg-white rounded-full px-4 py-2 shadow-lg border border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-gray-900">
              {activeAlertsCount} Active
            </span>
          </div>
        </div>

        {/* Report checkpoint FAB */}
        <button
          onClick={onReportClick}
          className="absolute bottom-6 right-6 pointer-events-auto bg-red-500 hover:bg-red-600 text-white rounded-full w-16 h-16 shadow-lg flex items-center justify-center transition-colors"
        >
          <Plus className="h-8 w-8" />
        </button>
      </div>
    </div>
  );
}
