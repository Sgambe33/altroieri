<script setup lang="ts">
import { computed, ref } from 'vue';
import { type Service, type Layer, useMap } from '@/map/useMap';

const selectedRegion = ref<string | null>('Toscana');
const scope = ref<'country' | 'region'>('region');
const mapSlot = ref<'map_a' | 'map_b'>('map_a');

const { setMapA, setMapB, activeLayerA, activeLayerB } = useMap();

const selectedLayerId = computed<string | undefined>({
    get: () => (mapSlot.value === 'map_a' ? activeLayerA.value : activeLayerB.value)?.id,
    set: (id) => {
        if (id) setActiveLayer(id);
    },
});

const countries = ['Italia'];
const regions = [
    'Abruzzo',
    'Basilicata',
    'Calabria',
    'Campania',
    'Emilia-Romagna',
    'Friuli-Venezia Giulia',
    'Lazio',
    'Liguria',
    'Lombardia',
    'Marche',
    'Molise',
    'Piemonte',
    'Puglia',
    'Sardegna',
    'Sicilia',
    'Toscana',
    'Trentino-Alto Adige',
    'Umbria',
    "Valle d'Aosta",
    'Veneto',
];

const services = ref<Service | null>(null);
const loadError = ref<string | null>(null);

fetch('/services.json')
    .then((response) => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return response.json() as Promise<Service>;
    })
    .then((res) => {
        services.value = res;
    })
    .catch((err: unknown) => {
        loadError.value = err instanceof Error ? err.message : 'Failed to load services';
    });

const getLayerThumbnail = (service: Service | null, layer: Layer): string => {
    if (!service || !service.url || layer.bbox.length < 4) {
        return '';
    }

    const [minX, minY, maxX, maxY] = layer.bbox;
    const version = service.version || '1.3.0';
    const isWms13 = version.startsWith('1.3');

    const params = new URLSearchParams({
        version,
        request: 'GetMap',
        layers: layer.id,
        format: 'image/jpeg',
        width: '512',
        height: '512',
        bbox: `${minY},${minX},${maxY},${maxX}`,
    });

    if (isWms13) {
        params.set('crs', 'EPSG:4326');
    } else {
        params.set('srs', service.crs[0] || 'EPSG:4326');
    }

    const separator = service.url.includes('?') ? '&' : '?';
    return `${service.url}${separator}${params.toString()}`;
};

function setActiveLayer(layerId: string) {
    const service = services.value;
    if (!service) return;

    const layer = service.layers.find((l) => l.id === layerId);
    if (!layer) return;

    if (mapSlot.value === 'map_a') {
        setMapA(service, layer);
    } else {
        setMapB(service, layer);
    }
}
</script>

<template>
    <v-dialog id="picker" fullscreen>
        <template #activator="{ props: activatorProps }">
            <v-btn v-bind="activatorProps" rounded="lg" prepend-icon="map" variant="flat" color="black">
                Italia - {{ selectedRegion ?? 'Toscana' }}
            </v-btn>
        </template>

        <template #default="{ isActive }">
            <v-card>
                <v-toolbar>
                    <v-btn icon @click="isActive.value = false">
                        <v-icon icon="close" />
                    </v-btn>
                    <v-toolbar-title>Scegli le mappe</v-toolbar-title>
                </v-toolbar>

                <div id="picker-div">
                    <v-container fluid>
                        <v-row>
                            <v-btn-toggle v-model="scope" class="equal-toggle w-100" color="primary" border divided
                                mandatory rounded="xl">
                                <v-btn value="country">Tutto il paese</v-btn>
                                <v-btn value="region">Solo una regione</v-btn>
                            </v-btn-toggle>
                        </v-row>

                        <v-row>
                            <v-col cols="6">
                                <v-combobox :items="countries" model-value="Italia" label="Paese" disabled hide-details
                                    variant="outlined" />
                            </v-col>
                            <v-col cols="6">
                                <v-combobox v-model="selectedRegion" :items="regions" label="Regione" hide-details
                                    variant="outlined" />
                            </v-col>
                        </v-row>

                        <v-row>
                            <v-btn-toggle v-model="mapSlot" class="equal-toggle w-100" color="primary" border divided
                                mandatory rounded="xl">
                                <v-btn value="map_a">Mappa A</v-btn>
                                <v-btn value="map_b">Mappa B</v-btn>
                            </v-btn-toggle>
                        </v-row>
                    </v-container>

                    <v-alert v-if="loadError" type="error" variant="tonal" class="mx-4 mb-3">
                        {{ loadError }}
                    </v-alert>

                    <v-chip-group v-model="selectedLayerId" filter variant="outlined" class="px-4">
                        <v-chip v-for="layer in services?.layers ?? []" :key="layer.id" :value="layer.id">
                            {{ layer.year }}
                        </v-chip>
                    </v-chip-group>

                    <v-container fluid>
                        <v-radio-group v-model="selectedLayerId" hide-details>
                            <v-row>
                                <v-col v-for="layer in services?.layers ?? []" :key="layer.id" cols="12" md="6">
                                    <v-card rounded="xl" :variant="selectedLayerId === layer.id ? 'tonal' : 'elevated'"
                                        class="cursor-pointer pa-3" @click="selectedLayerId = layer.id">
                                        <div class="d-flex align-center ga-3">
                                            <v-radio class="flex-grow-0 flex-shrink-0" :value="layer.id"
                                                density="compact" @click.stop />
                                            <v-img :src="getLayerThumbnail(services, layer)" :width="120"
                                                :max-width="120" class="flex-shrink-0 rounded" cover />
                                            <div class="min-w-0">
                                                <v-card-title class="text-headline-small">
                                                    {{ layer.title }}
                                                </v-card-title>
                                                <v-card-subtitle>
                                                    {{ layer.attribution ?? '@ Regione Toscana' }}
                                                </v-card-subtitle>
                                            </div>
                                        </div>
                                    </v-card>
                                </v-col>
                            </v-row>
                        </v-radio-group>
                    </v-container>
                </div>
            </v-card>
        </template>
    </v-dialog>
</template>

<style scoped>
.equal-toggle :deep(.v-btn) {
    flex: 1 1 0;
    min-width: 0;
}
</style>