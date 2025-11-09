<template>
  <q-page class="q-pa-md">
    <!-- Loading State -->
    <div v-if="loading && earthquakes.length === 0" class="row justify-center q-mt-xl">
      <q-spinner-gears color="primary" size="80px" />
      <div class="full-width text-center q-mt-md text-h6 text-grey-7">
        Loading earthquake data...
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="row justify-center q-mt-xl">
      <q-banner class="bg-negative text-white" style="max-width: 600px">
        <template v-slot:avatar>
          <q-icon name="error" color="white" />
        </template>
        <div class="text-h6">Error Loading Data</div>
        <div class="q-mt-sm">{{ error }}</div>
        <template v-slot:action>
          <q-btn flat label="Retry" @click="retryFetch" />
        </template>
      </q-banner>
    </div>

    <!-- Dashboard Content -->
    <div v-else>
      <!-- Statistics Cards -->
      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-h6 text-primary">
                <q-icon name="public" size="sm" class="q-mr-xs" />
                {{ statistics.total }}
              </div>
              <div class="text-caption text-grey-7">Total Earthquakes</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-h6 text-green">
                <q-icon name="filter_alt" size="sm" class="q-mr-xs" />
                {{ statistics.filtered }}
              </div>
              <div class="text-caption text-grey-7">Filtered Results</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-h6 text-orange">
                <q-icon name="trending_up" size="sm" class="q-mr-xs" />
                {{ statistics.averageMagnitude.toFixed(2) }}
              </div>
              <div class="text-caption text-grey-7">Average Magnitude</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-h6 text-red">
                <q-icon name="warning" size="sm" class="q-mr-xs" />
                {{ statistics.maxMagnitude.toFixed(2) }}
              </div>
              <div class="text-caption text-grey-7">Max Magnitude</div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Tabs for different views -->
      <q-card flat bordered>
        <q-tabs
          v-model="activeTab"
          dense
          class="text-grey"
          active-color="primary"
          indicator-color="primary"
          align="justify"
        >
          <q-tab name="table" icon="table_chart" label="Table View" />
          <q-tab name="chart" icon="bar_chart" label="Charts" />
          <q-tab name="map" icon="map" label="Map" />
        </q-tabs>

        <q-separator />

        <q-tab-panels v-model="activeTab" animated>
          <q-tab-panel name="table" class="q-pa-none">
            <EarthquakeTable />
          </q-tab-panel>

          <q-tab-panel name="chart">
            <EarthquakeChart />
          </q-tab-panel>

          <q-tab-panel name="map" class="q-pa-none">
            <EarthquakeMap />
          </q-tab-panel>
        </q-tab-panels>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useEarthquakeStore } from '../stores/earthquakeStore';
import EarthquakeTable from '../components/EarthquakeTable.vue';
import EarthquakeChart from '../components/EarthquakeChart.vue';
import EarthquakeMap from '../components/EarthquakeMap.vue';

const earthquakeStore = useEarthquakeStore();

const activeTab = ref('table');

// Computed
const earthquakes = computed(() => earthquakeStore.earthquakes);
const loading = computed(() => earthquakeStore.loading);
const error = computed(() => earthquakeStore.error);
const statistics = computed(() => earthquakeStore.statistics);

// Methods
const retryFetch = () => {
  earthquakeStore.fetchEarthquakes();
};
</script>
