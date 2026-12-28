<script setup lang="ts">
import { useMap } from '@/map/useMap';
import MapView from './MapView.vue';
import { useRouter } from 'vue-router'
import { computed } from 'vue';
import LayerPickerDialog from './LayerPickerDialog.vue';

const router = useRouter()
const { ratio, isDividerVertical, setRatioFromPointer, toggleOverlay, swapLayers, flipDivider, moveToUserPosition, isOverlayVisible, activeLayerA,activeLayerB } = useMap();


function startDrag(e: PointerEvent) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
}

function drag(e: PointerEvent) {
    if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
        setRatioFromPointer(e.clientX, e.clientY);
    }
}

function goToTimeline() {
    router.push("/timeline")
}

const overlayIcon = computed(() =>
    isOverlayVisible() ? 'directions' : 'directions_off'
)
</script>

<template>

    <MapView></MapView>

    <!-- split divider -->
    <div id="divider" :class="isDividerVertical ? 'vertical' : 'horizontal'" :style="{ '--ratio': ratio }"
        @pointerdown="startDrag" @pointermove="drag">
        <v-btn icon="drag_indicator" size="small" color="black" variant="flat"></v-btn>
    </div>


    <!-- top left: search + scope button -->
    <div id="top-left">
        <v-text-field bg-color="black" class="rounded-lg" prepend-inner-icon="search" append-inner-icon="menu"
            variant="outlined" style="width: 100%;"></v-text-field>
        <LayerPickerDialog></LayerPickerDialog>

        <!-- <div class="field prefix suffix round large surface">
      <i>search</i>
      <input type="text" placeholder="Cerca" />
      <i>menu</i>
    </div>
    <button class="round" data-ui="#picker">
      <i>map</i>
      <span>Italia - Toscana</span>
    </button> -->
    </div>



    <!-- bottom left: current layers -->
    <v-btn id="info" bg-color="black" rounded="lg" prepend-icon="splitscreen" variant="flat" color="black">
        <p>
            {{ isDividerVertical ? 'Sinistra' : 'Sopra' }}: {{ activeLayerA?.year ?? '—' }}<br>
            {{ isDividerVertical ? 'Destra' : 'Sotto' }}: {{ activeLayerB?.year ?? '—' }}
        </p>
    </v-btn>


    <!-- bottom right: tool buttons -->
    <div id="tools">
        <v-col cols="1" class="d-flex flex-column ga-0 align-start">
            <v-btn icon variant="flat" color="#000000" class="rounded-lg" rounded="b-0" @click="toggleOverlay">
                <v-icon>{{ overlayIcon }}</v-icon> </v-btn>
            <v-btn icon variant="flat" color="#000000" class="rounded-lg" rounded="t-0 b-0" @click="swapLayers">
                <v-icon icon="sync_alt"
                    :style="{ transform: `rotate(${isDividerVertical ? 0 : 90}deg)`, transition: 'transform 0.3s' }"></v-icon></v-btn>
            <v-btn icon variant="flat" color="#000000" class="rounded-lg" rounded="t-0 b-0" @click="flipDivider">
                <v-icon icon="splitscreen"
                    :style="{ transform: `rotate(${isDividerVertical ? 270 : 360}deg)`, transition: 'transform 0.3s' }"></v-icon>
            </v-btn>
            <v-btn icon="history" variant="flat" color="#000000" class="rounded-lg" rounded="t-0"
                @click="goToTimeline" />
        </v-col>
        <v-btn icon="gps_not_fixed" variant="flat" color="#000000" class="rounded-lg border"
            @click="moveToUserPosition" />
    </div>
</template>