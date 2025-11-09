# Earthquake Dashboard - Features Documentation

## Overview

This document provides detailed information about all features implemented in the Earthquake Dashboard application.

## Core Requirements ✅

### 1. Data Fetching ✅

**Implementation:**
- Service: `src/services/earthquakeApi.ts`
- Store: `src/stores/earthquakeStore.ts`
- API: USGS Earthquake API (all_week.geojson)

**Features:**
- Fetches data automatically on app load
- Manual refresh button in header
- Error handling with retry functionality
- Loading states during fetch
- Success/error notifications using Quasar Notify

**Data Structure:**
```typescript
{
  properties: {
    place: string,      // Location name
    mag: number,        // Magnitude
    time: number,       // Unix timestamp
  },
  geometry: {
    coordinates: [lon, lat, depth]
  }
}
```

### 2. Table View ✅

**Component:** `src/components/EarthquakeTable.vue`

**Features:**
- ✅ QTable component with all earthquake data
- ✅ Columns: Location, Magnitude, Time, Depth
- ✅ Sortable columns
- ✅ Pagination (10, 25, 50, 100 rows per page)
- ✅ Magnitude range filter with slider
- ✅ Location text search
- ✅ Color-coded magnitude badges
- ✅ Formatted timestamps using date-fns
- ✅ Clickable rows to view details
- ✅ Responsive design

**Filtering:**
- Magnitude slider: -1 to 10
- Location search: Real-time filtering
- Both filters work together

### 3. Chart View ✅

**Component:** `src/components/EarthquakeChart.vue`

**Charts Implemented:**
1. **Line Chart - Magnitude Over Time**
   - X-axis: Time (formatted)
   - Y-axis: Magnitude
   - Features:
     - Smooth line interpolation
     - Area fill with gradient
     - Zoom slider
     - Tooltip with location details
     - Responsive design

2. **Bar Chart - Distribution by Magnitude Range**
   - Categories: < 2.0, 2.0-3.0, 3.0-4.0, 4.0-5.0, 5.0-6.0, ≥ 6.0
   - Shows count in each range
   - Gradient color fill
   - Tooltip on hover

**Reactivity:**
- Charts update automatically when filters change
- Loading state during data fetch
- Empty state handling

### 4. Map View ✅

**Component:** `src/components/EarthquakeMap.vue`

**Features:**
- ✅ OpenLayers world map with OSM tiles
- ✅ Markers for each earthquake at correct coordinates
- ✅ Marker size based on magnitude
- ✅ Color coding by magnitude severity
- ✅ Click markers to show popup with details:
  - Location
  - Magnitude
  - Depth
  - Time
- ✅ Cursor changes to pointer on hover
- ✅ Responsive map container
- ✅ Auto-updates when filters change

**Marker Styling:**
- Size: 5px to 25px based on magnitude
- Color: Green → Yellow → Orange → Red
- White stroke for visibility
- Magnitude text overlay

### 5. Layout ✅

**Component:** `src/layouts/MainLayout.vue`

**Structure:**
- ✅ QLayout with QHeader, QPageContainer, QFooter
- ✅ Header with:
  - App title with icon
  - Statistics chips (total, filtered count)
  - Refresh button
  - Filter controls (search, magnitude slider)
  - Reset filters button
- ✅ Footer with data source info and last updated time
- ✅ Responsive design (mobile + desktop)

**Dashboard Page:** `src/pages/DashboardPage.vue`
- Statistics cards
- Tab navigation (Table, Charts, Map)
- Loading state
- Error state with retry

### 6. Technical Requirements ✅

- ✅ **Vue 3 Composition API**: All components use `<script setup>` syntax
- ✅ **TypeScript**: Full type safety with interfaces
- ✅ **Pinia**: State management with reactive store
- ✅ **Axios**: HTTP client for API calls
- ✅ **ECharts**: Interactive charts with vue-echarts
- ✅ **OpenLayers**: Advanced mapping with ol package
- ✅ **Quasar Components**: QTable, QCard, QTabs, QLayout, etc.
- ✅ **ESLint & Prettier**: Code quality tools configured
- ✅ **Loading States**: Spinners and loading indicators
- ✅ **Error Handling**: Try-catch, error messages, retry logic

## Bonus Features ✅

### 1. LocalStorage Persistence ✅

**Implementation:** `src/stores/earthquakeStore.ts`

- Filters automatically saved to localStorage
- Restored on page reload
- Key: `earthquake_filters`
- Data: `{ minMagnitude, maxMagnitude, locationSearch }`

### 2. Loading Indicators ✅

**Locations:**
- Header refresh button (spinning icon)
- Table loading state
- Charts loading state
- Full-page spinner on initial load
- QTable built-in loading skeleton

### 3. Detail Modal/Drawer ✅

**Implementation:** `src/layouts/MainLayout.vue`

**Trigger:**
- Click any table row
- Opens detail dialog

**Content:**
- Location name
- Magnitude (color-coded badge)
- Formatted timestamp
- Depth in kilometers
- Coordinates (lat/lon)
- Tsunami warning (if applicable)
- Review status chip
- Link to USGS website

**Design:**
- Right-side dialog (mobile-friendly)
- Clean card layout
- Properly styled sections
- Close button

### 4. Additional Bonus Features

#### Statistics Dashboard
- Total earthquakes count
- Filtered results count
- Average magnitude calculation
- Maximum magnitude display
- Real-time updates

#### Filter Synchronization
- Filters in header sync with table filters
- Changes propagate across all views
- Bidirectional sync

#### User Experience
- Notifications for data fetch success/failure
- Responsive design for all screen sizes
- Accessible color coding
- Intuitive UI with Material Design
- Smooth transitions and animations

#### Code Quality
- TypeScript interfaces for all data structures
- Centralized state management
- Separation of concerns (services, stores, components)
- Reusable computed properties
- Clean code with ESLint/Prettier

## Data Flow Architecture

```
┌─────────────────────┐
│   USGS Earthquake   │
│        API          │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  earthquakeApi.ts   │
│  (Service Layer)    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ earthquakeStore.ts  │◄──────► localStorage
│  (Pinia Store)      │         (filters)
└──────────┬──────────┘
           │
           ├─────────────────┬────────────────┬────────────────┐
           ▼                 ▼                ▼                ▼
    ┌──────────┐      ┌──────────┐    ┌──────────┐    ┌──────────┐
    │  Table   │      │  Charts  │    │   Map    │    │  Layout  │
    │Component │      │Component │    │Component │    │Component │
    └──────────┘      └──────────┘    └──────────┘    └──────────┘
```

## Filter Logic

All filtering happens in the Pinia store using a computed property:

```typescript
filteredEarthquakes = computed(() => {
  return earthquakes.filter(eq => {
    const magnitude = eq.properties.mag || 0;
    const location = eq.properties.place.toLowerCase();

    const matchesMagnitude =
      magnitude >= minMagnitude &&
      magnitude <= maxMagnitude;

    const matchesLocation =
      !locationSearch ||
      location.includes(locationSearch.toLowerCase());

    return matchesMagnitude && matchesLocation;
  });
});
```

## Color Coding System

### Magnitude Colors
- **< 2.0**: Green (Minor)
- **2.0 - 4.0**: Light Green (Light)
- **4.0 - 5.0**: Yellow (Moderate)
- **5.0 - 6.0**: Orange (Strong)
- **≥ 6.0**: Red (Major/Great)

Used in:
- Table magnitude badges
- Map markers
- Detail modal badges

## Responsive Design

### Breakpoints
- **Mobile**: < 600px (single column layout)
- **Tablet**: 600px - 1024px (2 column grid)
- **Desktop**: > 1024px (4 column grid)

### Adaptations
- Statistics cards stack on mobile
- Filter controls stack on mobile
- Table becomes horizontally scrollable
- Charts resize automatically
- Map adjusts to container

## Performance Optimizations

1. **Computed Properties**: Cached filtered results
2. **Lazy Loading**: Route components loaded on demand
3. **Efficient Rendering**: Vue's virtual DOM
4. **Canvas Rendering**: ECharts uses canvas for charts
5. **Efficient Map Updates**: Only changed markers updated
6. **Debouncing**: Search input could be debounced (optional enhancement)

## Browser Compatibility

- Chrome 87+
- Firefox 78+
- Safari 13.1+
- Edge 88+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Testing Checklist

- [x] Data fetches on app load
- [x] Table displays all earthquakes
- [x] Filters work correctly
- [x] Charts render and update
- [x] Map shows markers correctly
- [x] Click markers shows popup
- [x] Click table row shows detail modal
- [x] Filters persist on reload
- [x] Refresh button works
- [x] Responsive on mobile
- [x] Error handling works
- [x] Loading states show correctly

## Known Limitations

1. No real-time updates (requires manual refresh)
2. Map may be slow with 1000+ earthquakes
3. Limited to past week data from USGS API
4. No offline support (could add PWA)

## Future Enhancements

- [ ] Real-time data updates (WebSocket)
- [ ] Multiple time range options
- [ ] Export to CSV/JSON
- [ ] Share filtered views via URL
- [ ] PWA for offline access
- [ ] Dark mode theme
- [ ] Heat map visualization
- [ ] Clustering for map markers
- [ ] Advanced analytics
- [ ] Earthquake comparison tool
