import { useState, useEffect } from "react";
import { Search, MapPin, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RoutePoint } from "./routing-service";

interface DestinationSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onDestinationSelect: (destination: RoutePoint) => void;
  userLocation: [number, number] | null;
}

interface SearchResult {
  id: string;
  name: string;
  address: string;
  coordinate: [number, number];
  distance?: number;
  type: 'place' | 'address' | 'poi';
}

export function DestinationSearch({ 
  isOpen, 
  onClose, 
  onDestinationSelect, 
  userLocation 
}: DestinationSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Sample destinations for demonstration - in production, use geocoding API
  const sampleDestinations: SearchResult[] = [
    {
      id: '1',
      name: 'San Francisco Airport',
      address: 'San Francisco International Airport, CA',
      coordinate: [-122.3789, 37.6213],
      type: 'poi'
    },
    {
      id: '2', 
      name: 'Golden Gate Bridge',
      address: 'Golden Gate Bridge, San Francisco, CA',
      coordinate: [-122.4786, 37.8199],
      type: 'poi'
    },
    {
      id: '3',
      name: 'Union Square',
      address: 'Union Square, San Francisco, CA', 
      coordinate: [-122.4077, 37.7879],
      type: 'place'
    },
    {
      id: '4',
      name: 'Fisherman\'s Wharf',
      address: 'Pier 39, San Francisco, CA',
      coordinate: [-122.4097, 37.8087],
      type: 'poi'
    },
    {
      id: '5',
      name: 'Lombard Street',
      address: 'Lombard Street, San Francisco, CA',
      coordinate: [-122.4194, 37.8022],
      type: 'address'
    },
    {
      id: '6',
      name: 'Alcatraz Island',
      address: 'Alcatraz Island, San Francisco, CA',
      coordinate: [-122.4230, 37.8267],
      type: 'poi'
    }
  ];

  const calculateDistance = (coord1: [number, number], coord2: [number, number]) => {
    const R = 6371; // Earth's radius in km
    const dLat = (coord2[1] - coord1[1]) * Math.PI / 180;
    const dLon = (coord2[0] - coord1[0]) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(coord1[1] * Math.PI / 180) * Math.cos(coord2[1] * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const searchDestinations = async (searchQuery: string) => {
    setIsSearching(true);
    
    // Simulate API delay
    setTimeout(() => {
      if (searchQuery.trim()) {
        const filtered = sampleDestinations
          .filter(dest => 
            dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            dest.address.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .map(dest => ({
            ...dest,
            distance: userLocation ? calculateDistance(userLocation, dest.coordinate) : undefined
          }))
          .sort((a, b) => (a.distance || 0) - (b.distance || 0));
        
        setResults(filtered);
      } else {
        // Show popular destinations when no query
        const withDistance = sampleDestinations.map(dest => ({
          ...dest,
          distance: userLocation ? calculateDistance(userLocation, dest.coordinate) : undefined
        })).sort((a, b) => (a.distance || 0) - (b.distance || 0));
        
        setResults(withDistance);
      }
      setIsSearching(false);
    }, 300);
  };

  const handleSearch = (value: string) => {
    setQuery(value);
    searchDestinations(value);
  };

  const handleDestinationClick = (result: SearchResult) => {
    onDestinationSelect({
      latitude: result.coordinate[1],
      longitude: result.coordinate[0],
      address: result.address
    });
    onClose();
  };

  const formatDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'poi': return '🏛️';
      case 'place': return '📍';
      case 'address': return '🏠';
      default: return '📍';
    }
  };

  // Initialize with popular destinations
  useEffect(() => {
    if (isOpen && results.length === 0 && !query) {
      searchDestinations('');
    }
  }, [isOpen, results.length, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black bg-opacity-50" onClick={onClose}>
      <div 
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Where to?</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full hover:bg-gray-100"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search for places, addresses..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
              autoFocus
            />
          </div>
        </div>

        <div className="overflow-y-auto pb-6">
          {isSearching ? (
            <div className="p-6 text-center text-gray-500">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p>Searching destinations...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No destinations found</p>
              <p className="text-sm">Try a different search term</p>
            </div>
          ) : (
            <div className="space-y-2 p-4">
              {!query && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">Popular Destinations</h3>
                </div>
              )}
              
              {results.map((result) => (
                <div
                  key={result.id}
                  className="flex items-center p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => handleDestinationClick(result)}
                >
                  <div className="text-2xl mr-3">
                    {getTypeIcon(result.type)}
                  </div>
                  
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{result.name}</h4>
                    <p className="text-sm text-gray-600">{result.address}</p>
                  </div>
                  
                  {result.distance && (
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="h-4 w-4 mr-1" />
                      {formatDistance(result.distance)}
                    </div>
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