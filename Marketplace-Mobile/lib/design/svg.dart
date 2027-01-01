import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';
import 'package:path_parsing/path_parsing.dart';
import 'package:xml/xml.dart';

import 'images.dart';

/// Draws the part of SVG that the designs and the icons are written in, straight to a canvas: no waiting, sharp at every
/// size, and the letters are the app's own fonts.
ui.Picture record(String svg, {Color current = const Color(0xFF000000)}) {
  final recorder = ui.PictureRecorder();
  _Drawing(Canvas(recorder), current).run(svg);
  return recorder.endRecording();
}

class _Style {
  const _Style(this.v);
  final Map<String, String> v;
  static const _passed = {
    'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', //
    'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'text-anchor',
  };
  String? operator [](String key) => v[key];
  double number(String key, double or) => double.tryParse(v[key] ?? '') ?? or;
  _Style and(XmlElement el) {
    final own = {
      for (final a in el.attributes)
        if (_passed.contains(a.name.local)) a.name.local: a.value,
    };
    return own.isEmpty ? this : _Style({...v, ...own});
  }
}

class _Drawing {
  _Drawing(this.canvas, this.current);
  final Canvas canvas;
  final Color current;
  final gradients = <String, XmlElement>{};

  void run(String svg) {
    final root = XmlDocument.parse('<svg>$svg</svg>').rootElement;
    for (final g in root.descendantElements) {
      if (g.name.local.endsWith('Gradient')) gradients[g.getAttribute('id') ?? ''] = g;
    }
    _children(root, const _Style({}));
  }

  void _children(XmlElement el, _Style style) {
    for (final child in el.childElements) {
      _draw(child, style);
    }
  }

  double _n(XmlElement el, String key, [double or = 0]) => double.tryParse(el.getAttribute(key) ?? '') ?? or;

  void _draw(XmlElement el, _Style inherited) {
    final tag = el.name.local;
    if (tag == 'defs' || tag.endsWith('Gradient')) return;
    final style = inherited.and(el), opacity = _n(el, 'opacity', 1), transform = el.getAttribute('transform');
    canvas.save();
    if (transform != null) canvas.transform(_matrix(transform).storage);
    if (opacity < 1) canvas.saveLayer(null, Paint()..color = Color.fromRGBO(0, 0, 0, opacity.clamp(0, 1)));
    switch (tag) {
      case 'g':
        _children(el, style);
      case 'svg':
        _nested(el, style);
      case 'path':
        final path = _Path();
        writeSvgPathDataToPath(el.getAttribute('d') ?? '', path);
        _shape(path.path, el, style);
      case 'rect':
        final rect = Rect.fromLTWH(_n(el, 'x'), _n(el, 'y'), _n(el, 'width'), _n(el, 'height'));
        final rx = math.min(_n(el, 'rx', _n(el, 'ry')), math.min(rect.width, rect.height) / 2);
        _shape(Path()..addRRect(RRect.fromRectXY(rect, rx, rx)), el, style);
      case 'circle':
        _shape(
          Path()..addOval(Rect.fromCircle(center: Offset(_n(el, 'cx'), _n(el, 'cy')), radius: _n(el, 'r'))),
          el,
          style,
        );
      case 'ellipse':
        final center = Offset(_n(el, 'cx'), _n(el, 'cy'));
        _shape(
          Path()..addOval(Rect.fromCenter(center: center, width: _n(el, 'rx') * 2, height: _n(el, 'ry') * 2)),
          el,
          style,
        );
      case 'text':
        _text(el, style);
      case 'image':
        _image(el);
    }
    if (opacity < 1) canvas.restore();
    canvas.restore();
  }

  void _nested(XmlElement el, _Style style) {
    final w = _n(el, 'width'), h = _n(el, 'height');
    canvas.translate(_n(el, 'x'), _n(el, 'y'));
    canvas.clipRect(Rect.fromLTWH(0, 0, w, h));
    final box = el.getAttribute('viewBox')?.split(' ').map(double.parse).toList();
    if (box != null) {
      final k = math.min(w / box[2], h / box[3]);
      canvas.translate((w - box[2] * k) / 2 - box[0] * k, (h - box[3] * k) / 2 - box[1] * k);
      canvas.scale(k);
    }
    _children(el, style);
  }

  void _shape(Path path, XmlElement el, _Style style) {
    final fill = _paint(style['fill'] ?? '#000000', path.getBounds());
    if (fill != null) {
      final part = _n(el, 'fill-opacity', 1);
      if (part < 1) fill.color = fill.color.withValues(alpha: part);
      canvas.drawPath(path, fill);
    }
    final line = _paint(style['stroke'] ?? 'none', path.getBounds());
    if (line == null) return;
    line
      ..style = PaintingStyle.stroke
      ..strokeWidth = style.number('stroke-width', 1)
      ..strokeCap = switch (style['stroke-linecap']) {
        'round' => StrokeCap.round,
        'square' => StrokeCap.square,
        _ => StrokeCap.butt,
      }
      ..strokeJoin = style['stroke-linejoin'] == 'round' ? StrokeJoin.round : StrokeJoin.miter;
    final dash = style['stroke-dasharray']?.split(RegExp(r'[ ,]+')).map(double.parse).toList();
    canvas.drawPath(dash == null ? path : _dashed(path, dash), line);
  }

  Path _dashed(Path path, List<double> dash) {
    final out = Path();
    for (final metric in path.computeMetrics()) {
      var at = 0.0;
      for (var i = 0; at < metric.length; i++) {
        final next = at + dash[i % dash.length];
        if (i.isEven) out.addPath(metric.extractPath(at, next), Offset.zero);
        at = next;
      }
    }
    return out;
  }

  Paint? _paint(String value, Rect bounds) {
    if (value == 'none') return null;
    final paint = Paint()..isAntiAlias = true;
    final id = RegExp(r'url\(#(.+)\)').firstMatch(value)?[1];
    if (id == null) return paint..color = value == 'currentColor' ? current : colorOf(value);
    final g = gradients[id];
    if (g == null) return null;
    final stops = g.childElements.toList();
    Offset point(String x, String y, double or) =>
        Offset(bounds.left + bounds.width * _n(g, x, or), bounds.top + bounds.height * _n(g, y));
    return paint
      ..shader = ui.Gradient.linear(
        point('x1', 'y1', 0),
        point('x2', 'y2', 1),
        [
          for (final s in stops)
            colorOf(s.getAttribute('stop-color') ?? '#000').withValues(alpha: _n(s, 'stop-opacity', 1)),
        ],
        [for (final s in stops) _n(s, 'offset')],
      );
  }

  void _text(XmlElement el, _Style style) {
    final color = style['fill'] ?? '#000000';
    if (el.innerText.isEmpty || color == 'none') return;
    final families = (style['font-family'] ?? 'Geist')
        .split(',')
        .map((f) => f.trim().replaceAll(RegExp('["\']'), ''))
        .toList();
    final weight = (style.number('font-weight', 400) / 100).round().clamp(1, 9);
    final painter = TextPainter(
      textDirection: TextDirection.ltr,
      text: TextSpan(
        text: el.innerText,
        style: TextStyle(
          color: color == 'currentColor' ? current : colorOf(color),
          fontFamily: families.first,
          fontFamilyFallback: families.skip(1).toList(),
          fontSize: style.number('font-size', 16),
          fontWeight: FontWeight.values[weight - 1],
          fontStyle: style['font-style'] == 'italic' ? FontStyle.italic : FontStyle.normal,
          letterSpacing: style.number('letter-spacing', 0),
        ),
      ),
    )..layout();
    final shift = switch (style['text-anchor']) {
      'middle' => .5,
      'end' => 1.0,
      _ => 0.0,
    };
    final base = painter.computeDistanceToActualBaseline(TextBaseline.alphabetic);
    painter.paint(canvas, Offset(_n(el, 'x') - painter.width * shift, _n(el, 'y') - base));
    painter.dispose();
  }

  void _image(XmlElement el) {
    final place = Rect.fromLTWH(_n(el, 'x'), _n(el, 'y'), _n(el, 'width'), _n(el, 'height'));
    final image = pictures.now(el.getAttribute('href') ?? '');
    if (image == null) {
      canvas.drawRect(place, Paint()..color = const Color(0x22808BA8));
      return;
    }
    final size = Size(image.width.toDouble(), image.height.toDouble());
    final fit = (el.getAttribute('preserveAspectRatio') ?? '').contains('slice') ? BoxFit.cover : BoxFit.contain;
    final sizes = applyBoxFit(fit, size, place.size);
    final round = _n(el, 'data-round');
    canvas.save();
    if (round > 0) canvas.clipRRect(RRect.fromRectXY(place, round, round));
    canvas.drawImageRect(
      image,
      Alignment.center.inscribe(sizes.source, Offset.zero & size),
      Alignment.center.inscribe(sizes.destination, place),
      Paint()..filterQuality = FilterQuality.medium,
    );
    canvas.restore();
  }
}

Color colorOf(String value) {
  var hex = value.replaceFirst('#', '');
  if (hex.length == 3 || hex.length == 4) hex = hex.split('').map((c) => c + c).join();
  final n = int.tryParse(hex.length >= 6 ? hex.substring(0, 6) : '000000', radix: 16) ?? 0;
  final alpha = hex.length == 8 ? int.tryParse(hex.substring(6), radix: 16) ?? 255 : 255;
  return Color(alpha << 24 | n);
}

Matrix4 _matrix(String transform) {
  final out = Matrix4.identity();
  for (final m in RegExp(r'(\w+)\(([^)]*)\)').allMatches(transform)) {
    final a = m[2]!.trim().split(RegExp(r'[ ,]+')).map(double.parse).toList();
    switch (m[1]) {
      case 'translate':
        out.translateByDouble(a[0], a.length > 1 ? a[1] : 0, 0, 1);
      case 'scale':
        out.scaleByDouble(a[0], a.length > 1 ? a[1] : a[0], 1, 1);
      case 'rotate':
        if (a.length > 2) out.translateByDouble(a[1], a[2], 0, 1);
        out.rotateZ(a[0] * math.pi / 180);
        if (a.length > 2) out.translateByDouble(-a[1], -a[2], 0, 1);
      case 'skewX':
        out.multiply(Matrix4.skewX(a[0] * math.pi / 180));
      case 'skewY':
        out.multiply(Matrix4.skewY(a[0] * math.pi / 180));
    }
  }
  return out;
}

class _Path extends PathProxy {
  final path = Path();
  @override
  void close() => path.close();
  @override
  void cubicTo(double x1, double y1, double x2, double y2, double x3, double y3) =>
      path.cubicTo(x1, y1, x2, y2, x3, y3);
  @override
  void lineTo(double x, double y) => path.lineTo(x, y);
  @override
  void moveTo(double x, double y) => path.moveTo(x, y);
}

/// Path data as a path, for the parts that move.
Path pathOf(String d) {
  final p = _Path();
  writeSvgPathDataToPath(d, p);
  return p.path;
}
