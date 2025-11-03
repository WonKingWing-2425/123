
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc } from 'firebase/firestore';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables from .env file
config({ path: path.resolve(process.cwd(), '.env') });

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// --- This script should not be run in the browser ---
if (typeof window !== 'undefined') {
  throw new Error('This script is intended to be run in a Node.js environment');
}

console.log('Initializing Firebase...');
console.log('Using Project ID:', firebaseConfig.projectId);

if (!firebaseConfig.projectId) {
    console.error("Error: Firebase project ID is not configured. Please check your .env file.");
    process.exit(1);
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadCollection = async (collectionName, jsonFilePath) => {
  console.log(`\nUploading data for collection: ${collectionName}`);
  const absolutePath = path.resolve(__dirname, '..', jsonFilePath);
  
  if (!fs.existsSync(absolutePath)) {
    console.error(`Error: JSON file not found at ${absolutePath}`);
    return;
  }
  
  const fileContent = fs.readFileSync(absolutePath, 'utf-8');
  const data = JSON.parse(fileContent);

  if (!Array.isArray(data)) {
    console.error(`Error: Data in ${jsonFilePath} is not an array.`);
    return;
  }

  const collectionRef = collection(db, collectionName);
  let count = 0;
  for (const item of data) {
    if (!item.id) {
      console.warn(`Skipping item without an ID in ${collectionName}:`, item);
      continue;
    }
    try {
      await setDoc(doc(collectionRef, item.id), item);
      count++;
    } catch (error) {
      console.error(`Failed to upload item ${item.id} to ${collectionName}:`, error);
    }
  }
  console.log(`Successfully uploaded ${count} documents to '${collectionName}' collection.`);
};

const runUploads = async () => {
  await uploadCollection('touristSpots', 'lib/data/tourist-spots.json');
  await uploadCollection('toilets', 'lib/data/public-toilets.json');
  await uploadCollection('wifiHotspots', 'lib/data/wifi-hotspots.json');
  
  console.log('\nData upload process finished.');
  // Force exit to prevent hanging process
  process.exit(0);
};

runUploads().catch(error => {
  console.error("An unexpected error occurred:", error);
  process.exit(1);
});
