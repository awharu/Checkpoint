import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppHeader } from "@/components/app-header";
import { MapContainerComponent } from "@/components/map-container";
import { ReportSheet } from "@/components/report-sheet";
import { FilterSheet, type FilterOptions } from "@/components/filter-sheet";
import { AlertDetailSheet } from "@/components/alert-detail-sheet";
import { MenuSheet } from "@/components/menu-sheet";
import { DestinationSearch } from "@/components/destination-search";
import { RoutePanel } from "@/components/route-panel";
import { useRouting, RoutePoint, TrafficRoute } from "@/components/routing-service";
import type { Checkpoint } from "@shared/schema";

export default function Home() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isAlertDetailOpen, setIsAlertDetailOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDestinationSearchOpen, setIsDestinationSearchOpen] = useState(false);
  const [isRoutePanelOpen, setIsRoutePanelOpen] = useState(false);
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<Checkpoint | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<TrafficRoute | null>(null);
  const [destination, setDestination] = useState<RoutePoint | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    timeRange: "24h",
    alertTypes: ["dui", "speed", "general"],
    distance: 10
  });

  const { routes, isLoading: isRoutingLoading, calculateRoutes, clearRoutes } = useRouting();

  const { data: checkpoints = [], isLoading } = useQuery<Checkpoint[]>({
    queryKey: ["/api/checkpoints"],
  });

  // Calculate distance between two points in miles
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 3959; // Radius of the Earth in miles
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
  };

  // Get user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.warn('Geolocation failed, using default location:', error.message);
          // Use San Francisco as fallback - this represents the demo area with sample checkpoints
          setUserLocation([37.7749, -122.4194]);
        },
        {
          enableHighAccuracy: false,  // Less strict for better compatibility
          timeout: 5000,              // Shorter timeout  
          maximumAge: 300000          // 5 minutes cache
        }
      );
    } else {
      console.warn('Geolocation not supported, using default location');
      setUserLocation([37.7749, -122.4194]);
    }
  }, []);

  // Filter checkpoints based on current filters
  const filteredCheckpoints = checkpoints.filter((checkpoint) => {
    // Filter by alert type
    if (!filters.alertTypes.includes(checkpoint.type)) {
      return false;
    }

    // Filter by time range
    if (filters.timeRange !== "all") {
      const now = new Date();
      const checkpointTime = new Date(checkpoint.reportedAt);
      const timeDiff = now.getTime() - checkpointTime.getTime();
      
      switch (filters.timeRange) {
        case "1h":
          if (timeDiff > 60 * 60 * 1000) return false;
          break;
        case "6h":
          if (timeDiff > 6 * 60 * 60 * 1000) return false;
          break;
        case "24h":
          if (timeDiff > 24 * 60 * 60 * 1000) return false;
          break;
      }
    }

    // Filter by distance (if user location is available)
    if (userLocation) {
      const distance = calculateDistance(
        userLocation[0],
        userLocation[1],
        checkpoint.latitude,
        checkpoint.longitude
      );
      if (distance > filters.distance) {
        return false;
      }
    }

    return true;
  });

  const handleMarkerClick = (checkpoint: Checkpoint) => {
    setSelectedCheckpoint(checkpoint);
    setIsAlertDetailOpen(true);
  };

  const handleDestinationSelect = async (dest: RoutePoint) => {
    setDestination(dest);
    setIsDestinationSearchOpen(false);
    
    if (userLocation) {
      const start: RoutePoint = {
        latitude: userLocation[0],
        longitude: userLocation[1],
        address: "Your Location"
      };
      
      // Convert filtered checkpoints to RoutePoints for avoidance calculation
      const checkpointRoutePoints: RoutePoint[] = filteredCheckpoints.map(cp => ({
        latitude: cp.latitude,
        longitude: cp.longitude,
        address: cp.address || "Checkpoint Location"
      }));
      
      await calculateRoutes(start, dest, checkpointRoutePoints, true);
      setIsRoutePanelOpen(true);
    }
  };

  const handleRouteSelect = (route: TrafficRoute) => {
    setSelectedRoute(route);
  };

  const handleStartNavigation = (route: TrafficRoute) => {
    // In a real app, this would integrate with navigation systems
    alert(`Starting navigation via ${route.name}. This would integrate with your preferred navigation app.`);
    setIsRoutePanelOpen(false);
    clearRoutes();
    setSelectedRoute(null);
    setDestination(null);
  };

  const handleClearRoute = () => {
    clearRoutes();
    setSelectedRoute(null);
    setDestination(null);
    setIsRoutePanelOpen(false);
  };

  const handleApplyFilters = (newFilters: FilterOptions) => {
    setFilters(newFilters);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading checkpoints...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <AppHeader 
        onFilterClick={() => setIsFilterOpen(true)}
        onMenuClick={() => setIsMenuOpen(true)}
        activeAlertsCount={filteredCheckpoints.length}
        onRouteClick={() => setIsDestinationSearchOpen(true)}
        hasActiveRoute={selectedRoute !== null}
        onClearRoute={handleClearRoute}
      />
      
      <MapContainerComponent
        checkpoints={filteredCheckpoints}
        activeAlertsCount={filteredCheckpoints.length}
        onReportClick={() => setIsReportOpen(true)}
        onMarkerClick={handleMarkerClick}
        selectedRoute={selectedRoute}
      />

      <FilterSheet
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApplyFilters={handleApplyFilters}
      />

      <ReportSheet
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        userLocation={userLocation}
      />

      <AlertDetailSheet
        isOpen={isAlertDetailOpen}
        onClose={() => setIsAlertDetailOpen(false)}
        checkpoint={selectedCheckpoint}
      />

      <MenuSheet
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />

      <DestinationSearch
        isOpen={isDestinationSearchOpen}
        onClose={() => setIsDestinationSearchOpen(false)}
        onDestinationSelect={handleDestinationSelect}
        userLocation={userLocation}
      />

      <RoutePanel
        isOpen={isRoutePanelOpen}
        onClose={() => setIsRoutePanelOpen(false)}
        routes={routes}
        selectedRoute={selectedRoute || undefined}
        onRouteSelect={handleRouteSelect}
        onStartNavigation={handleStartNavigation}
      />
    </div>
  );
}
