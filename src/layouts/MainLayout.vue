<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-toolbar-title>
          <q-icon name="public" size="sm" class="q-mr-sm" />
          <span class="gt-xs">Earthquake Dashboard</span>
          <span class="lt-sm">Dashboard</span>
        </q-toolbar-title>

        <q-space />

        <!-- Desktop Stats -->
        <div class="gt-xs">
          <q-chip v-if="!loading" outline color="white" text-color="white" icon="event">
            {{ statistics.total }} Total
          </q-chip>

          <q-chip v-if="!loading" outline color="white" text-color="white" icon="filter_alt">
            {{ statistics.filtered }} Filtered
          </q-chip>
        </div>

        <!-- Mobile Stats Icon -->
        <q-btn flat round dense icon="info" class="lt-sm">
          <q-menu>
            <q-list style="min-width: 150px">
              <q-item>
                <q-item-section>
                  <q-item-label caption>Total</q-item-label>
                  <q-item-label>{{ statistics.total }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-item>
                <q-item-section>
                  <q-item-label caption>Filtered</q-item-label>
                  <q-item-label>{{ statistics.filtered }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>

        <q-btn
          flat
          round
          dense
          icon="refresh"
          @click="refreshData"
          :loading="loading"
        >
          <q-tooltip>Refresh Data</q-tooltip>
        </q-btn>
      </q-toolbar>

      <!-- Filter Bar - Desktop -->
      <q-toolbar class="bg-primary-dark gt-xs">
        <q-input
          v-model="localLocationSearch"
          outlined
          dense
          label="Search Location"
          bg-color="white"
          class="q-mr-md"
          style="min-width: 200px; max-width: 300px"
          clearable
          @update:model-value="updateLocationFilter"
        >
          <template v-slot:prepend>
            <q-icon name="search" />
          </template>
        </q-input>

        <div class="text-white q-mr-md" style="min-width: 120px">
          Mag: {{ filters.minMagnitude?.toFixed(1) || '-1.0' }} - {{ filters.maxMagnitude?.toFixed(1) || '10.0' }}
        </div>

        <q-range
          v-model="localMagnitudeRange"
          :min="-1"
          :max="10"
          :step="0.1"
          color="white"
          label
          label-always
          style="min-width: 250px; max-width: 400px"
          class="q-mr-md"
          @update:model-value="updateMagnitudeFilter"
        />

        <q-btn
          flat
          dense
          label="Reset"
          icon="clear"
          @click="resetFilters"
        />
      </q-toolbar>

      <!-- Filter Bar - Mobile -->
      <div class="lt-sm bg-primary-dark">
        <q-expansion-item
          expand-separator
          icon="filter_alt"
          label="Filters"
          default-opened
          header-class="text-white"
          expand-icon-class="text-white"
        >
          <q-card class="bg-primary-dark text-white">
            <q-card-section>
              <q-input
                v-model="localLocationSearch"
                outlined
                dense
                label="Search Location"
                bg-color="white"
                class="q-mb-md full-width"
                clearable
                @update:model-value="updateLocationFilter"
              >
                <template v-slot:prepend>
                  <q-icon name="search" />
                </template>
              </q-input>

              <div class="text-caption q-mb-sm">
                Magnitude: {{ filters.minMagnitude?.toFixed(1) || '-1.0' }} - {{ filters.maxMagnitude?.toFixed(1) || '10.0' }}
              </div>

              <q-range
                v-model="localMagnitudeRange"
                :min="-1"
                :max="10"
                :step="0.1"
                color="white"
                label
                label-always
                class="q-mb-md"
                @update:model-value="updateMagnitudeFilter"
              />

              <q-btn
                flat
                dense
                label="Reset Filters"
                icon="clear"
                @click="resetFilters"
                color="white"
                class="full-width"
              />
            </q-card-section>
          </q-card>
        </q-expansion-item>
      </div>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>

    <q-footer elevated class="bg-grey-8 text-white">
      <q-toolbar>
        <q-toolbar-title class="text-caption">
          Data source: USGS Earthquake API
          <q-icon name="info" size="xs" class="q-ml-xs">
            <q-tooltip>
              Updates every minute from earthquake.usgs.gov
            </q-tooltip>
          </q-icon>
        </q-toolbar-title>
        <div class="text-caption">
          Last updated: {{ lastUpdated }}
        </div>
      </q-toolbar>
    </q-footer>

    <!-- Earthquake Detail Modal -->
    <q-dialog v-model="showDetailDialog" position="right">
      <q-card style="width: 400px">
        <q-card-section class="bg-primary text-white">
          <div class="text-h6">Earthquake Details</div>
        </q-card-section>

        <q-separator />

        <q-card-section v-if="selectedEarthquake">
          <div class="q-mb-md">
            <div class="text-overline text-grey-7">Location</div>
            <div class="text-body1">{{ selectedEarthquake.properties.place }}</div>
          </div>

          <div class="q-mb-md">
            <div class="text-overline text-grey-7">Magnitude</div>
            <q-badge
              :color="getMagnitudeColor(selectedEarthquake.properties.mag)"
              :label="selectedEarthquake.properties.mag?.toFixed(2) || 'N/A'"
              class="text-h6"
            />
          </div>

          <div class="q-mb-md">
            <div class="text-overline text-grey-7">Time</div>
            <div class="text-body1">
              {{ formatDateTime(selectedEarthquake.properties.time) }}
            </div>
          </div>

          <div class="q-mb-md">
            <div class="text-overline text-grey-7">Depth</div>
            <div class="text-body1">
              {{ selectedEarthquake.geometry.coordinates[2].toFixed(2) }} km
            </div>
          </div>

          <div class="q-mb-md">
            <div class="text-overline text-grey-7">Coordinates</div>
            <div class="text-body2">
              Latitude: {{ selectedEarthquake.geometry.coordinates[1].toFixed(4) }}<br />
              Longitude: {{ selectedEarthquake.geometry.coordinates[0].toFixed(4) }}
            </div>
          </div>

          <div v-if="selectedEarthquake.properties.tsunami" class="q-mb-md">
            <q-banner class="bg-red-1 text-red">
              <template v-slot:avatar>
                <q-icon name="warning" color="red" />
              </template>
              Tsunami Warning
            </q-banner>
          </div>

          <div class="q-mb-md">
            <div class="text-overline text-grey-7">Status</div>
            <q-chip
              :color="selectedEarthquake.properties.status === 'reviewed' ? 'green' : 'orange'"
              text-color="white"
              :label="selectedEarthquake.properties.status"
            />
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right">
          <q-btn
            v-if="selectedEarthquake"
            flat
            label="View on USGS"
            color="primary"
            icon="open_in_new"
            :href="selectedEarthquake.properties.url"
            target="_blank"
          />
          <q-btn flat label="Close" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useEarthquakeStore } from '../stores/earthquakeStore';
import { getMagnitudeColor } from '../utils/magnitudeColors';
import { formatDateTime } from '../utils/dateFormatters';
import { format } from 'date-fns';

const earthquakeStore = useEarthquakeStore();

// Local state
const localLocationSearch = ref(earthquakeStore.filters.locationSearch);
const localMagnitudeRange = ref({
  min: earthquakeStore.filters.minMagnitude,
  max: earthquakeStore.filters.maxMagnitude,
});
const showDetailDialog = ref(false);
const lastUpdated = ref(format(new Date(), 'MMM dd, yyyy HH:mm:ss'));

// Computed
const loading = computed(() => earthquakeStore.loading);
const statistics = computed(() => earthquakeStore.statistics);
const filters = computed(() => earthquakeStore.filters);
const selectedEarthquake = computed(() => earthquakeStore.selectedEarthquake);

// Watch for selected earthquake changes
watch(selectedEarthquake, (newVal) => {
  if (newVal) {
    showDetailDialog.value = true;
  }
});

// Watch for store filter changes
watch(
  () => earthquakeStore.filters,
  (newFilters) => {
    localLocationSearch.value = newFilters.locationSearch;
    localMagnitudeRange.value = {
      min: newFilters.minMagnitude,
      max: newFilters.maxMagnitude,
    };
  },
  { deep: true }
);

// Methods
const refreshData = async () => {
  await earthquakeStore.fetchEarthquakes();
  lastUpdated.value = format(new Date(), 'MMM dd, yyyy HH:mm:ss');
};

const updateLocationFilter = (value: string | number | null) => {
  earthquakeStore.updateFilters({ locationSearch: String(value || '') });
};

const updateMagnitudeFilter = (value: { min: number; max: number }) => {
  earthquakeStore.updateFilters({
    minMagnitude: value.min,
    maxMagnitude: value.max,
  });
};

const resetFilters = () => {
  earthquakeStore.resetFilters();
};
</script>

<style scoped lang="scss">
.bg-primary-dark {
  background-color: darken(#027be3, 5%);
}
</style>
