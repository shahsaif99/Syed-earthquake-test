<template>
  <div class="earthquake-chart">
    <q-card flat bordered>
      <q-card-section>
        <div class="text-h6">Earthquake Magnitude Over Time</div>
        <div class="text-caption text-grey">
          Showing {{ filteredEarthquakes.length }} earthquakes
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <v-chart
          ref="chartRef"
          :option="chartOption"
          :loading="loading"
          autoresize
          style="height: 400px"
        />
      </q-card-section>
    </q-card>

    <q-card flat bordered class="q-mt-md">
      <q-card-section>
        <div class="text-h6">Earthquakes by Magnitude Range</div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <v-chart
          ref="barChartRef"
          :option="barChartOption"
          :loading="loading"
          autoresize
          style="height: 300px"
        />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart, BarChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
} from 'echarts/components';
import VChart from 'vue-echarts';
import { useEarthquakeStore } from '../stores/earthquakeStore';
import { MAGNITUDE_RANGES } from '../constants/constants';
import { format } from 'date-fns';
import type { EChartsCoreOption } from 'echarts';

// Register ECharts components
use([
  CanvasRenderer,
  LineChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
]);

const earthquakeStore = useEarthquakeStore();

const chartRef = ref();
const barChartRef = ref();

// Computed properties
const filteredEarthquakes = computed(() => earthquakeStore.filteredEarthquakes);
const loading = computed(() => earthquakeStore.loading);

// Prepare data for line chart (magnitude over time)
const chartData = computed(() => {
  const data = filteredEarthquakes.value
    .map((eq) => ({
      time: eq.properties.time,
      magnitude: eq.properties.mag || 0,
      place: eq.properties.place,
    }))
    .sort((a, b) => a.time - b.time);

  return {
    times: data.map((d) => format(new Date(d.time), 'MMM dd HH:mm')),
    magnitudes: data.map((d) => d.magnitude),
    places: data.map((d) => d.place),
  };
});

// Prepare data for bar chart (earthquakes by magnitude range)
const barChartData = computed(() => {
  const ranges = [
    { label: `< ${MAGNITUDE_RANGES.MINOR}`, min: -Infinity, max: MAGNITUDE_RANGES.MINOR },
    { label: `${MAGNITUDE_RANGES.MINOR} - ${MAGNITUDE_RANGES.LIGHT}`, min: MAGNITUDE_RANGES.MINOR, max: MAGNITUDE_RANGES.LIGHT },
    { label: `${MAGNITUDE_RANGES.LIGHT} - ${MAGNITUDE_RANGES.MODERATE}`, min: MAGNITUDE_RANGES.LIGHT, max: MAGNITUDE_RANGES.MODERATE },
    { label: `${MAGNITUDE_RANGES.MODERATE} - ${MAGNITUDE_RANGES.STRONG}`, min: MAGNITUDE_RANGES.MODERATE, max: MAGNITUDE_RANGES.STRONG },
    { label: `≥ ${MAGNITUDE_RANGES.STRONG}`, min: MAGNITUDE_RANGES.STRONG, max: Infinity },
  ];

  const counts = ranges.map((range) => {
    return filteredEarthquakes.value.filter((eq) => {
      const mag = eq.properties.mag || 0;
      return mag >= range.min && mag < range.max;
    }).length;
  });

  return {
    labels: ranges.map((r) => r.label),
    counts,
  };
});

// Line chart configuration
const chartOption = computed<EChartsCoreOption>(() => ({
  tooltip: {
    trigger: 'axis',
    formatter: (params: any) => {
      const param = params[0];
      const index = param.dataIndex;
      return `
        <strong>${chartData.value.places[index]}</strong><br/>
        Time: ${param.axisValue}<br/>
        Magnitude: ${param.value}
      `;
    },
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '15%',
    containLabel: true,
  },
  xAxis: {
    type: 'category',
    data: chartData.value.times,
    axisLabel: {
      rotate: 45,
      interval: Math.floor(chartData.value.times.length / 10),
    },
  },
  yAxis: {
    type: 'value',
    name: 'Magnitude',
  },
  dataZoom: [
    {
      type: 'slider',
      show: true,
      start: 0,
      end: 100,
    },
  ],
  series: [
    {
      name: 'Magnitude',
      type: 'line',
      data: chartData.value.magnitudes,
      smooth: true,
      itemStyle: {
        color: '#027BE3',
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(2, 123, 227, 0.3)' },
            { offset: 1, color: 'rgba(2, 123, 227, 0.1)' },
          ],
        },
      },
    },
  ],
}));

// Bar chart configuration
const barChartOption = computed<EChartsCoreOption>(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow',
    },
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true,
  },
  xAxis: {
    type: 'category',
    data: barChartData.value.labels,
  },
  yAxis: {
    type: 'value',
    name: 'Count',
  },
  series: [
    {
      name: 'Earthquakes',
      type: 'bar',
      data: barChartData.value.counts,
      itemStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#FF6B6B' },
            { offset: 1, color: '#4ECDC4' },
          ],
        },
      },
    },
  ],
}));
</script>

<style scoped lang="scss">
.earthquake-chart {
  width: 100%;
}
</style>
