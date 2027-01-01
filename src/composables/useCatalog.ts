import { shallowRef } from 'vue'
import type { Catalog } from '@/types/layers'

const catalog = shallowRef<Catalog | null>(null)

export function useCatalog() {
    async function loadCatalog() {
        if (catalog.value) return

        const response = await fetch(`${import.meta.env.BASE_URL}catalog.json`)

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
        }

        catalog.value = await response.json()
    }

    return { catalog, loadCatalog }
}
