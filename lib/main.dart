import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:altroieri/screens/map_compare_screen.dart';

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

