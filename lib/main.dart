import 'dart:convert';
import 'dart:math' as math;

import 'package:altroieri/screens/map_compare_screen.dart';
import 'package:altroieri/widgets/year_dropdown.dart';
import 'package:altroieri/widgets/horizontal_split_clipper.dart';
import 'package:flutter/services.dart';
import 'package:flutter_map_vector_tiles/flutter_map_vector_tiles.dart' as vt;
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(title: 'Altroieri', home: const MapCompareScreen());
  }
}

