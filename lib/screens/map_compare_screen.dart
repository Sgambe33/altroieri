
import 'dart:convert';
import 'dart:math' as math;

import 'package:altroieri/widgets/horizontal_split_clipper.dart';
import 'package:altroieri/widgets/year_dropdown.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_map_vector_tiles/flutter_map_vector_tiles.dart' as vt;
import 'package:http/http.dart' as http;
import 'package:latlong2/latlong.dart';

class MapCompareScreen extends StatefulWidget {
  const MapCompareScreen({super.key});

  @override
  State<MapCompareScreen> createState() => _MapCompareScreenState();
}

class _MapCompareScreenState extends State<MapCompareScreen> {
  final MapController _topMapController = MapController();
  final ValueNotifier<double> _splitRatio = ValueNotifier<double>(0.5);

  static const LatLng _initialCenter = LatLng(44, 11);

  late TileLayer _rightLayer;
  late TileLayer _leftLayer;

  final List<String> items = List.generate(20, (i) => '${i + 2000}');

  @override
  void initState() {
    super.initState();
    _rebuildLayers();
    _loadRoads();
  }

  void _rebuildLayers() {
    _rightLayer = TileLayer(
      panBuffer: 0,
      tileDimension: 512,
      tileProvider: NetworkTileProvider(
        cachingProvider: BuiltInMapCachingProvider.getOrCreateInstance(
          overrideFreshAge: const Duration(days: 90),
        ),
      ),
      wmsOptions: WMSTileLayerOptions(
        baseUrl: 'https://www502.regione.toscana.it/ows_ofc/com.rt.wms.RTmap/wms?map=owsofc_rt&',
        layers: const ['rt_ofc.5k24.32bit'],
        version: '1.3.0',
        format: 'image/png',
        transparent: true,
      ),
      userAgentPackageName: 'it.esempio.ortofotostoriche',
      minNativeZoom: 10,
      maxNativeZoom: 18,
      minZoom: 10,
      tileBounds: LatLngBounds(LatLng(42.161724,9.549743), LatLng(44.503397,12.474699)),
    );
    _leftLayer = TileLayer(
      panBuffer: 0,
      tileDimension: 512,
      tileProvider: NetworkTileProvider(
        cachingProvider: BuiltInMapCachingProvider.getOrCreateInstance(
          overrideFreshAge: const Duration(days: 90),
        ),
      ),
      wmsOptions: WMSTileLayerOptions(
        baseUrl: 'https://www502.regione.toscana.it/ows_ofc/com.rt.wms.RTmap/wms?map=owsofc_rt&',
        layers: const ['rt_ofc.5k23.32bit'],
        version: '1.3.0',
        format: 'image/png',
        transparent: true,
      ),
      userAgentPackageName: 'it.esempio.ortofotostoriche',
      minNativeZoom: 10,
      maxNativeZoom: 18,
      minZoom: 10,
      tileBounds: LatLngBounds(LatLng(42.161724,9.549743), LatLng(44.503397,12.474699)),
    );
  }

  @override
  void dispose() {
    _splitRatio.dispose();
    _topMapController.dispose();
    super.dispose();
  }

  vt.Style? _style;
  dynamic _roadTheme;

  Future<void> _loadRoads() async {
    const url = 'https://tiles.openfreemap.org/styles/liberty';
    final style = await vt.StyleReader(uri: url).read();
    final res = await http.get(Uri.parse(url));
    final json = jsonDecode(utf8.decode(res.bodyBytes)) as Map<String, dynamic>;
    (json['layers'] as List).retainWhere((l) =>
    l['type'] == 'symbol' ||
        (l['type'] == 'line' && l['source-layer'] == 'transportation'));
    if (!mounted) return style.dispose();
    setState(() {
      _style = style;
      _roadTheme = vt.ThemeReader().read(json);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: Column(
        mainAxisAlignment: MainAxisAlignment.end,
        children: [
          FloatingActionButton(
            elevation: 0,
            onPressed: () {},
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadiusGeometry.only(
                topLeft: Radius.circular(15.0),
                topRight: Radius.circular(15),
              ),
            ),
            child: Icon(Icons.sync_alt),
          ),
          FloatingActionButton(
            elevation: 0,
            onPressed: () {},
            shape: RoundedRectangleBorder(),
            child: Transform.rotate(
              angle: math.pi / 2,
              child: Icon(Icons.splitscreen),
            ), //No rotation if horizontal
          ),
          FloatingActionButton(
            elevation: 0,
            onPressed: () {},
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadiusGeometry.only(
                bottomLeft: Radius.circular(15.0),
                bottomRight: Radius.circular(15),
              ),
            ),
            child: const Icon(Icons.access_time_outlined),
          ),
          SizedBox(height: 10.0),
          FloatingActionButton(
            elevation: 0.0,
            onPressed: () {},
            child: const Icon(Icons.gps_not_fixed),
          ),
        ],
      ),
      body: LayoutBuilder(
        builder: (context, constraints) {
          final double width = constraints.maxWidth;
          return Stack(
            children: [
              FlutterMap(
                options: const MapOptions(
                  initialCenter: _initialCenter,
                  initialZoom: 9.0,
                  minZoom: 6,
                  maxZoom: 19,
                ),
                children: [
                  TileLayer(
                    urlTemplate:
                    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                    userAgentPackageName: 'it.esempio.ortofotostoriche',
                  ),
                  _rightLayer,
                  ClipRect(
                    clipper: HorizontalSplitClipper(_splitRatio),
                    child: RepaintBoundary(child: _leftLayer),
                  ),
                  if (_style != null)
                    vt.VectorTileLayer(
                      theme: _roadTheme,
                      tileProviders: _style!.providers,
                      sprites: _style!.sprites,
                      glyphs: _style!.glyphs,
                    ),
                ],
              ),
              ValueListenableBuilder<double>(
                valueListenable: _splitRatio,
                builder: (context, ratio, _) {
                  final double dividerX = width * ratio;
                  return Positioned(
                    left: dividerX - 24,
                    top: 0,
                    bottom: 0,
                    width: 48,
                    child: GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onHorizontalDragUpdate: (details) {
                        _splitRatio.value = (details.globalPosition.dx / width).clamp(0.05, 0.95);
                      },
                      child: Stack(
                        alignment: Alignment.center,
                        children: [
                          Container(width: 3, color: Colors.white),
                          Container(
                            width: 40,
                            height: 40,
                            decoration: BoxDecoration(
                              color: Colors.white,
                              shape: BoxShape.circle,
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withValues(alpha: 0.35),
                                  blurRadius: 6,
                                ),
                              ],
                            ),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                const Icon(
                                  Icons.arrow_left,
                                  color: Colors.black87,
                                  size: 20,
                                ),
                                const Icon(
                                  Icons.arrow_right,
                                  color: Colors.black87,
                                  size: 20,
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
              Padding(
                padding: EdgeInsetsGeometry.all(20),
                child: SizedBox(
                    width: constraints.maxWidth / 3,
                    child: SearchBar(
                      leading: Icon(Icons.search),
                    )
                ),
              ),
              Positioned(
                left: 16,
                bottom: 16,
                child: Material(
                  elevation: 3,
                  borderRadius: BorderRadius.circular(10),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        YearDropdown(
                          label: 'Left',
                          value: 2019,
                          onChanged: (y) {},
                        ),
                        const SizedBox(width: 30),
                        YearDropdown(
                          label: 'Right',
                          value: 2018,
                          onChanged: (x) {},
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}