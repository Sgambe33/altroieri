<script setup lang="ts">
import { useLayers } from '@/composables/useLayers'
import type { Layer } from '@/types/layers'

const { filteredLayers, loading, error } = useLayers()
const thumbnailBase = `${import.meta.env.BASE_URL}thumbnails/`

const thumbnailCrops: Record<string, { '--thumbnail-zoom': string; '--thumbnail-origin': string }> =
  {
    'it-to-1968': { '--thumbnail-zoom': '1.75', '--thumbnail-origin': '50% 0%' },
    'it-to-2012-2k-24bit': { '--thumbnail-zoom': '1.39', '--thumbnail-origin': '9% 0%' },
    'it-to-2015-2k-32bit': { '--thumbnail-zoom': '1.72', '--thumbnail-origin': '0% 94%' },
    'it-er-rer2022-rgb': { '--thumbnail-zoom': '1.06', '--thumbnail-origin': '0% 100%' },
    'it-er-rer2022-nir': { '--thumbnail-zoom': '1.06', '--thumbnail-origin': '0% 100%' },
  }

defineProps<{ selectedId?: string }>()
const emit = defineEmits<{ select: [layer: Layer] }>()

const scaleFormat = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 })

function formatScale(denominator: number) {
  return `1:${scaleFormat.format(denominator)}`
}

function formatYear(layer: Layer) {
  return layer.endYear && layer.endYear !== layer.year
    ? `${layer.year} - ${layer.endYear}`
    : String(layer.year)
}

function coverageLabel(layer: Layer) {
  if (layer.place) return layer.place
  if (layer.coverage === 'partial') return 'Copertura parziale'
  if (layer.coverage === 'coastal') return 'Copertura costiera'
  if (layer.coverage === 'fluvial') return 'Copertura fluviale'
  if (layer.coverage === 'regional') return 'Copertura regionale'
  if (layer.coverage === 'national') return 'Copertura nazionale'
  return 'Copertura regionale'
}
</script>

<template>
  <v-progress-linear
    v-if="loading"
    indeterminate
  />

  <v-alert
    v-else-if="error"
    type="error"
  >
    {{ error }}
  </v-alert>

  <p
    v-else-if="!filteredLayers.length"
    class="layer-empty"
  >
    Nessun livello per gli anni selezionati.
  </p>

  <ul
    v-else
    class="layer-list"
    aria-label="Livelli disponibili"
  >
    <li
      v-for="layer in filteredLayers"
      :key="layer.id"
    >
      <button
        type="button"
        class="layer-item"
        :title="layer.title"
        :aria-pressed="selectedId === layer.id"
        @click="emit('select', layer)"
      >
        <v-img
          class="layer-thumbnail"
          :src="`${thumbnailBase}${encodeURIComponent(layer.id)}.webp`"
          :style="thumbnailCrops[layer.id]"
          width="52"
          height="52"
          alt=""
          cover
        >
          <template #error>
            <div
              class="layer-thumbnail-fallback"
              aria-hidden="true"
            >
              <v-icon
                icon="image"
                size="20"
              />
            </div>
          </template>
        </v-img>

        <span class="layer-description">
          <span class="layer-title">{{ formatYear(layer) }}</span>
          <span class="layer-meta">
            <span>{{ coverageLabel(layer) }}</span>
            <span
              v-if="layer.scale"
              class="layer-scale"
              >Dettaglio {{ formatScale(layer.scale) }}</span
            >
          </span>
          <span
            v-if="layer.maxScaleDenominator"
            class="layer-limit"
          >
            Visibile fino a {{ formatScale(layer.maxScaleDenominator) }}
          </span>
        </span>

        <v-icon
          class="layer-selection"
          size="20"
          aria-hidden="true"
          :icon="selectedId === layer.id ? 'check_circle' : 'radio_button_unchecked'"
        />
      </button>
    </li>
  </ul>
</template>

<style scoped>
.layer-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 8px 12px 16px;
  list-style: none;
}

.layer-item {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) 20px;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 76px;
  padding: 10px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.14);
  border-radius: 14px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  text-align: start;
  cursor: pointer;
}

.layer-item:hover,
.layer-item[aria-pressed='true'] {
  background: rgba(var(--v-theme-primary), 0.08);
}

.layer-item[aria-pressed='true'] {
  border-color: rgba(var(--v-theme-primary), 0.65);
}

.layer-item:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.layer-thumbnail {
  overflow: hidden;
  border-radius: 10px;
  background: rgba(var(--v-theme-on-surface), 0.06);
}

.layer-thumbnail :deep(.v-img__img) {
  transform: scale(var(--thumbnail-zoom, 1));
  transform-origin: var(--thumbnail-origin, center);
}

.layer-thumbnail-fallback {
  display: grid;
  height: 100%;
  place-items: center;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.layer-description {
  display: grid;
  gap: 3px;
  overflow-wrap: anywhere;
}

.layer-title {
  font-size: 0.875rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
}

.layer-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
  color: rgba(var(--v-theme-on-surface), 0.72);
}

.layer-meta,
.layer-limit {
  font-size: 0.75rem;
  line-height: 1.35;
}

.layer-scale,
.layer-limit {
  font-variant-numeric: tabular-nums;
}

.layer-scale {
  white-space: nowrap;
}

.layer-limit,
.layer-selection {
  color: rgba(var(--v-theme-on-surface), 0.65);
}

.layer-item[aria-pressed='true'] .layer-selection {
  color: rgb(var(--v-theme-primary));
}

.layer-empty {
  padding: 16px;
  color: rgba(var(--v-theme-on-surface), 0.72);
  font-size: 0.875rem;
}
</style>
