import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../data/models.dart';
import '../data/store.dart';
import 'draw.dart';
import 'images.dart';
import 'svg.dart';

final _drawn = <String, ui.Picture>{};

/// A drawing, kept: the same one is on many pages and is drawn again with every frame that moves.
ui.Picture _pictureOf(String svg, Iterable<String> needs) {
  final key = '${needs.map((src) => pictures.now(src) != null).join()}$svg';
  final kept = _drawn.remove(key) ?? record(svg);
  if (_drawn.length > 160) _drawn.remove(_drawn.keys.first);
  return _drawn[key] = kept;
}

/// Any post's design, in the current look of its brand.
class DesignView extends StatelessWidget {
  const DesignView(this.design, {super.key, this.brand, this.square = false, this.radius = 0, this.width});
  final Design design;
  final Brand? brand;
  final bool square;
  final double radius;
  final double? width;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: pictures,
    builder: (context, _) {
      final its = brand ?? store.brand, d = draw(design, its);
      return Semantics(
        image: true,
        label: 'Post design: ${design.h.isEmpty ? 'Post' : design.title}',
        child: SizedBox(
          width: width,
          child: AspectRatio(
            aspectRatio: square ? 1 : d.w / d.h,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(radius),
              child: CustomPaint(painter: _Painter(_pictureOf(d.svg, [...design.needs, its.logo]), Size(d.w, d.h))),
            ),
          ),
        ),
      );
    },
  );
}

class _Painter extends CustomPainter {
  _Painter(this.picture, this.size);
  final ui.Picture picture;
  final Size size;

  @override
  void paint(Canvas canvas, Size box) {
    final k = box.width / size.width > box.height / size.height ? box.width / size.width : box.height / size.height;
    canvas
      ..clipRect(Offset.zero & box)
      ..translate((box.width - size.width * k) / 2, (box.height - size.height * k) / 2)
      ..scale(k)
      ..drawPicture(picture);
  }

  @override
  bool shouldRepaint(_Painter old) => old.picture != picture || old.size != size;
}

/// The design as a picture file, 1080 wide at least: what goes out is what was on screen.
Future<List<int>> toPng(Design design, Brand brand) async {
  await Future.wait([...design.needs, brand.logo].map(pictures.sure));
  final d = draw(design, brand), k = 1080 / (d.w < d.h ? d.w : d.h);
  final recorder = ui.PictureRecorder();
  Canvas(recorder)
    ..scale(k)
    ..drawPicture(record(d.svg));
  final image = await recorder.endRecording().toImage((d.w * k).round(), (d.h * k).round());
  final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
  image.dispose();
  return bytes!.buffer.asUint8List();
}
