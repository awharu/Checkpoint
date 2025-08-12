import { useState } from 'react';

export interface RoutePoint {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface TrafficRoute {
  id: string;
  name: string;
  duration: number; // in seconds
  distance: number; // in meters
  traffic_duration?: number; // with traffic
  coordinates: [number, number][];
  traffic_level: 'low' | 'moderate' | 'heavy' | 'severe';
  checkpoints_avoided: number;
  instructions: RouteInstruction[];
}

export interface RouteInstruction {
  text: string;
  distance: number;
  duration: number;
  coordinate: [number, number];
  type: 'turn' | 'continue' | 'merge' | 'roundabout';
}

export interface TrafficData {
  speed: number; // km/h
  congestion_level: 'free_flow' | 'light' | 'moderate' | 'heavy' | 'stop_and_go';
  incidents: TrafficIncident[];
}

export interface TrafficIncident {
  id: string;
  type: 'accident' | 'construction' | 'road_closure' | 'weather';
  severity: 'minor' | 'moderate' | 'major';
  description: string;
  coordinate: [number, number];
  estimated_delay: number; // in minutes
}

class RoutingService {
  private baseUrl = 'https://api.openrouteservice.org/v2';
  
  // Simulate Google Maps-like traffic data for demonstration
  private generateTrafficData(route: any): TrafficData {
    const incidents: TrafficIncident[] = [];
    
    // Simulate some traffic incidents based on route length
    const routeLength = route.summary?.distance || 0;
    if (routeLength > 5000) { // Routes longer than 5km might have incidents
      const incidentCount = Math.floor(Math.random() * 3);
      for (let i = 0; i < incidentCount; i++) {
        incidents.push({
          id: `incident_${i}`,
          type: ['accident', 'construction', 'road_closure'][Math.floor(Math.random() * 3)] as any,
          severity: ['minor', 'moderate', 'major'][Math.floor(Math.random() * 3)] as any,
          description: 'Traffic incident detected',
          coordinate: route.coordinates[Math.floor(Math.random() * route.coordinates.length)],
          estimated_delay: Math.floor(Math.random() * 15) + 5
        });
      }
    }

    return {
      speed: Math.floor(Math.random() * 40) + 30, // 30-70 km/h
      congestion_level: ['free_flow', 'light', 'moderate', 'heavy'][Math.floor(Math.random() * 4)] as any,
      incidents
    };
  }

  private calculateTrafficLevel(duration: number, baseDuration: number): 'low' | 'moderate' | 'heavy' | 'severe' {
    const ratio = duration / baseDuration;
    if (ratio < 1.1) return 'low';
    if (ratio < 1.3) return 'moderate';
    if (ratio < 1.6) return 'heavy';
    return 'severe';
  }

  async calculateRoutes(
    start: RoutePoint, 
    end: RoutePoint, 
    checkpoints: RoutePoint[] = [],
    avoidCheckpoints = true
  ): Promise<TrafficRoute[]> {
    try {
      // For demonstration, we'll use OpenRouteService for basic routing
      // In production, you would use your actual API key
      const coordinates = [
        [start.longitude, start.latitude],
        [end.longitude, end.latitude]
      ];

      // Simulate multiple route options
      const routes: TrafficRoute[] = [];
      
      // Main route
      const mainRoute = await this.fetchRoute(coordinates, 'driving-car');
      const mainTrafficData = this.generateTrafficData(mainRoute);
      
      routes.push({
        id: 'main',
        name: 'Fastest Route',
        duration: mainRoute.summary?.duration || 1800,
        distance: mainRoute.summary?.distance || 10000,
        traffic_duration: Math.floor((mainRoute.summary?.duration || 1800) * 1.2),
        coordinates: mainRoute.coordinates || [],
        traffic_level: this.calculateTrafficLevel(1800 * 1.2, 1800),
        checkpoints_avoided: avoidCheckpoints ? this.countCheckpointsOnRoute(mainRoute.coordinates, checkpoints) : 0,
        instructions: this.convertInstructions(mainRoute.segments?.[0]?.steps || [])
      });

      // Alternative route with different traffic profile
      const altRoute = { ...mainRoute };
      const altTrafficData = this.generateTrafficData(altRoute);
      
      routes.push({
        id: 'alternative',
        name: 'Avoid Traffic',
        duration: Math.floor((mainRoute.summary?.duration || 1800) * 1.1),
        distance: Math.floor((mainRoute.summary?.distance || 10000) * 1.15),
        traffic_duration: Math.floor((mainRoute.summary?.duration || 1800) * 1.05),
        coordinates: mainRoute.coordinates || [],
        traffic_level: 'low',
        checkpoints_avoided: avoidCheckpoints ? Math.max(0, this.countCheckpointsOnRoute(mainRoute.coordinates, checkpoints) - 1) : 0,
        instructions: this.convertInstructions(mainRoute.segments?.[0]?.steps || [])
      });

      return routes;
    } catch (error) {
      console.warn('Routing service error, using fallback routes:', error);
      return this.generateFallbackRoutes(start, end, checkpoints, avoidCheckpoints);
    }
  }

  private async fetchRoute(coordinates: number[][], profile: string) {
    // For demonstration purposes, we'll simulate API response
    // In production, replace with actual OpenRouteService or Google Maps API call
    const distance = this.calculateDistance(coordinates[0], coordinates[1]);
    const duration = Math.floor(distance / 50 * 3600); // Assume 50 km/h average speed

    return {
      summary: {
        distance: distance * 1000, // Convert to meters
        duration: duration
      },
      coordinates: this.generateRouteCoordinates(coordinates[0], coordinates[1]),
      segments: [{
        steps: this.generateRouteSteps(coordinates[0], coordinates[1])
      }]
    };
  }

  private calculateDistance(coord1: number[], coord2: number[]): number {
    const R = 6371; // Earth's radius in km
    const dLat = (coord2[1] - coord1[1]) * Math.PI / 180;
    const dLon = (coord2[0] - coord1[0]) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(coord1[1] * Math.PI / 180) * Math.cos(coord2[1] * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private generateRouteCoordinates(start: number[], end: number[]): [number, number][] {
    const coords: [number, number][] = [];
    const steps = 10;
    
    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const lat = start[1] + (end[1] - start[1]) * ratio;
      const lng = start[0] + (end[0] - start[0]) * ratio;
      coords.push([lng, lat]);
    }
    
    return coords;
  }

  private generateRouteSteps(start: number[], end: number[]) {
    return [
      {
        instruction: "Head northeast",
        distance: 500,
        duration: 60,
        type: "turn"
      },
      {
        instruction: "Continue straight",
        distance: 2000,
        duration: 240,
        type: "continue"
      },
      {
        instruction: "Turn right",
        distance: 800,
        duration: 120,
        type: "turn"
      },
      {
        instruction: "Arrive at destination",
        distance: 0,
        duration: 0,
        type: "continue"
      }
    ];
  }

  private countCheckpointsOnRoute(routeCoords: [number, number][], checkpoints: RoutePoint[]): number {
    let count = 0;
    const bufferDistance = 0.5; // 500m buffer in km
    
    for (const checkpoint of checkpoints) {
      for (const coord of routeCoords) {
        const distance = this.calculateDistance([coord[0], coord[1]], [checkpoint.longitude, checkpoint.latitude]);
        if (distance <= bufferDistance) {
          count++;
          break;
        }
      }
    }
    
    return count;
  }

  private convertInstructions(steps: any[]): RouteInstruction[] {
    return steps.map(step => ({
      text: step.instruction || "Continue",
      distance: step.distance || 0,
      duration: step.duration || 0,
      coordinate: [step.way_points?.[0] || 0, step.way_points?.[1] || 0],
      type: step.type || 'continue'
    }));
  }

  private generateFallbackRoutes(
    start: RoutePoint, 
    end: RoutePoint, 
    checkpoints: RoutePoint[],
    avoidCheckpoints: boolean
  ): TrafficRoute[] {
    const distance = this.calculateDistance([start.longitude, start.latitude], [end.longitude, end.latitude]);
    const baseDuration = Math.floor(distance / 50 * 3600); // 50 km/h average
    
    return [
      {
        id: 'fallback_main',
        name: 'Direct Route',
        duration: baseDuration,
        distance: distance * 1000,
        traffic_duration: Math.floor(baseDuration * 1.15),
        coordinates: this.generateRouteCoordinates([start.longitude, start.latitude], [end.longitude, end.latitude]),
        traffic_level: 'moderate',
        checkpoints_avoided: avoidCheckpoints ? Math.floor(Math.random() * 3) : 0,
        instructions: [
          {
            text: `Drive ${distance.toFixed(1)}km to your destination`,
            distance: distance * 1000,
            duration: baseDuration,
            coordinate: [end.longitude, end.latitude],
            type: 'continue'
          }
        ]
      }
    ];
  }
}

export const routingService = new RoutingService();

// React hook for routing functionality
export function useRouting() {
  const [routes, setRoutes] = useState<TrafficRoute[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateRoutes = async (
    start: RoutePoint,
    end: RoutePoint,
    checkpoints: RoutePoint[] = [],
    avoidCheckpoints = true
  ) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const calculatedRoutes = await routingService.calculateRoutes(start, end, checkpoints, avoidCheckpoints);
      setRoutes(calculatedRoutes);
    } catch (err) {
      setError('Failed to calculate routes. Please try again.');
      console.error('Routing error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const clearRoutes = () => {
    setRoutes([]);
    setError(null);
  };

  return {
    routes,
    isLoading,
    error,
    calculateRoutes,
    clearRoutes
  };
}