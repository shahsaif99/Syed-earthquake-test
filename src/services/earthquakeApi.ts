import axios from 'axios';
import type { EarthquakeResponse } from '../types/earthquake';

const API_BASE_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0';

export const earthquakeApi = {
  async fetchWeeklyEarthquakes(): Promise<EarthquakeResponse> {
    const response = await axios.get<EarthquakeResponse>(
      `${API_BASE_URL}/summary/all_week.geojson`
    );
    return response.data;
  },
};
