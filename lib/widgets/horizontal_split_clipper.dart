import 'package:material_ui/material_ui.dart';

class HorizontalSplitClipper extends CustomClipper<Rect> {
  final ValueNotifier<double> ratio;
  HorizontalSplitClipper(this.ratio) : super(reclip: ratio);

  @override
  Rect getClip(Size size) =>
      Rect.fromLTRB(0, 0, size.width * ratio.value, size.height);

  @override
  bool shouldReclip(HorizontalSplitClipper old) => old.ratio != ratio;
}