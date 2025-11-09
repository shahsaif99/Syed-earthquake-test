<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useEarthquakeStore } from './stores/earthquakeStore';

const earthquakeStore = useEarthquakeStore();

onMounted(() => {
  // Fetch earthquake data when app loads
  earthquakeStore.fetchEarthquakes();
});
</script>
