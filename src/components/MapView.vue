<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { useMap } from '@/map/useMap'

const mapEl = ref<HTMLElement | null>(null)
const { initMap, destroyMap } = useMap()

onMounted(() => {
    if (mapEl.value) initMap(mapEl.value)
})

onBeforeUnmount(() => {
    destroyMap()
})
</script>

<template>
    <div id="map" ref="mapEl" />
</template>