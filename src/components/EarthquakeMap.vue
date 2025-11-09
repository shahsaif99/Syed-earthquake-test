<template>
  <div class="earthquake-map">
    <q-card flat bordered>
      <q-card-section>
        <div class="text-h6">Earthquake Map</div>
        <div class="text-caption text-grey">
          Showing {{ filteredEarthquakes.length }} earthquakes on the map
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div ref="mapContainer" class="map-container"></div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useEarthquakeStore } from '../stores/earthquakeStore';
import { getMagnitudeRGB } from '../utils/magnitudeColors';
import { MAP_CONFIG } from '../constants/constants';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import { fromLonLat } from 'ol/proj';
import { Style, Circle, Fill, Stroke, Text } from 'ol/style';
import Overlay from 'ol/Overlay';
import type { EarthquakeFeature } from '../types/earthquake';
import 'ol/ol.css';

const earthquakeStore = useEarthquakeStore();

const mapContainer = ref<HTMLElement>();
let map: Map | null = null;
let vectorSource: VectorSource | null = null;
let popup: Overlay | null = null;

const filteredEarthquakes = computed(() => earthquakeStore.filteredEarthquakes);

const getMarkerSize = (magnitude: number | null): number => {
  if (!magnitude) return 5;
  return Math.max(5, Math.min(25, magnitude * MAP_CONFIG.MARKER_SIZE_MULTIPLIER));
};

// Create a feature for each earthquake
const createEarthquakeFeature = (earthquake: EarthquakeFeature): Feature => {
  const [lon, lat] = earthquake.geometry.coordinates;
  const feature = new Feature({
    geometry: new Point(fromLonLat([lon, lat])),
    earthquake: earthquake,
  });

  const magnitude = earthquake.properties.mag || 0;
  const [r, g, b] = getMagnitudeRGB(magnitude);
  const color = `rgba(${r}, ${g}, ${b}, 0.6)`;
  const size = getMarkerSize(magnitude);

  feature.setStyle(
    new Style({
      image: new Circle({
        radius: size,
        fill: new Fill({ color }),
        stroke: new Stroke({
          color: 'rgba(255, 255, 255, 0.8)',
          width: 2,
        }),
      }),
      text: new Text({
        text: magnitude.toFixed(1),
        fill: new Fill({ color: '#fff' }),
        font: 'bold 10px sans-serif',
        offsetY: 0,
      }),
    })
  );

  return feature;
};

// Update markers on the map
const updateMarkers = () => {
  if (!vectorSource) return;

  vectorSource.clear();

  const features = filteredEarthquakes.value.map(createEarthquakeFeature);
  vectorSource.addFeatures(features);
};

// Initialize the map
const initMap = () => {
  if (!mapContainer.value) return;

  // Create vector source and layer for earthquakes
  vectorSource = new VectorSource();

  const vectorLayer = new VectorLayer({
    source: vectorSource,
  });

  // Create the map
  map = new Map({
    target: mapContainer.value,
    layers: [
      new TileLayer({
        source: new OSM(),
      }),
      vectorLayer,
    ],
    view: new View({
      center: fromLonLat(MAP_CONFIG.DEFAULT_CENTER as [number, number]),
      zoom: MAP_CONFIG.DEFAULT_ZOOM,
    }),
  });

  // Create popup overlay
  const popupElement = document.createElement('div');
  popupElement.className = 'ol-popup';
  popupElement.style.cssText = `
    position: absolute;
    background-color: white;
    box-shadow: 0 1px 4px rgba(0,0,0,0.2);
    padding: 12px;
    border-radius: 4px;
    border: 1px solid #cccccc;
    bottom: 12px;
    left: -50px;
    min-width: 200px;
    font-size: 12px;
  `;
  popupElement.innerHTML = `
    <div id="popup-content"></div>
    <div style="text-align: right; margin-top: 8px;">
      <button id="popup-closer" style="padding: 4px 8px; cursor: pointer; border: 1px solid #ccc; background: white; border-radius: 3px;">Close</button>
    </div>
  `;

  popup = new Overlay({
    element: popupElement,
    autoPan: {
      animation: {
        duration: 250,
      },
    },
  });

  map.addOverlay(popup);

  // Handle map clicks
  map.on('click', (evt) => {
    const feature = map!.forEachFeatureAtPixel(evt.pixel, (f) => f);

    if (feature) {
      const earthquake = feature.get('earthquake') as EarthquakeFeature;
      const coordinate = evt.coordinate;

      const contentElement = popupElement.querySelector('#popup-content');
      if (contentElement) {
        contentElement.innerHTML = `
          <div style="font-weight: bold; margin-bottom: 8px; color: #027BE3;">
            ${earthquake.properties.place}
          </div>
          <div style="margin-bottom: 4px;">
            <strong>Magnitude:</strong> ${earthquake.properties.mag?.toFixed(1) || 'N/A'}
          </div>
          <div style="margin-bottom: 4px;">
            <strong>Depth:</strong> ${earthquake.geometry.coordinates[2].toFixed(2)} km
          </div>
          <div style="margin-bottom: 4px;">
            <strong>Time:</strong> ${new Date(earthquake.properties.time).toLocaleString()}
          </div>
        `;
      }

      popup!.setPosition(coordinate);

      // Add close button handler
      const closeBtn = popupElement.querySelector('#popup-closer');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          popup!.setPosition(undefined);
        });
      }
    } else {
      popup!.setPosition(undefined);
    }
  });

  // Change cursor on hover
  map.on('pointermove', (evt) => {
    const hit = map!.hasFeatureAtPixel(evt.pixel);
    map!.getTargetElement().style.cursor = hit ? 'pointer' : '';
  });

  // Initial markers
  updateMarkers();
};

// Watch for changes in filtered earthquakes
watch(
  filteredEarthquakes,
  () => {
    updateMarkers();
  },
  { deep: true }
);

onMounted(() => {
  initMap();
});
</script>

<style scoped lang="scss">
.earthquake-map {
  width: 100%;
}

.map-container {
  width: 100%;
  height: 500px;
  border-radius: 4px;
  overflow: hidden;
}
</style>
