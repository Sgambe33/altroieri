<script setup lang="ts">
import { ref } from 'vue'
import { useCatalog } from '@/composables/useCatalog'
import { useLayers } from '@/composables/useLayers'

const areaPickerOpen = defineModel<boolean>({ required: true })
const opened = ref(['Italia'])
const { catalog } = useCatalog()
const { loadArea, error } = useLayers()

async function selectArea(source: string | null) {
  if (!source) return

  await loadArea(source)

  if (!error.value) {
    areaPickerOpen.value = false
  }
}
</script>

<template>
  <v-sheet
    v-if="areaPickerOpen"
    class="area-overlay d-flex flex-column pa-2"
  >
    <v-text-field
      append-inner-icon="search"
      variant="outlined"
      rounded="lg"
      density="comfortable"
      hide-details
      placeholder="Cerca paese o regione"
      class="flex-grow-0"
    />
    <v-list
      v-model:opened="opened"
      density="comfortable"
      class="flex-grow-1 overflow-y-auto"
    >
      <v-list-group
        v-for="country in catalog?.countries"
        :key="country.id"
        :value="country.name"
      >
        <template #activator="{ props }">
          <v-list-item
            v-bind="props"
            :title="country.name"
            :subtitle="`${country.regions.length} regioni`"
          />
        </template>
        <v-list-item
          :title="`Tutta ${country.name}`"
          :disabled="!country.source"
        >
          <template #append>
            <span class="text-caption text-medium-emphasis font-italic">
              {{ country.source ? 'Tutto il paese' : 'In arrivo' }}
            </span>
          </template>
        </v-list-item>

        <v-list-item
          v-for="region in country.regions"
          :key="region.id"
          :title="region.name"
          :disabled="!region.source"
          @click="selectArea(region.source)"
        >
          <template #append>
            <span class="text-caption text-medium-emphasis font-italic">
              {{ region.source ? '✓ X livelli' : 'In arrivo' }}
            </span>
          </template>
        </v-list-item>
      </v-list-group>
    </v-list>
  </v-sheet>
</template>

<style scoped>
.area-overlay {
  position: absolute;
  inset: 64px 0 0 0;
  z-index: 5;
  width: 95%;
  box-shadow:
    0 2px 6px rgba(0, 0, 0, 0.12),
    0 8px 24px rgba(0, 0, 0, 0.14);
  justify-self: center;
  border-radius: 16px;
}
</style>
