
"use client";

import { useState } from 'react';
import Map, { Marker, Popup, Source, Layer } from 'react-map-gl';
import type { HeatmapLayer } from 'react-map-gl';
import { Camera, Wifi, MapPin } from 'lucide-react';
import type { MapMarkerData, Location, HeatmapData, CrowdLevel } from '@/lib/types';
import { cn } from '@/lib/utils';

// IMPORTANT: You need to add your Mapbox access token to the .env file
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || process.env.MAPBOX_ACCESS_TOKEN;

const ToiletIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-white"
    >
      <path d="M4 22v-4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4" />
      <path d="M12 22V10a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v12" />
      <circle cx="7" cy="5" r="3" />
      <circle cx="17" cy="5" r="3" />
    </svg>
);


type MapComponentProps = {
  center: Location;
  zoom: number;
  markers: MapMarkerData[];
  userLocation: Location | null;
  selectedMarker: MapMarkerData | null;
  heatmapData: HeatmapData | null;
  showHeatmap: boolean;
  onMarkerClick: (marker: MapMarkerData) => void;
  onCloseInfoWindow: () => void;
};

const categoryIcons: Record<MapMarkerData['category'], React.ReactNode> = {
  touristSpots: <Camera className="text-white" />,
  toilets: <ToiletIcon />,
  wifi: <Wifi className="text-white" />,
};

const categoryColors: Record<MapMarkerData['category'], string> = {
  touristSpots: 'bg-primary',
  toilets: 'bg-accent',
  wifi: 'bg-secondary-foreground',
};

const crowdLevelColors: Record<CrowdLevel, string> = {
  'Spacious': 'bg-green-500',
  'Normal': 'bg-yellow-500',
  'Crowded': 'bg-orange-500',
  'Severely Crowded': 'bg-red-500',
};


const openStreetMapStyle = {
  version: 8,
  sources: {
    'osm-tiles': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  },
  layers: [
    {
      id: 'osm-tiles',
      type: 'raster',
      source: 'osm-tiles'
    }
  ]
};

const heatmapLayer: HeatmapLayer = {
  id: 'heatmap',
  maxzoom: 15,
  type: 'heatmap',
  paint: {
    'heatmap-weight': ['get', 'weight'],
    'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 1, 9, 3],
    'heatmap-color': [
      'interpolate',
      ['linear'],
      ['heatmap-density'],
      0,
      'rgba(33, 102, 172, 0)',
      0.2,
      'rgb(103, 169, 207)',
      0.4,
      'rgb(209, 229, 240)',
      0.6,
      'rgb(253, 219, 199)',
      0.8,
      'rgb(239, 138, 98)',
      1,
      'rgb(178, 24, 43)'
    ],
    'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 2, 9, 20],
    'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 7, 1, 12, 0],
  }
};


export default function MapComponent({
  center,
  zoom,
  markers,
  userLocation,
  selectedMarker,
  heatmapData,
  showHeatmap,
  onMarkerClick,
  onCloseInfoWindow,
}: MapComponentProps) {

  const [viewState, setViewState] = useState({
    longitude: center.lng,
    latitude: center.lat,
    zoom: zoom,
  });

  return (
    <div className="h-full w-full">
       <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        style={{width: '100%', height: '100%'}}
        mapStyle={openStreetMapStyle as any}
        mapboxAccessToken={MAPBOX_TOKEN}
        attributionControl={true}
      >
        {heatmapData && (
          <Source type="geojson" data={heatmapData}>
            <Layer {...heatmapLayer} layout={{ visibility: showHeatmap ? 'visible' : 'none' }} />
          </Source>
        )}
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            longitude={marker.longitude}
            latitude={marker.latitude}
            anchor="bottom"
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              onMarkerClick(marker);
            }}
          >
             <div className={`flex h-8 w-8 items-center justify-center rounded-full shadow-md cursor-pointer ${categoryColors[marker.category]}`}>
              {categoryIcons[marker.category]}
            </div>
          </Marker>
        ))}

        {userLocation && (
           <Marker
            longitude={userLocation.lng}
            latitude={userLocation.lat}
            anchor="bottom"
          >
            <div className="relative">
              <MapPin className="text-primary h-10 w-10 -translate-x-1/2 -translate-y-full" fill="currentColor" />
              <div className="absolute top-0 left-0 h-full w-full -translate-x-1/2 -translate-y-full animate-ping rounded-full bg-primary/50" />
            </div>
           </Marker>
        )}
        
        {selectedMarker && (
          <Popup
            longitude={selectedMarker.longitude}
            latitude={selectedMarker.latitude}
            anchor="top"
            onClose={onCloseInfoWindow}
            closeOnClick={false}
            >
            <div className="p-1 min-w-[150px]">
                 <h3 className="font-headline text-base font-bold">{selectedMarker.name}</h3>
                 <p className="text-xs text-muted-foreground capitalize">{selectedMarker.category.replace(/([A-Z])/g, ' $1').trim()}</p>
                  {selectedMarker.crowdLevel && (
                    <div className="flex items-center gap-2 mt-2">
                        <span className={cn("h-3 w-3 rounded-full", crowdLevelColors[selectedMarker.crowdLevel])}></span>
                        <span className="text-xs font-medium">{selectedMarker.crowdLevel}</span>
                    </div>
                  )}
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}
