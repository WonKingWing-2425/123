# EcoTourismApps

**Discover Hong Kong's best spots with real-time data.**

This apps is a smart map application designed to help tourists and locals navigate Hong Kong and to avoid over-crowded regions. It provides personalized recommendations for tourist attractions by leveraging real-time traffic data, user location, and current weather conditions to estimate how crowded a location might be.

![outtalk-screenshot](https://storage.googleapis.com/stedi-assets/misc/outtalk-screenshot.png)

## Key Features

-   **Interactive Map**: A dynamic map of Hong Kong displaying tourist spots, public toilets, and government WiFi hotspots.
-   **Real-time Foot Traffic**: A heatmap layer that visualizes estimated crowd levels at various locations, derived from live traffic data from Data.gov.hk.
-   **AI-Powered Suggestions**: Get personalized recommendations for three nearby tourist spots that are likely to be less crowded, based on your current location and the weather.
-   **Dynamic Filtering**: Easily toggle map layers for tourist spots, toilets, WiFi, and the foot traffic heatmap to customize your view.
-   **Firestore Integration**: All location data is managed and fetched from a Firestore database, making it easily expandable.

## Tech Stack

-   **Framework**: [Next.js](https://nextjs.org/) (App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
-   **Mapping**: [Mapbox GL JS](https://www.mapbox.com/mapbox-gljs) via `react-map-gl`
-   **Database**: [Google Firestore](https://firebase.google.com/docs/firestore)
-   **AI**: [Genkit](https://firebase.google.com/docs/genkit) (using Google's Gemini model)
-   **Hosting**: [Firebase App Hosting](https://firebase.google.com/docs/app-hosting)

## Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/en/) (v18 or later recommended)
-   [Git](https://git-scm.com/)
-   A [Firebase project](https://console.firebase.google.com/) with **Firestore** enabled.
-   A [Mapbox account](https://www.mapbox.com/) to get an access token.

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd <repository-name>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root of the project and add your Firebase project credentials and Mapbox access token.

```env
# Mapbox Access Token
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=your_mapbox_access_token

# Firebase Project Credentials
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
```

You can find your Firebase credentials in your Firebase project settings under **Project settings** > **General** > **Your apps** > **SDK setup and configuration**.

### 4. Populate the Firestore Database

The app uses local JSON files to populate the initial data into Firestore. Run the following command to upload the data for tourist spots, toilets, and WiFi hotspots to your database.

```bash
npm run db:upload
```

### 5. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:9002`.
