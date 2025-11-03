'use server';

import { parseStringPromise } from 'xml2js';
import type { TrafficDetector } from './types';

const API_URL =
  'https://resource.data.one.gov.hk/td/traffic-detectors/rawSpeedVol-all.xml';
const REFETCH_INTERVAL = 5 * 60 * 1000; // 5 minutes

let cachedTrafficData: TrafficDetector[] | null = null;
let lastFetchTimestamp = 0;

async function fetchAndProcessTrafficData(): Promise<TrafficDetector[]> {
  try {
    const response = await fetch(API_URL, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Failed to fetch traffic data: ${response.statusText}`);
    }
    const xmlData = await response.text();
    const parsedData = await parseStringPromise(xmlData);

    const detectors: TrafficDetector[] =
      parsedData.traffic_data.detector.map((d: any) => ({
        id: d.detector_id[0],
        speed: parseInt(d.speed[0], 10),
        volume: parseInt(d.volume[0], 10),
      }));
      
    return detectors;
  } catch (error) {
    console.error('Error processing traffic data:', error);
    return []; // Return empty array on error
  }
}

export async function getTrafficData(): Promise<TrafficDetector[]> {
  const now = Date.now();
  if (!cachedTrafficData || now - lastFetchTimestamp > REFETCH_INTERVAL) {
    console.log('Fetching new traffic data...');
    cachedTrafficData = await fetchAndProcessTrafficData();
    lastFetchTimestamp = now;
  } else {
    console.log('Using cached traffic data.');
  }
  return cachedTrafficData || [];
}

// This function can be called once from the client to start the background fetching
export async function startTrafficService() {
  if (typeof window !== 'undefined') {
    // Initial fetch
    await getTrafficData();
  }
}
