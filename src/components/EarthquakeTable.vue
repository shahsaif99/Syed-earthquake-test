<template>
  <div class="earthquake-table">
    <q-table
      :rows="filteredEarthquakes"
      :columns="columns"
      row-key="id"
      :loading="loading"
      :pagination="initialPagination"
      :rows-per-page-options="[10, 25, 50, 100]"
      flat
      bordered
      @row-click="onRowClick"
      class="earthquake-table-component"
    >
      <template v-slot:body-cell-magnitude="props">
        <q-td :props="props">
          <q-badge
            :color="getMagnitudeColor(props.row.properties.mag)"
            :label="props.row.properties.mag?.toFixed(1) || 'N/A'"
          />
        </q-td>
      </template>

      <template v-slot:body-cell-time="props">
        <q-td :props="props">
          {{ formatDate(props.row.properties.time) }}
        </q-td>
      </template>
    </q-table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useEarthquakeStore } from '../stores/earthquakeStore';
import { getMagnitudeColor } from '../utils/magnitudeColors';
import { formatDate } from '../utils/dateFormatters';
import type { QTableColumn } from 'quasar';

const earthquakeStore = useEarthquakeStore();

// Local state for filters
const locationSearch = ref(earthquakeStore.filters.locationSearch);
const magnitudeRange = ref({
  min: earthquakeStore.filters.minMagnitude,
  max: earthquakeStore.filters.maxMagnitude,
});

const initialPagination = {
  rowsPerPage: 25,
};

// Computed properties
const filteredEarthquakes = computed(() => earthquakeStore.filteredEarthquakes);
const loading = computed(() => earthquakeStore.loading);

// Table columns configuration
const columns: QTableColumn[] = [
  {
    name: 'location',
    required: true,
    label: 'Location',
    align: 'left',
    field: (row) => row.properties.place,
    sortable: true,
  },
  {
    name: 'magnitude',
    label: 'Magnitude',
    align: 'center',
    field: (row) => row.properties.mag,
    sortable: true,
  },
  {
    name: 'time',
    label: 'Time',
    align: 'left',
    field: (row) => row.properties.time,
    sortable: true,
  },
  {
    name: 'depth',
    label: 'Depth (km)',
    align: 'center',
    field: (row) => row.geometry.coordinates[2],
    sortable: true,
    format: (val) => val?.toFixed(2) || 'N/A',
  },
];

const onRowClick = (_evt: Event, row: any) => {
  earthquakeStore.selectEarthquake(row);
};

// Watch for changes in store filters (from other components)
watch(
  () => earthquakeStore.filters,
  (newFilters) => {
    locationSearch.value = newFilters.locationSearch;
    magnitudeRange.value = {
      min: newFilters.minMagnitude,
      max: newFilters.maxMagnitude,
    };
  },
  { deep: true }
);
</script>

<style scoped lang="scss">
.earthquake-table {
  width: 100%;
}

.earthquake-table-component {
  :deep(tbody tr) {
    cursor: pointer;
  }

  :deep(tbody tr:hover) {
    background-color: rgba(0, 0, 0, 0.03);
  }
}
</style>
