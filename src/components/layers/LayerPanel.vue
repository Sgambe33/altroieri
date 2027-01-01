<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useCatalog } from '@/composables/useCatalog'
import { useLayers } from '@/composables/useLayers'
import AreaPicker from './AreaPicker.vue'
import LayerList from './LayerList.vue'
import YearRangeSlider from './YearRangeSlider.vue'
import { useMap } from '@/composables/useMap'
import type { Layer } from '@/types/layers'

const { activeLayerA, activeLayerB, setMapA, setMapB } = useMap()

const emit = defineEmits<{ close: [] }>()
const areaPickerOpen = ref(false)
const { loadCatalog } = useCatalog()
const { area, loadArea } = useLayers()
const mapSlot = ref<'a' | 'b'>('a')
const coverage = ref<'near' | 'all'>('all')

const selectedId = computed(
  () => (mapSlot.value === 'a' ? activeLayerA.value : activeLayerB.value)?.id,
)

function selectLayer(layer: Layer) {
  const service = area.value?.services[layer.serviceId]
  if (!service) return

  if (mapSlot.value === 'a') setMapA(service, layer)
  else setMapB(service, layer)
}

onMounted(async () => {
  await loadCatalog()

  if (!area.value) {
    await loadArea('/layers/it/toscana.json')
  }
})
</script>

<template>
  <div class="layer-panel">
    <div>
      <v-toolbar
        color="transparent"
        density="comfortable"
      >
        <v-toolbar-title>Livelli mappa</v-toolbar-title>
        <v-btn
          @click="areaPickerOpen = !areaPickerOpen"
          :append-icon="areaPickerOpen ? 'arrow_drop_up' : 'arrow_drop_down'"
          variant="tonal"
          >{{ area?.name ?? 'Seleziona area' }}</v-btn
        >
        <v-btn
          icon="close"
          aria-label="Chiudi i livelli"
          @click="emit('close')"
        />
      </v-toolbar>

      <AreaPicker v-model="areaPickerOpen" />

      <v-btn-toggle
        v-model="mapSlot"
        mandatory
        class="w-100 d-flex"
        rounded="lg"
      >
        <v-btn
          value="a"
          class="flex-1-1-0"
          >Sinistra</v-btn
        >
        <v-btn
          value="b"
          class="flex-1-1-0"
          >Destra</v-btn
        >
      </v-btn-toggle>

      <YearRangeSlider />

      <v-btn-toggle
        mandatory
        class="w-100 d-flex"
        rounded="lg"
        v-model="coverage"
      >
        <v-btn
          class="flex-1-1-0"
          value="near"
          >In quest'area • 27</v-btn
        >
        <v-btn
          class="flex-1-1-0"
          value="all"
          >Tutta la Toscana • 36</v-btn
        >
      </v-btn-toggle>
    </div>

    <div class="layer-results">
      <LayerList
        :selected-id="selectedId"
        @select="selectLayer"
      />
    </div>
  </div>
</template>

<style scoped>
.layer-panel {
  position: relative;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  height: 100%;
  overflow: hidden;
}

.layer-results {
  overflow-y: auto;
  overscroll-behavior: contain;
}
</style>
