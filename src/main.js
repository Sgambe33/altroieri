import './style.css';
import "beercss";
import "material-dynamic-colors";
import Map from 'ol/Map.js';
import OSM from 'ol/source/OSM.js';
import ImageLayer from 'ol/layer/Image.js';
import TileLayer from 'ol/layer/Tile.js';
import ImageWMS from 'ol/source/ImageWMS.js';
import View from 'ol/View.js';
import { fromLonLat, transformExtent } from 'ol/proj';
import MousePosition from 'ol/control/MousePosition.js';
import VectorLayer from 'ol/layer/Vector';
import { Point } from 'ol/geom';
import Feature from 'ol/Feature';
import VectorSource from 'ol/source/Vector';
import { getRenderPixel } from 'ol/render';
import LayerGroup from 'ol/layer/Group';
import { apply } from 'ol-mapbox-style'

var ratio = 0.5

const iconFeature = new Feature({
  geometry: new Point([0, 0]),
  name: 'Null Island',
  population: 4000,
  rainfall: 500,
});

const vectorSource = new VectorSource({
  features: [iconFeature],
});

const toscana = new ImageLayer({
  extent: transformExtent(
    [9.65467, 43.372367, 11.871561, 44.401467], 'EPSG:4326', 'EPSG:3857'
  ),
  source: new ImageWMS({
    url: 'https://www502.regione.toscana.it/ows_ofc/com.rt.wms.RTmap/wms?map=owsofc_rt',
    params: { LAYERS: 'rt_ofc.5k25.32bit', TRANSPARENT: "FALSE"},
    ratio: 1,
    serverType: 'geoserver',
    // projection: omit it, it defaults to the map view's projection
  }),
});

let openfreemap = new LayerGroup()
apply(openfreemap, 'srcarh1e0ek2.json')

const map = new Map({
  target: 'map',
  controls: [],
  layers: [
    new TileLayer({ source: new OSM() }),
    new ImageLayer({
      extent: transformExtent(
        [9.65467, 43.372367, 11.871561, 44.401467], 'EPSG:4326', 'EPSG:3857'
      ),
      source: new ImageWMS({
        url: "https://www502.regione.toscana.it/wmsraster/com.rt.wms.RTmap/wms?map=wmsofc",
        params: { LAYERS: 'rt_ofc.10k54' },
        ratio: 1,
        serverType: 'geoserver',
        // projection: omit it, it defaults to the map view's projection
      }),
    }),
    toscana,
    openfreemap,
    new VectorLayer({
      source: vectorSource
    })

  ],
  view: new View({
    center: [0, 0],
    zoom: 2,
  }),
});

toscana.on('prerender', function (event) {
  const ctx = event.context;
  const mapSize = map.getSize();
  const width = mapSize[0] * ratio;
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
  ctx.closePath();
  ctx.clip();
});

toscana.on('postrender', function (event) {
  const ctx = event.context;
  ctx.restore();
});
console.log(screen.width)
let divider = document.getElementById("divider");
divider.style.setProperty('--ratio', 0.5);

divider.addEventListener('pointerdown', (e) => {
  divider.setPointerCapture(e.pointerId);   // keep receiving events even if the pointer leaves the handle
});

divider.addEventListener('pointermove', (e) => {
  if (!divider.hasPointerCapture(e.pointerId)) return;   // only while dragging
  const rect = document.getElementById("map").getBoundingClientRect();
  const vertical = divider.classList.contains('vertical');
  const raw = vertical
    ? (e.clientX - rect.left) / rect.width
    : (e.clientY - rect.top) / rect.height;
  ratio = Math.min(0.95, Math.max(0.05, raw));
  divider.style.setProperty('--ratio', ratio);
  map.render();                                         // re-run the clip
});

divider.addEventListener('pointerup', (e) => divider.releasePointerCapture(e.pointerId));



let gps_btn = document.getElementById("goto-gps-pos");
gps_btn.addEventListener("click", (event) => {
  navigator.geolocation.getCurrentPosition(success, error);
});

function centerOnGps(coords3857) {
  map.getView().animate({
    center: coords3857,
    zoom: 16,
    duration: 500,
  });
}

function success(position) {
  console.log(position.coords)
  const { latitude, longitude } = position.coords;
  const coords3857 = fromLonLat([longitude, latitude]);
  iconFeature.getGeometry().setCoordinates(coords3857);
  centerOnGps(coords3857);
  gps_btn.innerHTML = `<i>gps_fixed</i>`
}

function error(position) {

}
