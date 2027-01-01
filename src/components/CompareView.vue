<script setup lang="ts">
import { useMap } from '@/composables/useMap'
import MapView from './MapView.vue'
import { useRouter } from 'vue-router'
import { computed, ref } from 'vue'
import LayerPanel from './layers/LayerPanel.vue'
import { useDisplay } from 'vuetify'

const { xs } = useDisplay()
const router = useRouter()
const {
  ratio,
  isDividerVertical,
  setRatioFromPointer,
  toggleOverlay,
  swapLayers,
  flipDivider,
  moveToUserPosition,
  isOverlayVisible,
  activeLayerA,
  activeLayerB,
} = useMap()

const panelOpen = ref(false)

function startDrag(e: PointerEvent) {
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}

function drag(e: PointerEvent) {
  if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
    setRatioFromPointer(e.clientX, e.clientY)
  }
}

function goToTimeline() {
  router.push('/timeline')
}

const overlayIcon = computed(() => (isOverlayVisible() ? 'directions' : 'directions_off'))
</script>

<template>
  <v-navigation-drawer
    v-model="panelOpen"
    width="400"
    :mobile="false"
    v-if="!xs"
  >
    <LayerPanel @close="panelOpen = false" />
  </v-navigation-drawer>
  <v-main>
    <div
      class="map-area"
      :class="{ 'with-sheet': xs && panelOpen }"
    >
      <MapView />

      <!-- split divider -->
      <div
        id="divider"
        :class="isDividerVertical ? 'vertical' : 'horizontal'"
        :style="{ '--ratio': ratio }"
        style="background-color: black"
        @pointerdown="startDrag"
        @pointermove="drag"
      >
        <v-btn
          icon="drag_indicator"
          size="small"
          variant="flat"
          color="blue"
        ></v-btn>
      </div>

      <!-- top left: search + scope button -->
      <div id="top-left">
        <v-text-field
          rounded="pill"
          append-inner-icon="search"
          variant="solo"
          hide-details
          style="width: 100%"
          v-on:click:prepend-inner="panelOpen = !panelOpen"
          placeholder="Cerca un posto"
        >
          <template #prepend-inner>
            <v-btn
              icon="menu"
              variant="text"
              size="small"
              aria-label="Livelli mappa"
              :aria-expanded="panelOpen"
              @mousedown.stop.prevent
              @click.stop="panelOpen = !panelOpen"
            /> </template
        ></v-text-field>
      </div>

      <!-- bottom left: current layers -->
      <v-btn
        v-if="!(xs && panelOpen)"
        id="info"
        rounded="lg"
        prepend-icon="splitscreen"
        variant="flat"
      >
        <p>
          {{ isDividerVertical ? 'Sinistra' : 'Sopra' }}: {{ activeLayerA?.year ?? '—' }}<br />
          {{ isDividerVertical ? 'Destra' : 'Sotto' }}: {{ activeLayerB?.year ?? '—' }}
        </p>
      </v-btn>

      <!-- bottom right: tool buttons -->
      <div
        id="tools"
        v-if="!(xs && panelOpen)"
      >
        <v-btn-group direction="vertical">
          <v-btn
            icon
            variant="flat"
            class="rounded-lg"
            rounded="b-0"
            color="blue"
            @click="toggleOverlay"
          >
            <v-icon>{{ overlayIcon }}</v-icon>
          </v-btn>
          <v-btn
            icon
            variant="flat"
            class="rounded-lg"
            rounded="t-0 b-0"
            color="blue"
            @click="swapLayers"
          >
            <v-icon
              icon="sync_alt"
              :style="{
                transform: `rotate(${isDividerVertical ? 0 : 90}deg)`,
                transition: 'transform 0.3s',
              }"
            ></v-icon
          ></v-btn>
          <v-btn
            icon
            variant="flat"
            class="rounded-lg"
            rounded="t-0 b-0"
            color="blue"
            @click="flipDivider"
          >
            <v-icon
              icon="splitscreen"
              :style="{
                transform: `rotate(${isDividerVertical ? 270 : 360}deg)`,
                transition: 'transform 0.3s',
              }"
            ></v-icon>
          </v-btn>
          <v-btn
            icon="history"
            variant="flat"
            class="rounded-lg"
            rounded="t-0"
            color="blue"
            @click="goToTimeline"
          />
        </v-btn-group>
        <v-btn
          icon="gps_not_fixed"
          variant="flat"
          class="border"
          color="blue"
          rounded="lg"
          @click="moveToUserPosition"
        />
      </div>
    </div>
    <v-slide-y-reverse-transition>
      <v-sheet
        v-if="xs && panelOpen"
        class="layer-sheet"
        rounded="t-xl"
      >
        <LayerPanel @close="panelOpen = false" />
      </v-sheet>
    </v-slide-y-reverse-transition>
  </v-main>
</template>
