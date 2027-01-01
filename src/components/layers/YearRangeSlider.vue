<script setup lang="ts">
import { computed } from 'vue'
import { useLayers } from '@/composables/useLayers'

const { yearRange, layerCounts } = useLayers()

const ticks = {
  1954: '1954',
  1970: '1970',
  1990: '1990',
  2010: '2010',
  2025: '2025',
}

const minYear = 1954
const maxYear = 2025

const bars = computed(layerCounts)
const maxCount = computed(() => Math.max(1, ...bars.value.map((l) => l.count)))
</script>

<template>
  <div class="pa-3">
    <span>{{ yearRange[0] }} - {{ yearRange[1] }}</span>

    <div class="histogram mt-4">
      <div
        v-for="l in bars"
        :key="l.year"
        class="bar"
        :class="{ active: l.year >= yearRange[0] && l.year <= yearRange[1] }"
        :style="{
          left: `${((l.year - minYear) / (maxYear - minYear)) * 100}%`,
          height: `${(l.count / maxCount) * 100}%`,
        }"
      />
    </div>

    <v-range-slider
      v-model="yearRange"
      :min="minYear"
      :max="maxYear"
      :ticks="ticks"
      :step="1"
      show-ticks="always"
      tick-size="4"
      color="primary"
    />
  </div>
</template>

<style scoped>
/* layer histogram */
.histogram {
  position: relative;
  height: 32px;
  margin-inline: 8px;
}

.bar {
  position: absolute;
  bottom: 0;
  width: 4px;
  transform: translateX(-50%);
  border-radius: 2px 2px 0 0;
  background: rgb(var(--v-theme-on-surface));
  opacity: 0.15;
  transition:
    background-color 0.2s,
    opacity 0.2s;
}

.bar.active {
  background: rgb(var(--v-theme-primary));
  opacity: 0.65;
}
</style>
