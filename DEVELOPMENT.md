# Development Guide

## Development Workflow

### Running the Development Server

```bash
npm run dev
# or
quasar dev
```

The app will be available at `http://localhost:9000` (default port).

### Hot Module Replacement (HMR)

Quasar supports HMR out of the box. Changes to `.vue`, `.ts`, and `.scss` files will be reflected immediately without a full page reload.

### Project Architecture

#### State Management
- **Pinia Store** (`src/stores/earthquakeStore.ts`): Manages all earthquake data, filters, and loading states
- Single source of truth for the entire application
- Reactive computed properties for filtered data

#### Component Structure
1. **MainLayout.vue**: Top-level layout with header, footer, and filter controls
2. **DashboardPage.vue**: Main page with tabs for different views
3. **EarthquakeTable.vue**: Table view component
4. **EarthquakeChart.vue**: Chart visualizations
5. **EarthquakeMap.vue**: Interactive map view

#### Data Flow
```
API (USGS) → earthquakeApi.ts → earthquakeStore.ts → Components
                                         ↓
                                   localStorage (filters)
```

### Adding New Features

#### Adding a New Filter

1. Update the `FilterOptions` interface in `src/types/earthquake.ts`
2. Add the filter to the store in `src/stores/earthquakeStore.ts`
3. Update the `filteredEarthquakes` computed property
4. Add UI controls in `MainLayout.vue`

#### Adding a New Visualization

1. Create a new component in `src/components/`
2. Import the earthquake store
3. Use `filteredEarthquakes` computed property
4. Add a new tab in `DashboardPage.vue`

### Code Style

This project uses ESLint and Prettier for code quality:

```bash
# Check for linting errors
npm run lint

# Auto-fix linting issues
npm run lint -- --fix

# Format all files
npm run format
```

### TypeScript Guidelines

- Always define interfaces for data structures
- Use `computed()` for derived state
- Use `ref()` for reactive primitives
- Use `reactive()` for reactive objects (when appropriate)
- Avoid `any` types where possible

### Testing API Changes

To test with different API endpoints, modify `src/services/earthquakeApi.ts`:

```typescript
// Change to different time ranges:
// all_hour.geojson - Past Hour
// all_day.geojson - Past Day
// all_week.geojson - Past Week (default)
// all_month.geojson - Past Month
```

### Performance Considerations

1. **Filtering**: Filters use computed properties, so they're cached and only recalculate when dependencies change
2. **Map Rendering**: OpenLayers efficiently handles marker updates
3. **Chart Rendering**: ECharts uses canvas rendering for optimal performance
4. **Table Pagination**: QTable handles large datasets efficiently with built-in pagination

### Common Issues

#### TypeScript Errors

If you see TypeScript errors after adding new packages:
```bash
npm run lint
```

#### Quasar Components Not Working

Ensure the plugin is registered in `quasar.config.js` under `framework.plugins`.

#### Map Not Displaying

Check that OpenLayers CSS is imported in the component:
```typescript
import 'ol/ol.css';
```

### Build Process

#### Development Build
```bash
npm run dev
```

#### Production Build
```bash
npm run build
```

Output will be in `dist/spa/` directory.

#### Analyzing Bundle Size
```bash
quasar build --analyze
```

### Browser DevTools

#### Vue DevTools
Install the Vue DevTools browser extension to inspect:
- Component hierarchy
- Pinia store state
- Component props and data
- Events

#### Performance Profiling
Use Chrome DevTools to:
- Profile JavaScript execution
- Monitor network requests
- Check memory usage
- Analyze rendering performance

### Debugging

#### Store Debugging
Add this to any component to watch store changes:
```typescript
watch(
  () => earthquakeStore.filteredEarthquakes,
  (newVal) => console.log('Filtered earthquakes:', newVal),
  { deep: true }
);
```

#### API Debugging
Check `src/services/earthquakeApi.ts` and add console logs:
```typescript
const response = await axios.get<EarthquakeResponse>(...);
console.log('API Response:', response.data);
```

### Deployment

#### Netlify
```bash
npm run build
# Deploy dist/spa directory
```

#### Vercel
```bash
npm run build
# Deploy dist/spa directory
```

#### GitHub Pages
```bash
# Update quasar.config.js:
build: {
  publicPath: '/your-repo-name/'
}

npm run build
# Deploy dist/spa to gh-pages branch
```

### Contributing

1. Create a feature branch
2. Make your changes
3. Run linting and formatting
4. Test the application
5. Create a pull request

### Resources

- [Quasar Documentation](https://quasar.dev/)
- [Vue 3 Documentation](https://vuejs.org/)
- [Pinia Documentation](https://pinia.vuejs.org/)
- [ECharts Documentation](https://echarts.apache.org/)
- [OpenLayers Documentation](https://openlayers.org/)
- [USGS API Documentation](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php)
