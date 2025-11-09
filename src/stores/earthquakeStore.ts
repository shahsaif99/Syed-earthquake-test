import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { EarthquakeFeature, FilterOptions } from '../types/earthquake';
import { earthquakeApi } from '../services/earthquakeApi';
import { Notify } from 'quasar';

const STORAGE_KEY = 'earthquake_filters';

export const useEarthquakeStore = defineStore('earthquake', () => {
  // State
  const earthquakes = ref<EarthquakeFeature[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const selectedEarthquake = ref<EarthquakeFeature | null>(null);

  // Load filters from localStorage or use defaults
  const loadFiltersFromStorage = (): FilterOptions => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error loading filters from localStorage:', e);
    }
    return {
      minMagnitude: -1,
      maxMagnitude: 10,
      locationSearch: '',
    };
  };

  const filters = ref<FilterOptions>(loadFiltersFromStorage());

  // Watch for filter changes and save to localStorage
  const saveFiltersToStorage = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filters.value));
    } catch (e) {
      console.error('Error saving filters to localStorage:', e);
    }
  };

  // Computed - Filtered earthquakes based on current filters
  const filteredEarthquakes = computed(() => {
    return earthquakes.value.filter((earthquake) => {
      const magnitude = earthquake.properties.mag || 0;
      const location = earthquake.properties.place?.toLowerCase() || '';
      const searchTerm = filters.value.locationSearch.toLowerCase();

      const matchesMagnitude =
        magnitude >= filters.value.minMagnitude && magnitude <= filters.value.maxMagnitude;
      const matchesLocation = !searchTerm || location.includes(searchTerm);

      return matchesMagnitude && matchesLocation;
    });
  });

  // Computed - Statistics
  const statistics = computed(() => ({
    total: earthquakes.value.length,
    filtered: filteredEarthquakes.value.length,
    averageMagnitude:
      filteredEarthquakes.value.reduce((sum, eq) => sum + (eq.properties.mag || 0), 0) /
        filteredEarthquakes.value.length || 0,
    maxMagnitude: Math.max(
      ...filteredEarthquakes.value.map((eq) => eq.properties.mag || 0)
    ),
  }));

  // Actions
  const fetchEarthquakes = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await earthquakeApi.fetchWeeklyEarthquakes();
      earthquakes.value = response.features;

      Notify.create({
        type: 'positive',
        message: `Loaded ${response.features.length} earthquakes`,
        position: 'top-right',
        timeout: 2000,
      });
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch earthquake data';
      Notify.create({
        type: 'negative',
        message: error.value,
        position: 'top-right',
        timeout: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  const updateFilters = (newFilters: Partial<FilterOptions>) => {
    filters.value = { ...filters.value, ...newFilters };
    saveFiltersToStorage();
  };

  const resetFilters = () => {
    filters.value = {
      minMagnitude: -1,
      maxMagnitude: 10,
      locationSearch: '',
    };
    saveFiltersToStorage();
  };

  const selectEarthquake = (earthquake: EarthquakeFeature | null) => {
    selectedEarthquake.value = earthquake;
  };

  return {
    // State
    earthquakes,
    loading,
    error,
    filters,
    selectedEarthquake,
    // Computed
    filteredEarthquakes,
    statistics,
    // Actions
    fetchEarthquakes,
    updateFilters,
    resetFilters,
    selectEarthquake,
  };
});
