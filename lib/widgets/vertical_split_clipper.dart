import 'package:material_ui/material_ui.dart';

class VerticalSplitClipper extends CustomClipper<Rect> {
  final ValueNotifier<double> ratio;
  VerticalSplitClipper(this.ratio) : super(reclip: ratio);

  @override
  Rect getClip(Size size) =>
      Rect.fromLTRB(0, size.height * ratio.value, size.width, size.height);

  @override
  bool shouldReclip(VerticalSplitClipper old) => old.ratio != ratio;
}
