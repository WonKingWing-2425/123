export type Location = {
  lat: number;
  lng: number;
};

export type Category = 'touristSpots' | 'toilets' | 'wifi';

export type CrowdLevel = 'Spacious' | 'Normal' | 'Crowded' | 'Severely Crowded';

export type MapMarkerData = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  category: Category;
  crowdLevel?: CrowdLevel;
};

export type FilterState = {
  touristSpots: boolean;
  toilets: boolean;
  wifi: boolean;
  heatmap: boolean;
};

export type AISuggestion = {
  name: string;
  reason: string;
};

export type HeatmapData = {
  type: 'FeatureCollection';
  features: {
    type: 'Feature';
    properties: {
      weight: number;
    };
    geometry: {
      type: 'Point';
      coordinates: [number, number];
    };
  }[];
};

export type TrafficDetector = {
  id: string;
  speed: number;
  volume: number;
};

export type CrowdPrediction = {
  name: string;
  crowdLevel: CrowdLevel;
}
