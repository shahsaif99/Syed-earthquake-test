# Earthquake Dashboard

A modern, responsive web application for visualizing real-time earthquake data from the USGS (United States Geological Survey) API. Built with Vue 3, Quasar Framework, TypeScript, ECharts, and OpenLayers.

![Earthquake Dashboard](./screenshot.png)

## Features

### Core Features
- **Real-time Data**: Fetches earthquake data from the USGS API (past week)
- **Interactive Table**: Sortable, paginated table with all earthquake entries
- **Data Visualization**: Beautiful charts showing magnitude over time and distribution
- **Interactive Map**: OpenLayers-powered world map with clickable earthquake markers
- **Advanced Filtering**:
  - Filter by magnitude range (using slider)
  - Search by location name
  - Filters apply across all views (table, charts, and map)
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Bonus Features
- **Persistent Filters**: Filters are saved to localStorage and restored on reload
- **Loading Indicators**: Beautiful loading states throughout the app
- **Error Handling**: Graceful error messages with retry functionality
- **Detail Modal**: Click any earthquake to view detailed information
- **Statistics Dashboard**: Real-time stats showing total earthquakes, filtered count, average magnitude, and max magnitude
- **Refresh Button**: Manual data refresh with loading state
- **Magnitude Color Coding**: Visual indicators based on earthquake severity
- **Popup Tooltips**: Hover over map markers to see quick details

## Tech Stack

- **Vue 3**: Composition API with TypeScript
- **Quasar Framework**: Material Design UI components
- **Pinia**: State management
- **Axios**: HTTP client for API requests
- **ECharts**: Interactive data visualizations
- **OpenLayers**: Advanced mapping capabilities
- **TypeScript**: Type-safe development
- **date-fns**: Date formatting utilities
- **ESLint & Prettier**: Code quality and formatting

## Project Structure

```
earthquake-dashboard/
├── src/
│   ├── components/
│   │   ├── EarthquakeTable.vue    # Table view with filters
│   │   ├── EarthquakeChart.vue    # Charts visualization
│   │   └── EarthquakeMap.vue      # Map view with markers
│   ├── layouts/
│   │   └── MainLayout.vue         # Main app layout with header/footer
│   ├── pages/
│   │   ├── DashboardPage.vue      # Main dashboard page
│   │   └── ErrorNotFound.vue      # 404 page
│   ├── stores/
│   │   └── earthquakeStore.ts     # Pinia store for earthquake data
│   ├── services/
│   │   └── earthquakeApi.ts       # API service layer
│   ├── types/
│   │   └── earthquake.ts          # TypeScript interfaces
│   ├── boot/
│   │   ├── axios.ts               # Axios configuration
│   │   └── pinia.ts               # Pinia setup
│   ├── router/
│   │   └── index.ts               # Vue Router configuration
│   ├── css/
│   │   └── app.scss               # Global styles
│   ├── App.vue                    # Root component
│   └── main.ts                    # App entry point
├── public/                        # Static assets
├── quasar.config.js              # Quasar configuration
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies
└── README.md                     # This file
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm (v6.13.4 or higher)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd quasar
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
# or
quasar dev
```

4. Open your browser and navigate to `http://localhost:9000` (or the port shown in terminal)

### Build for Production

```bash
npm run build
# or
quasar build
```

The production-ready files will be in the `dist/spa` directory.

## Usage

### Viewing Earthquake Data

1. **Table View**: Click the "Table View" tab to see all earthquakes in a sortable table
   - Use the search box to filter by location
   - Adjust the magnitude slider to filter by magnitude range
   - Click any row to view detailed information

2. **Charts View**: Click the "Charts" tab to see visualizations
   - Line chart shows magnitude over time
   - Bar chart shows distribution by magnitude ranges
   - Charts update automatically when filters change

3. **Map View**: Click the "Map" tab to see earthquakes on a world map
   - Each marker represents an earthquake (size = magnitude)
   - Click markers to see popup with details
   - Map updates automatically when filters change

### Filtering Data

- **Location Search**: Type any location name (e.g., "California", "Japan")
- **Magnitude Range**: Use the slider to select min/max magnitude
- **Reset Filters**: Click "Reset Filters" to clear all filters
- **Persistent**: Filters are automatically saved and restored on page reload

### Refreshing Data

Click the refresh button (🔄) in the header to fetch the latest earthquake data from USGS.

## API Reference

This application uses the USGS Earthquake API:
- **Endpoint**: `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson`
- **Updates**: Real-time data, updated every minute by USGS
- **Coverage**: All earthquakes from the past 7 days
- **Documentation**: https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php

## Key Features Explained

### State Management (Pinia)
- Centralized earthquake data storage
- Reactive filtering that updates all views
- localStorage integration for persistent filters
- Loading and error states

### Reactive Filters
Filters are implemented using Vue's reactivity system:
1. User adjusts filters in the header or table
2. Pinia store updates filter state
3. Computed property `filteredEarthquakes` recalculates
4. All views (table, charts, map) automatically update

### Color Coding
Earthquakes are color-coded by magnitude:
- **Green**: < 2.0 (Minor)
- **Light Green**: 2.0 - 4.0 (Light)
- **Yellow**: 4.0 - 5.0 (Moderate)
- **Orange**: 5.0 - 6.0 (Strong)
- **Red**: ≥ 6.0 (Major/Great)

## Code Quality

### Linting
```bash
npm run lint
```

### Formatting
```bash
npm run format
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Optimizations

- Lazy-loaded route components
- Efficient filtering using computed properties
- Debounced filter inputs
- Virtualized map rendering
- Code splitting

## Troubleshooting

### Port Already in Use
If port 9000 is occupied, Quasar will automatically use the next available port.

### API CORS Errors
The USGS API supports CORS. If you encounter CORS errors, check your browser console for specific error messages.

### Build Errors
Ensure you're using Node.js v16 or higher:
```bash
node --version
```

## Future Enhancements

Potential improvements for future versions:
- Multiple time range options (day, month, year)
- Earthquake prediction insights
- Export data to CSV/JSON
- Share filtered views via URL
- PWA support for offline access
- Dark mode theme
- Comparison between different time periods
- Notification system for major earthquakes

## License

This project is for demonstration purposes.

## Acknowledgments

- USGS for providing the earthquake data API
- Quasar Framework for the excellent UI components
- Vue.js team for the amazing framework
- ECharts for powerful charting capabilities
- OpenLayers for mapping functionality

## Contact

For questions or feedback, please open an issue in the repository.

---

**Built with ❤️ using Vue 3, Quasar, TypeScript, ECharts, and OpenLayers**
