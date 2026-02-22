# Welly Explorer

A mobile-first web app that helps parents find kid-friendly activities nearby. Discover parks, playgrounds, museums, libraries, indoor play spaces, kid-friendly restaurants, and breweries — all in one place.

## Features

- **Location detection** — Auto-detect via Geolocation API or enter a ZIP code
- **Smart filters** — Filter by environment (indoor/outdoor), cost (free/paid), activity type, and more
- **Quick chips** — One-tap presets: "Free + Outdoor", "Indoor now", "Top rated"
- **List & Map views** — Toggle between scrollable cards and an interactive Google Map
- **Activity details** — Photos, hours, ratings, address, and direct links to Google/Apple Maps
- **Surprise Me** — Smart random pick based on rating, distance, and availability
- **Shareable links** — Deep links that restore location, filters, and selected place
- **Copy address** — One-tap copy with inline "Copied" feedback
- **Fully client-side** — No backend, no tracking, no analytics

## Tech Stack

- **Vite** + **React 19** + **TypeScript**
- **Tailwind CSS v4** for styling
- **Zustand** for global state management
- **TanStack Query** for API data caching
- **React Router** (HashRouter) for deep linking
- **Google Maps JavaScript API** + **Places API** for location data

## Setup

### Prerequisites

- Node.js 18+
- A Google Cloud API key with the following APIs enabled:
  - Maps JavaScript API
  - Places API
  - Geocoding API

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd Welly

# Install dependencies
npm install

# Copy the example env file and add your API key
cp .env.example .env
# Edit .env and add your Google Maps API key

# Start the development server
npm run dev
```

### Environment Variables

| Variable | Description |
|---|---|
| `VITE_GOOGLE_MAPS_API_KEY` | Your Google Maps API key |

### Scripts

```bash
npm run dev        # Start dev server
npm run build      # TypeScript check + production build
npm run preview    # Preview production build
npm test           # Run unit tests
npm run test:watch # Run tests in watch mode
npm run lint       # Run ESLint
```

## Project Structure

```
src/
├── __tests__/          # Unit tests (distance, cost, dedupe, filters, scoring, share)
├── components/
│   ├── landing/        # Landing page
│   ├── layout/         # Header, LocationBar
│   ├── filters/        # FilterBar, FilterSheet (bottom sheet)
│   ├── list/           # ListView, ActivityCard, SurpriseMe, EmptyState, ErrorState
│   ├── details/        # DetailsSheet, PhotoCarousel
│   ├── map/            # MapView (lazy-loaded)
│   └── shared/         # BottomSheet, Chip, Skeleton, InfoTooltip
├── hooks/              # useGeolocation, usePlacesSearch, usePlaceDetails
├── lib/                # places.ts (search/details/geocoding), mapsLoader.ts
├── stores/             # Zustand app store
├── types/              # TypeScript types and constants
└── utils/              # Pure utility functions (distance, cost, dedupe, filters, etc.)
```

## Data Strategy

The app uses Google Places Nearby Search across multiple activity buckets, merges results, deduplicates by `place_id`, and ranks by a composite score (rating, review count, distance, open status). Place Details are fetched only when a user opens a card to minimize API quota usage.

### Cost Heuristics

Since Google Places doesn't reliably indicate free/paid:
- Parks and libraries are marked "Free (likely)"
- Playgrounds from park-type results without commercial indicators are marked "Free (likely)"
- Places with `price_level` use the standard $-$$$$ scale
- Everything else shows "Paid/Unknown"

### Environment Inference

- Parks, playgrounds, trails -> Outdoor
- Indoor play spaces, museums, libraries -> Indoor
- Restaurants, breweries, unknown -> Both

## Privacy

- No user data is stored beyond the browser session
- No analytics or tracking
- Location data is used only for the current search and not persisted
- API keys are client-side only (restrict your key in Google Cloud Console)

## Post-MVP Roadmap

The codebase is structured to support these future enhancements:

- Weather widget (OpenWeather integration)
- "Great day for outdoor activities" recommendations
- User-submitted ratings (thumbs up/down)
- Save favorites to localStorage
- Events integration (Eventbrite API)
