
import type { MapMarkerData } from './types';
import { db } from './firebase';
import { collection, getDocs } from 'firebase/firestore';

export const getTouristSpots = async (): Promise<MapMarkerData[]> => {
    const spotsCollection = collection(db, 'touristSpots');
    const spotsSnapshot = await getDocs(spotsCollection);
    const spotsList = spotsSnapshot.docs.map(doc => doc.data() as MapMarkerData);
    return spotsList;
};

export const getPublicToilets = async (): Promise<MapMarkerData[]> => {
    const toiletsCollection = collection(db, 'toilets');
    const toiletsSnapshot = await getDocs(toiletsCollection);
    const toiletsList = toiletsSnapshot.docs.map(doc => doc.data() as MapMarkerData);
    return toiletsList;
};

export const getWifiHotspots = async (): Promise<MapMarkerData[]> => {
    const wifiCollection = collection(db, 'wifiHotspots');
    const wifiSnapshot = await getDocs(wifiCollection);
    const wifiList = wifiSnapshot.docs.map(doc => doc.data() as MapMarkerData);
    return wifiList;
};

// Mock Functions for AI
export const getMockWeather = (): string => {
    const weathers = [
        "Sunny, 28°C, Light breeze from the east.",
        "Cloudy with sunny periods, 25°C, Moderate southerly winds.",
        "Showers, 22°C, Strong northeasterly winds.",
        "Clear and dry, 30°C, Calm.",
    ];
    return weathers[Math.floor(Math.random() * weathers.length)];
};
