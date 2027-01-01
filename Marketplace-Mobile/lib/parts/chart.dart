import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../data/days.dart';
import '../data/insights.dart';
import '../data/models.dart';
import '../design/view.dart';
import '../screens/post.dart';
import '../theme.dart';
import 'motion.dart';

/// One measure over the last 30 days, with the posts of those days under it. A finger on it shows the day and its number.
class Chart extends StatefulWidget {
  const Chart({
    super.key,
    required this.values,
    required this.name,
    required this.posts,
    this.height = 120,
    this.light = false,
  });
  final List<double> values;
  final String name;
  final List<Post> posts;
  final double height;

  /// On the blue at the top of a page.
  final bool light;
  @override
  State<Chart> createState() => _ChartState();
}

class _ChartState extends State<Chart> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1100));
  int at = -1;
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_c.isDismissed) Motion.calm(context) ? _c.value = 1 : _c.forward();
  }

  @override
  void didUpdateWidget(Chart old) {
    super.didUpdateWidget(old);
    if (old.name != widget.name && !Motion.calm(context)) _c.forward(from: 0);
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final values = widget.values, top = nice(values.reduce(math.max)), days = lastDays, light = widget.light;
    final soft = light ? C.pale : C.soft;
    // Posts of one day would cover each other: the last one stands for the day.
    final marks = {for (final p in widget.posts) p.day: p}.values.toList();
    return LayoutBuilder(
      builder: (context, box) {
        const axis = 44.0;
        final width = box.maxWidth - axis - 8;
        double x(int i) => i / 29 * width;
        double y(int i) => widget.height * (1 - values[i] / top);
        void over(Offset p) {
          final to = (p.dx / width * 29).round().clamp(0, 29);
          if (to == at) return;
          HapticFeedback.selectionClick();
          setState(() => at = to);
        }

        return SizedBox(
          height: widget.height + 64,
          child: Stack(
            clipBehavior: Clip.none,
            children: [
              for (var i = 0; i < 5; i++)
                Positioned(
                  left: 0,
                  top: widget.height * (1 - i / 4) - 9,
                  child: ExcludeSemantics(
                    child: Text(num0(top * i / 4), style: text(12, color: soft, height: 1.5)),
                  ),
                ),
              Positioned(
                left: axis,
                top: 0,
                width: width,
                height: widget.height,
                child: Semantics(
                  label: '${widget.name}, day by day, last 30 days',
                  child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onTapDown: (e) => over(e.localPosition),
                    onHorizontalDragStart: (e) => over(e.localPosition),
                    onHorizontalDragUpdate: (e) => over(e.localPosition),
                    onHorizontalDragEnd: (_) => setState(() => at = -1),
                    child: CustomPaint(
                      painter: _Line([for (var i = 0; i < 30; i++) Offset(x(i), y(i))], _c, light, at),
                    ),
                  ),
                ),
              ),
              for (final p in marks)
                Positioned(
                  left: axis + x(days.indexOf(p.day)) - 22,
                  top: widget.height + 8,
                  width: 44,
                  height: 54,
                  child: Semantics(
                    button: true,
                    label: '${p.title}, posted ${shortDay(p.day)}',
                    excludeSemantics: true,
                    child: GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: () => openPost(p),
                      child: Column(
                        spacing: 4,
                        children: [
                          DesignView(p.design, square: true, width: 26, radius: 7),
                          Text('${dayNumber(p.day)}', style: text(12, color: soft, height: 1.3)),
                        ],
                      ),
                    ),
                  ),
                ),
              if (at >= 0)
                Positioned(
                  left: (axis + x(at) - 60).clamp(0, box.maxWidth - 120),
                  top: y(at) < widget.height * .35 ? y(at) + 14 : y(at) - 44,
                  width: 120,
                  child: IgnorePointer(
                    child: Center(
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                        decoration: BoxDecoration(
                          color: light ? Colors.white : C.ink,
                          borderRadius: BorderRadius.circular(9),
                        ),
                        child: Text.rich(
                          TextSpan(
                            children: [
                              TextSpan(
                                text: num0(values[at]),
                                style: const TextStyle(fontWeight: FontWeight.w700),
                              ),
                              TextSpan(text: '  ${shortDay(days[at])}'),
                            ],
                          ),
                          style: text(13, color: light ? C.ink : Colors.white, height: 1.3),
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
        );
      },
    );
  }
}

class _Line extends CustomPainter {
  _Line(this.points, this.t, this.light, this.at) : super(repaint: t);
  final List<Offset> points;
  final Animation<double> t;
  final bool light;
  final int at;

  @override
  void paint(Canvas canvas, Size size) {
    final color = light ? Colors.white : C.blue, rule = Paint();
    for (var i = 0; i < 5; i++) {
      rule.color = light
          ? Colors.white.withValues(alpha: i == 0 ? .5 : .16)
          : (i == 0 ? const Color(0xFFB9BDC8) : const Color(0xFFECEDF1));
      canvas.drawRect(Rect.fromLTWH(0, size.height * (1 - i / 4), size.width, 1), rule);
    }
    final path = Path()..moveTo(points[0].dx, points[0].dy);
    for (var i = 1; i < points.length; i++) {
      final a = points[i - 1], b = points[i], mid = (a.dx + b.dx) / 2;
      path.cubicTo(mid, a.dy, mid, b.dy, b.dx, b.dy);
    }
    canvas.save();
    canvas.clipRect(Rect.fromLTWH(-4, -4, (size.width + 8) * Motion.glide.transform(t.value), size.height + 8));
    final area = Path.from(path)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();
    canvas.drawPath(
      area,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [color.withValues(alpha: .42), color.withValues(alpha: 0)],
        ).createShader(Offset.zero & size),
    );
    canvas.drawPath(
      path,
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
    canvas.restore();
    if (at < 0) return;
    canvas.drawRect(
      Rect.fromLTWH(points[at].dx, 0, 1, size.height),
      Paint()..color = light ? Colors.white60 : const Color(0xFFA3A8B5),
    );
    canvas.drawCircle(points[at], 7, Paint()..color = Colors.white);
    canvas.drawCircle(points[at], 5, Paint()..color = light ? C.sun : C.blue);
  }

  @override
  bool shouldRepaint(_Line old) => old.at != at || old.points != points || old.light != light;
}

/// The totals of a few measures. One of them is chosen, for the chart beside them.
class Measures extends StatelessWidget {
  const Measures({
    super.key,
    required this.of,
    required this.value,
    required this.onChange,
    required this.number,
    this.tiles = false,
  });
  final List<int> of;
  final int value;
  final ValueChanged<int> onChange;
  final String Function(int) number;
  final bool tiles;
  @override
  Widget build(BuildContext context) => Row(
    spacing: tiles ? 10 : 6,
    children: [
      for (final m in of)
        Expanded(
          child: Semantics(
            button: true,
            selected: m == value,
            child: GestureDetector(
              onTap: () => onChange(m),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 220),
                padding: tiles ? const EdgeInsets.fromLTRB(13, 11, 6, 9) : const EdgeInsets.fromLTRB(12, 8, 6, 8),
                decoration: BoxDecoration(
                  color: m == value
                      ? (tiles ? C.pale : C.mist)
                      : (tiles ? Colors.white : Colors.white.withValues(alpha: 0)),
                  borderRadius: BorderRadius.circular(tiles ? 22 : 16),
                  border: tiles ? Border.all(color: m == value ? C.blue : Colors.white, width: 2) : null,
                  boxShadow: tiles && m != value ? lift : null,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Text(measures[m], maxLines: 1, style: text(14, color: C.soft)),
                    ),
                    FittedBox(
                      fit: BoxFit.scaleDown,
                      alignment: Alignment.centerLeft,
                      child: Roll(number(m), style: display(tiles ? 22 : 26, color: C.ink, height: 1.25)),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
    ],
  );
}
