import { shallowRef, ref, computed } from 'vue'
import type { Area, Layer } from '@/types/layers'

const area = shallowRef<Area | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const yearRange = ref<[number, number]>([1954, 2025])

const layers = computed(() => area.value?.layers ?? [])

const filteredLayers = computed(() =>
    layers.value.filter(layer =>
        layer.year >= yearRange.value[0] &&
        layer.year <= yearRange.value[1]
    ).sort((a, b) => { return a.year - b.year })
)

export function useLayers() {
    async function loadArea(source: string) {
        loading.value = true
        error.value = null

        try {
            const base = new URL(import.meta.env.BASE_URL, window.location.origin)
            const url = new URL(source.replace(/^\/(?!\/)/, ''), base)
            const response = await fetch(url)

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`)
            }

            area.value = await response.json()

            const years = layers.value.map(l => l.year)

            if (years.length) {
                yearRange.value = [Math.min(...years), Math.max(...years)]
            }
        } catch (e) {
            error.value = e instanceof Error ? e.message : 'Errore'
        } finally {
            loading.value = false
        }
    }

    function layerCounts() {
        const counts = new Map<number, number>()

        for (const layer of layers.value) {
            counts.set(
                layer.year,
                (counts.get(layer.year) ?? 0) + 1
            )
        }

        return Array.from(counts, ([year, count]) => ({
            year,
            count
        }))
    }

    return {
        area,
        layers,
        filteredLayers,
        yearRange,
        loading,
        error,
        loadArea,
        layerCounts
    }
}
