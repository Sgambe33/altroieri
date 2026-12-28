import { ref, shallowRef } from 'vue'
import Map from 'ol/Map.js';
import ImageLayer from 'ol/layer/Image.js';
import ImageWMS from 'ol/source/ImageWMS.js';
import View from 'ol/View.js';
import { fromLonLat, transformExtent } from 'ol/proj';
import VectorLayer from 'ol/layer/Vector';
import { Point } from 'ol/geom';
import Feature from 'ol/Feature';
import VectorSource from 'ol/source/Vector';
import { getRenderPixel } from 'ol/render';
import LayerGroup from 'ol/layer/Group';
import { apply } from 'ol-mapbox-style'
import overlayStyleUrl from '@/assets/v2.json?url';

export interface Layer {
    id: string;
    title: string;
    year: string;
    attribution: string | null;
    bbox: number[];
}

export interface Service {
    country: string;
    region: string;
    provider: string;
    type: string;
    version: string;
    url: string;
    format: string;
    crs: string[];
    active: boolean;
    layers: Layer[];
}

type ActiveLayer = Pick<Layer, 'id' | 'title' | 'year'>

const mapInstance = shallowRef<Map | null>(null)
const markersSource = new VectorSource()
const selectedFeatureId = ref<string | null>(null)
const ratio = ref(0.5)
const isDividerVertical = ref(true)
const overlayVisible = ref(true)

const activeLayerA = shallowRef<ActiveLayer | null>(null)
const activeLayerB = shallowRef<ActiveLayer | null>(null)

let layerA: ImageLayer<ImageWMS> | null = null
let layerB: ImageLayer<ImageWMS> | null = null
let overlay: LayerGroup | null = null


export function useMap() {
    function initMap(target: HTMLElement) {
        if (mapInstance.value) {
            mapInstance.value.setTarget(target)
            return mapInstance.value
        }

        let MAP_A = new ImageLayer({
            extent: transformExtent(
                [9.65467, 43.372367, 11.871561, 44.401467], 'EPSG:4326', 'EPSG:3857'
            ),
            source: new ImageWMS({
                url: 'https://www502.regione.toscana.it/ows_ofc/com.rt.wms.RTmap/wms?map=owsofc_rt',
                params: { LAYERS: 'rt_ofc.5k25.32bit', TRANSPARENT: "FALSE" },
                ratio: 1,
                serverType: 'geoserver',
            }),
        });

        let MAP_B = new ImageLayer({
            extent: transformExtent(
                [9.65467, 43.372367, 11.871561, 44.401467], 'EPSG:4326', 'EPSG:3857'
            ),
            source: new ImageWMS({
                url: "https://www502.regione.toscana.it/wmsraster/com.rt.wms.RTmap/wms?map=wmsofc",
                params: { LAYERS: 'rt_ofc.10k54' },
                ratio: 1,
                serverType: 'geoserver',
            }),
        });

        let openfreemap = new LayerGroup()
        apply(openfreemap, overlayStyleUrl)

        const map = new Map({
            target,
            controls: [],
            layers: [
                MAP_A,
                MAP_B,
                openfreemap,
                new VectorLayer({
                    source: markersSource
                })
            ],
            view: new View({
                center: [1389023.121457, 5294392.868027],
                zoom: 6,
            }),
        });

        MAP_B.on('prerender', function (event) {
            const ctx = event.context as CanvasRenderingContext2D;
            const mapSize = map.getSize()!;

            if (isDividerVertical.value) {
                const width = mapSize[0] * ratio.value;
                const tl = getRenderPixel(event, [width, 0]);
                const tr = getRenderPixel(event, [mapSize[0], 0]);
                const bl = getRenderPixel(event, [width, mapSize[1]]);
                const br = getRenderPixel(event, mapSize);

                ctx.save();
                ctx.beginPath();
                ctx.moveTo(tl[0], tl[1]);
                ctx.lineTo(bl[0], bl[1]);
                ctx.lineTo(br[0], br[1]);
                ctx.lineTo(tr[0], tr[1]);
            } else {
                const height = mapSize[1] * ratio.value;
                const tl = getRenderPixel(event, [0, 0]);
                const tr = getRenderPixel(event, [mapSize[0], 0]);
                const bl = getRenderPixel(event, [0, height]);
                const br = getRenderPixel(event, [mapSize[0], height]);

                ctx.save();
                ctx.beginPath();
                ctx.moveTo(tl[0], tl[1]);
                ctx.lineTo(bl[0], bl[1]);
                ctx.lineTo(br[0], br[1]);
                ctx.lineTo(tr[0], tr[1]);
            }

            ctx.closePath();
            ctx.clip();
        });

        MAP_B.on('postrender', function (event) {
            const ctx = event.context as CanvasRenderingContext2D;
            ctx.restore();
        });

        map.on('click', (evt) => {
            const feature = map.forEachFeatureAtPixel(evt.pixel, (f) => f)
            selectedFeatureId.value = (feature?.getId() as string) ?? null
        })

        layerA = MAP_A
        layerB = MAP_B
        overlay = openfreemap
        mapInstance.value = map
        return map
    }

    function flyTo(lon: number, lat: number, zoom = 15) {
        const view = mapInstance.value?.getView()
        if (!view) return
        view.animate({
            center: fromLonLat([lon, lat]),
            zoom,
            duration: 500,
        })
    }

    function setMarker(id: string, lon: number, lat: number) {
        const existing = markersSource.getFeatureById(id)
        if (existing) markersSource.removeFeature(existing)

        const feature = new Feature({ geometry: new Point(fromLonLat([lon, lat])) })
        feature.setId(id)
        markersSource.addFeature(feature)
    }

    function toggleOverlay() {
        overlay?.setVisible(!overlay.getVisible())
        overlayVisible.value = !overlayVisible.value;
    }

    function isOverlayVisible() {
        return overlayVisible.value;
    }

    function swapLayers() {
        if (!layerA || !layerB) return

        const source = layerA.getSource()
        layerA.setSource(layerB.getSource())
        layerB.setSource(source)

        const extent = layerA.getExtent()
        layerA.setExtent(layerB.getExtent())
        layerB.setExtent(extent)

        const active = activeLayerA.value
        activeLayerA.value = activeLayerB.value
        activeLayerB.value = active
    }

    function flipDivider() {
        isDividerVertical.value = !isDividerVertical.value
        ratio.value = 0.5
        mapInstance.value?.render()
    }

    function setRatioFromPointer(clientX: number, clientY: number) {
        const rect = mapInstance.value?.getTargetElement()?.getBoundingClientRect()
        if (!rect) return
        const raw = isDividerVertical.value
            ? (clientX - rect.left) / rect.width
            : (clientY - rect.top) / rect.height
        ratio.value = Math.min(0.95, Math.max(0.05, raw))
        mapInstance.value?.render()
    }

    function moveToUserPosition() {
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setMarker('gps', coords.longitude, coords.latitude)
                flyTo(coords.longitude, coords.latitude - 0.001, 16)
            },
            () => alert('Impossibile ottenere la tua posizione.'),
        )
    }

    function destroyMap() {
        mapInstance.value?.setTarget(undefined)
        mapInstance.value = null
        layerA = layerB = overlay = null
    }

    function applyLayerToMap(
        olLayer: typeof layerA,
        service: Service,
        layer: Layer,
    ) {
        const source = olLayer?.getSource();
        if (!olLayer || !source) return;

        if (layer.bbox.length >= 4) {
            olLayer.setExtent(
                transformExtent(layer.bbox, 'EPSG:4326', 'EPSG:3857'),
            );
        }

        if (service.url && typeof source.setUrl === 'function') {
            source.setUrl(service.url);
        }

        source.updateParams({
            LAYERS: layer.id,
            VERSION: service.version || '1.3.0',
            FORMAT: service.format || 'image/png',
            // MAP_RESOLUTION: 10, useful for apuane
        });
    }

    function setMapA(service: Service, layer: Layer) {
        applyLayerToMap(layerA, service, layer);
        activeLayerA.value = layer;
    }

    function setMapB(service: Service, layer: Layer) {
        applyLayerToMap(layerB, service, layer);
        activeLayerB.value = layer;
    }

    return {
        mapInstance,
        activeLayerA,
        activeLayerB,
        selectedFeatureId,
        ratio,
        isDividerVertical,
        toggleOverlay,
        swapLayers,
        flipDivider,
        setRatioFromPointer,
        moveToUserPosition,
        initMap,
        flyTo,
        setMarker,
        destroyMap,
        isOverlayVisible,
        setMapB,
        setMapA
    }
}