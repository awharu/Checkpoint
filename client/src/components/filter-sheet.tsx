import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";

interface FilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: FilterOptions) => void;
}

export interface FilterOptions {
  timeRange: string;
  alertTypes: string[];
  distance: number;
}

export function FilterSheet({ isOpen, onClose, onApplyFilters }: FilterSheetProps) {
  const [timeRange, setTimeRange] = useState("1h");
  const [alertTypes, setAlertTypes] = useState<string[]>(["dui", "speed", "general"]);
  const [distance, setDistance] = useState([10]);

  const handleTimeRangeClick = (range: string) => {
    setTimeRange(range);
  };

  const handleAlertTypeChange = (type: string, checked: boolean) => {
    if (checked) {
      setAlertTypes([...alertTypes, type]);
    } else {
      setAlertTypes(alertTypes.filter(t => t !== type));
    }
  };

  const handleApplyFilters = () => {
    onApplyFilters({
      timeRange,
      alertTypes,
      distance: distance[0],
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium text-gray-900">Filter Alerts</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-600" />
            </Button>
          </div>
          
          <div className="space-y-6">
            {/* Time Filter */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Time Range</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "1h", label: "Last Hour" },
                  { value: "6h", label: "6 Hours" },
                  { value: "24h", label: "24 Hours" },
                  { value: "all", label: "All Time" }
                ].map((option) => (
                  <Button
                    key={option.value}
                    variant={timeRange === option.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleTimeRangeClick(option.value)}
                    className={timeRange === option.value ? "bg-primary text-white" : ""}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Alert Type Filter */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Alert Type</h3>
              <div className="space-y-3">
                {[
                  { value: "dui", label: "DUI Checkpoints", color: "text-alert" },
                  { value: "speed", label: "Speed Traps", color: "text-warning" },
                  { value: "general", label: "General Traffic", color: "text-primary" }
                ].map((option) => (
                  <div key={option.value} className="flex items-center space-x-3">
                    <Checkbox
                      id={option.value}
                      checked={alertTypes.includes(option.value)}
                      onCheckedChange={(checked) => 
                        handleAlertTypeChange(option.value, checked as boolean)
                      }
                    />
                    <Label htmlFor={option.value} className="text-sm text-gray-700">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Distance Filter */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Distance</h3>
              <div className="px-3">
                <Slider
                  value={distance}
                  onValueChange={setDistance}
                  max={50}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1 mi</span>
                  <span>{distance[0]} mi</span>
                  <span>50 mi</span>
                </div>
              </div>
            </div>
          </div>

          <Button 
            onClick={handleApplyFilters}
            className="w-full bg-primary hover:bg-primary-dark text-white font-medium py-3 px-4 rounded-lg mt-6"
          >
            Apply Filters
          </Button>
        </div>
      </div>
    </div>
  );
}
