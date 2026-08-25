<template>
  <div class="weather-env-wrapper">
    <!-- 主天气概览 -->
    <div class="main-weather-row">
      <div class="weather-icon-box">
        <span class="weather-emoji">{{ getWeatherIcon(weatherData.weather) }}</span>
      </div>

      <div class="weather-temp-info">
        <div class="temp-big">
          <span class="num">{{ weatherData.temperature }}</span>
          <span class="unit">°C</span>
        </div>
        <div class="weather-desc-line">
          <span class="city-name">{{ weatherData.city }}</span>
          <span class="weather-text">{{ weatherData.weather }}</span>
        </div>
      </div>

      <div class="aqi-pill-box">
        <div class="aqi-badge">
          <span class="aqi-label">AQI</span>
          <span class="aqi-val">{{ weatherData.aqi }}</span>
          <span class="aqi-level-tag">{{ weatherData.aqiLevel }}</span>
        </div>
      </div>
    </div>

    <!-- 四维微环境传感器数据 -->
    <div class="env-sensors-grid">
      <div class="sensor-card">
        <span class="sensor-icon">💧</span>
        <div class="sensor-meta">
          <span class="sensor-name">相对湿度</span>
          <span class="sensor-val">{{ weatherData.humidity }}%</span>
        </div>
      </div>
      <div class="sensor-card">
        <span class="sensor-icon">💨</span>
        <div class="sensor-meta">
          <span class="sensor-name">实时风速</span>
          <span class="sensor-val">{{ weatherData.windSpeed }}</span>
        </div>
      </div>
      <div class="sensor-card">
        <span class="sensor-icon">🌫️</span>
        <div class="sensor-meta">
          <span class="sensor-name">PM2.5</span>
          <span class="sensor-val">18 μg/m³</span>
        </div>
      </div>
      <div class="sensor-card">
        <span class="sensor-icon">☀️</span>
        <div class="sensor-meta">
          <span class="sensor-name">紫外线</span>
          <span class="sensor-val">弱 (2级)</span>
        </div>
      </div>
    </div>

    <!-- 底部未来时段气温趋势 -->
    <div class="forecast-timeline">
      <div
        v-for="(item, idx) in forecastList"
        :key="idx"
        class="forecast-item"
      >
        <span class="fc-time">{{ item.time }}</span>
        <span class="fc-icon">{{ item.icon }}</span>
        <span class="fc-temp">{{ item.temp }}°C</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { WeatherData } from '@/types/screen'

const props = defineProps<{
  data?: Partial<WeatherData>
  config?: Record<string, any>
}>()

const defaultWeather: WeatherData = {
  city: '深圳·科技园',
  temperature: 26,
  weather: '多云转晴',
  humidity: 62,
  aqi: 28,
  aqiLevel: '优',
  windSpeed: '东南风 3级',
}

const weatherData = computed<WeatherData>(() => {
  return { ...defaultWeather, ...props.data }
})

const forecastList = [
  { time: '12:00', icon: '☀️', temp: 28 },
  { time: '15:00', icon: '⛅', temp: 27 },
  { time: '18:00', icon: '🌤️', temp: 25 },
  { time: '21:00', icon: '🌙', temp: 23 },
]

function getWeatherIcon(weatherStr: string) {
  if (weatherStr.includes('雨')) return '🌧️'
  if (weatherStr.includes('雷')) return '⛈️'
  if (weatherStr.includes('雪')) return '❄️'
  if (weatherStr.includes('阴') || weatherStr.includes('云')) return '⛅'
  return '☀️'
}
</script>

<style scoped>
.weather-env-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
}

/* 主天气行 */
.main-weather-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 6px;
  background: rgba(0, 240, 255, 0.04);
  border-radius: 4px;
}

.weather-icon-box {
  font-size: 32px;
  filter: drop-shadow(0 0 8px rgba(0, 240, 255, 0.5));
}

.weather-temp-info {
  display: flex;
  flex-direction: column;
}
.temp-big {
  display: flex;
  align-items: baseline;
}
.temp-big .num {
  font-size: 28px;
  font-weight: 800;
  color: #00f0ff;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}
.temp-big .unit {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  margin-left: 2px;
}

.weather-desc-line {
  display: flex;
  gap: 6px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
}
.city-name {
  color: #76d7ea;
}

.aqi-badge {
  background: rgba(82, 196, 26, 0.15);
  border: 1px solid rgba(82, 196, 26, 0.4);
  padding: 4px 8px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}
.aqi-label {
  color: rgba(255, 255, 255, 0.6);
}
.aqi-val {
  color: #52c41a;
  font-weight: bold;
}
.aqi-level-tag {
  background: #52c41a;
  color: #000;
  padding: 1px 4px;
  border-radius: 2px;
  font-size: 9px;
  font-weight: bold;
}

/* 传感器四格 */
.env-sensors-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  margin: 6px 0;
}

.sensor-card {
  background: rgba(0, 30, 60, 0.4);
  border: 1px solid rgba(0, 240, 255, 0.12);
  border-radius: 4px;
  padding: 6px 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.sensor-icon {
  font-size: 16px;
}
.sensor-meta {
  display: flex;
  flex-direction: column;
}
.sensor-name {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.45);
}
.sensor-val {
  font-size: 12px;
  font-weight: 600;
  color: #e6f7ff;
}

/* 底部时段预报 */
.forecast-timeline {
  display: flex;
  justify-content: space-between;
  padding: 4px 6px;
  background: rgba(0, 240, 255, 0.03);
  border-top: 1px solid rgba(0, 240, 255, 0.1);
  border-radius: 4px;
}

.forecast-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-size: 10px;
}
.fc-time {
  color: rgba(255, 255, 255, 0.4);
}
.fc-icon {
  font-size: 12px;
}
.fc-temp {
  color: #00f0ff;
  font-weight: bold;
}
</style>
