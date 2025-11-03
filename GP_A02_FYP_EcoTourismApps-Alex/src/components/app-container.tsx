
"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import type { MapMarkerData, FilterState, Location, AISuggestion, HeatmapData, CrowdLevel } from '@/lib/types';
import { getTouristSpots, getPublicToilets, getWifiHotspots, getMockWeather } from '@/lib/data';
import { getTrafficData } from '@/lib/traffic-service';
import { suggestNearbyTouristSpots } from '@/ai/flows/suggest-nearby-tourist-spots';

import { useToast } from '@/hooks/use-toast';
import { Sidebar, SidebarInset } from '@/components/ui/sidebar';
import SidebarContent from '@/components/sidebar-content';
import MapComponent from '@/components/map-component';
import { Skeleton } from './ui/skeleton';

const HONG_KONG_CENTER = { lat: 22.3193, lng: 114.1694 };
const DEFAULT_ZOOM = 13;
const FOCUSED_ZOOM = 15;
const REFETCH_INTERVAL = 5 * 60 * 1000; // 5 minutes

const getCrowdLevelFromVolume = (volume: number): CrowdLevel => {
  if (volume <= 4) return 'Spacious';
  if (volume <= 8) return 'Normal';
  if (volume <= 12) return 'Crowded';
  return 'Severely Crowded';
};


export default function AppContainer() {
  const { toast } = useToast();
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [mapCenter, setMapCenter] = useState(HONG_KONG_CENTER);
  const [mapZoom, setMapZoom] = useState(DEFAULT_ZOOM);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [touristSpots, setTouristSpots] = useState<MapMarkerData[]>([]);
  const [toilets, setToilets] = useState<MapMarkerData[]>([]);
  const [wifiHotspots, setWifiHotspots] = useState<MapMarkerData[]>([]);
  const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null);
  
  const [filters, setFilters] = useState<FilterState>({
    touristSpots: true,
    toilets: true,
    wifi: true,
    heatmap: true,
  });

  const [selectedMarker, setSelectedMarker] = useState<MapMarkerData | null>(null);

  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const crowdLevelWeights: Record<CrowdLevel, number> = {
    'Spacious': 0.1,
    'Normal': 0.4,
    'Crowded': 0.7,
    'Severely Crowded': 1.0,
  };


  const updateCrowdLevels = useCallback(async (spots: MapMarkerData[]) => {
    try {
      const trafficData = await getTrafficData();

      if (trafficData.length === 0) {
        console.warn("Traffic data is empty, defaulting crowd levels to Normal.");
        const updatedSpots = spots.map(spot => ({ ...spot, crowdLevel: 'Normal' as CrowdLevel }));
        setTouristSpots(updatedSpots);
        return;
      }
      
      const updatedSpots = spots.map((spot, index) => {
        const detectorIndex = index % trafficData.length;
        const detector = trafficData[detectorIndex];
        const volume = detector.volume;
        const crowdLevel = getCrowdLevelFromVolume(volume);
        
        return {
          ...spot,
          crowdLevel,
        };
      });

      setTouristSpots(updatedSpots);
      
      const features = updatedSpots.map(spot => {
        const weight = spot.crowdLevel ? crowdLevelWeights[spot.crowdLevel] : 0.4;
        return {
          type: 'Feature' as const,
          properties: { weight },
          geometry: {
            type: 'Point' as const,
            coordinates: [spot.longitude, spot.latitude]
          }
        };
      });

      setHeatmapData({
        type: 'FeatureCollection',
        features,
      });

    } catch (error) {
      console.error("Failed to update crowd levels:", error);
      toast({
        title: 'Crowd Data Error',
        description: 'Could not calculate real-time crowd levels.',
        variant: 'destructive',
      });
      // Fallback in case of error
      const updatedSpots = spots.map(spot => ({ ...spot, crowdLevel: 'Normal' as CrowdLevel }));
      setTouristSpots(updatedSpots);
    }
  }, [toast, crowdLevelWeights]);


  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const location = { lat: latitude, lng: longitude };
          setUserLocation(location);
          setMapCenter(location);
          setMapZoom(FOCUSED_ZOOM);
        },
        (error) => {
          setLocationError('Location access denied. Showing default location.');
          toast({
            title: 'Location Access Denied',
            description: 'Showing default map location. AI suggestions will be disabled.',
            variant: 'destructive',
          });
        }
      );
    } else {
      setLocationError('Geolocation is not supported by this browser.');
       toast({
        title: 'Geolocation Not Supported',
        description: 'Showing default map location. AI suggestions will be disabled.',
        variant: 'destructive',
      });
    }

    const fetchInitialData = async () => {
      const [spotsData, publicToilets, wifi] = await Promise.all([
        getTouristSpots(),
        getPublicToilets(),
        getWifiHotspots(),
      ]);
      
      setToilets(publicToilets);
      setWifiHotspots(wifi);
      
      await updateCrowdLevels(spotsData);
    };

    fetchInitialData();
    
    const intervalId = setInterval(async () => {
        const spots = await getTouristSpots();
        await updateCrowdLevels(spots);
    }, REFETCH_INTERVAL);

    return () => clearInterval(intervalId);

  }, [toast, updateCrowdLevels]);

  const handleFilterChange = useCallback((filter: keyof FilterState, value: boolean) => {
    setFilters((prev) => ({ ...prev, [filter]: value }));
  }, []);

  const handleMarkerClick = useCallback((marker: MapMarkerData) => {
    const fullMarkerData = touristSpots.find(spot => spot.id === marker.id) ||
                           toilets.find(t => t.id === marker.id) ||
                           wifiHotspots.find(w => w.id === marker.id) ||
                           marker;

    setSelectedMarker(fullMarkerData);
    setMapCenter({ lat: marker.latitude, lng: marker.longitude });
    setMapZoom(FOCUSED_ZOOM);
  }, [touristSpots, toilets, wifiHotspots]);
  
  const handleCloseInfoWindow = useCallback(() => {
    setSelectedMarker(null);
  }, []);

  const handleSuggestSpots = useCallback(async () => {
    if (!userLocation) {
       toast({
        title: 'Location Required',
        description: 'Please enable location services to get AI suggestions.',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    setAiSuggestions([]);
    try {
      const weather = getMockWeather();
      
      const result = await suggestNearbyTouristSpots({
        latitude: userLocation.lat,
        longitude: userLocation.lng,
        weatherConditions: weather,
      });
      setAiSuggestions(result.suggestions);
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
      toast({
        title: 'AI Suggestion Error',
        description: 'Could not fetch suggestions at this time.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  }, [userLocation, toast]);

  const mapMarkers = useMemo(() => {
    let markers: MapMarkerData[] = [];
    if (filters.touristSpots) markers = markers.concat(touristSpots);
    if (filters.toilets) markers = markers.concat(toilets);
    if (filters.wifi) markers = markers.concat(wifiHotspots);
    return markers;
  }, [filters, touristSpots, toilets, wifiHotspots]);

  return (
    <>
      <Sidebar side="left" collapsible="icon">
        <SidebarContent
          filters={filters}
          onFilterChange={handleFilterChange}
          onSuggestSpots={handleSuggestSpots}
          aiSuggestions={aiSuggestions}
          isGenerating={isGenerating}
          isLocationEnabled={!!userLocation}
          onSuggestionClick={(suggestionName) => {
            const spot = touristSpots.find(s => s.name === suggestionName);
            if (spot) {
              handleMarkerClick(spot);
            }
          }}
        />
      </Sidebar>
      <SidebarInset className="h-screen">
          <MapComponent
            center={mapCenter}
            zoom={mapZoom}
            markers={mapMarkers}
            userLocation={userLocation}
            selectedMarker={selectedMarker}
            heatmapData={heatmapData}
            showHeatmap={filters.heatmap}
            onMarkerClick={handleMarkerClick}
            onCloseInfoWindow={handleCloseInfoWindow}
          />
      </SidebarInset>
    </>
  );
}
