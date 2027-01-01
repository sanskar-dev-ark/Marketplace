import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../design/svg.dart';
import '../nav.dart';
import '../theme.dart';
import 'icons.dart';

const _tabs = [
  ('home', 'Home'),
  ('calendar', 'Calendar'),
  ('plus', 'Create'),
  ('results', 'Insights'),
  ('profile', 'Profile'),
];

/// The bar at the bottom. A pale piece slides to the tab in use, and each icon has a small movement of its own when pressed.
class TabBar2 extends StatefulWidget {
  const TabBar2({super.key});
  @override
  State<TabBar2> createState() => _TabBar2State();
}

class _TabBar2State extends State<TabBar2> with TickerProviderStateMixin {
  late final _taps = [
    for (final _ in _tabs) AnimationController(vsync: this, duration: const Duration(milliseconds: 800), value: 1),
  ];
  @override
  void dispose() {
    for (final c in _taps) {
      c.dispose();
    }
    super.dispose();
  }

  void _press(int i) {
    HapticFeedback.selectionClick();
    if (!Motion.calm(context)) _taps[i].forward(from: 0);
    goTab(i);
  }

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: tab,
    builder: (context, now, _) => Container(
      height: 66,
      padding: const EdgeInsets.all(6),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: .97),
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: const Color(0x122152F3), strokeAlign: BorderSide.strokeAlignOutside),
        boxShadow: const [
          BoxShadow(color: Color(0x660B1F6B), offset: Offset(0, 14), blurRadius: 30, spreadRadius: -12),
        ],
      ),
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          AnimatedAlign(
            duration: Duration(milliseconds: Motion.calm(context) ? 0 : 450),
            curve: const Cubic(.3, 1.35, .5, 1),
            alignment: Alignment(now / 2 - 1, 0),
            child: FractionallySizedBox(
              widthFactor: .2,
              heightFactor: 1,
              child: AnimatedOpacity(
                duration: const Duration(milliseconds: 300),
                opacity: now == create ? 0 : 1,
                child: Container(
                  margin: const EdgeInsets.symmetric(horizontal: 2),
                  decoration: BoxDecoration(color: C.mist, borderRadius: BorderRadius.circular(22)),
                ),
              ),
            ),
          ),
          Row(
            children: [
              for (final (i, (icon, label)) in _tabs.indexed)
                Expanded(
                  child: Semantics(
                    button: true,
                    selected: i == now,
                    label: label,
                    excludeSemantics: true,
                    onTap: () => _press(i),
                    child: GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: () => _press(i),
                      child: Stack(
                        clipBehavior: Clip.none,
                        alignment: Alignment.topCenter,
                        children: [
                          if (i == create)
                            Positioned(top: -28, child: _Plus(_taps[i]))
                          else
                            Positioned(
                              top: 6,
                              child: CustomPaint(
                                size: const Size.square(24),
                                painter: _TabIcon(icon, _taps[i], i == now),
                              ),
                            ),
                          Positioned(
                            bottom: 4,
                            child: Text(
                              label,
                              textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.15),
                              style: text(
                                12,
                                height: 1.3,
                                weight: FontWeight.w600,
                                color: i == now || i == create ? C.blue : C.soft,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
    ),
  );
}

/// The plus rises out of the bar. Pressed, it springs, makes a quarter turn and sends out a ring.
class _Plus extends StatelessWidget {
  const _Plus(this.t);
  final Animation<double> t;
  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: t,
    builder: (_, _) {
      final turn = Curves.easeOut.transform((t.value / .56).clamp(0, 1));
      return Stack(
        alignment: Alignment.center,
        children: [
          if (t.value < 1)
            Transform.scale(
              scale: 1 + .45 * t.value,
              child: Container(
                width: 60,
                height: 60,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(color: C.blue.withValues(alpha: .6 * (1 - t.value)), width: 2),
                ),
              ),
            ),
          Transform.scale(
            scale: _at(t.value, const [(0, .86), (.28, 1.1), (.56, 1), (1, 1)]),
            child: Container(
              width: 60,
              height: 60,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(22),
                border: Border.all(color: Colors.white, width: 4),
                gradient: const LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [Color(0xFF4B7BFF), C.blue, C.deep],
                  stops: [0, .55, 1],
                ),
                boxShadow: const [
                  BoxShadow(color: Color(0x992152F3), offset: Offset(0, 9), blurRadius: 16, spreadRadius: -6),
                ],
              ),
              child: Transform.rotate(
                angle: (turn - 1) * 1.5708,
                child: const Ic('plus', size: 26, bold: true, color: Colors.white),
              ),
            ),
          ),
        ],
      );
    },
  );
}

/// The value of a movement at time `t`, given its places as (time, value).
double _at(double t, List<(double, double)> places) {
  for (var i = 1; i < places.length; i++) {
    final (from, a) = places[i - 1];
    final (to, b) = places[i];
    if (t <= to) return a + (b - a) * Curves.easeInOut.transform(((t - from) / (to - from)).clamp(0, 1));
  }
  return places.last.$2;
}

final _paths = {
  for (final d in [
    'M9 20H4v-9M20 11v9h-5',
    'M4 11l8-7 8 7',
    'M9 20v-6h6v6',
    'M3 10h18',
    'M8 3v4M16 3v4',
    'M4 30V10',
    'M10 30V5',
    'M16 30V13',
    'M21 20H3',
    'M4 21c.6-4.4 3.7-7 8-7s7.4 2.6 8 7',
    'M3 10h18v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5z',
    'M8 14h8M8 17.5h5',
  ])
    d: pathOf(d),
};

class _TabIcon extends CustomPainter {
  _TabIcon(this.name, this.time, this.on) : super(repaint: time);
  final String name;
  final Animation<double> time;
  final bool on;

  @override
  void paint(Canvas canvas, Size size) {
    final t = time.value, playing = t < 1, color = on ? C.blue : C.soft;
    final pen = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = on ? 2.2 : 1.8
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    void path(String d, [Paint? paint]) => canvas.drawPath(_paths[d]!, paint ?? pen);
    void moved(double x, double y, VoidCallback draw) {
      canvas.save();
      canvas.translate(x, y);
      draw();
      canvas.restore();
    }

    void sized(double ox, double oy, double sx, double sy, VoidCallback draw) => moved(ox, oy, () {
      canvas.scale(sx, sy);
      canvas.translate(-ox, -oy);
      draw();
    });

    canvas.scale(size.width / 24);
    switch (name) {
      // The roof pops up and settles, the door swings open and shut.
      case 'home':
        sized(
          12,
          20,
          _at(t, const [(0, 1.05), (.3, .97), (.6, 1.03), (.9, 1), (1, 1)]),
          _at(t, const [(0, .9), (.3, 1.06), (.6, .96), (.9, 1), (1, 1)]),
          () {
            path('M9 20H4v-9M20 11v9h-5');
            moved(
              0,
              _at(t, const [(0, 0), (.12, 0), (.36, -3.5), (.58, .8), (.75, 0), (1, 0)]),
              () => path('M4 11l8-7 8 7'),
            );
            path('M9 20v-6h6v6');
            if (playing) {
              sized(
                9,
                17,
                _at(t, const [(0, 1), (.45, .18), (.58, .18), (.92, 1), (1, 1)]),
                1,
                () => canvas.drawRect(
                  const Rect.fromLTWH(9, 14, 6, 6),
                  Paint()..color = color.withValues(alpha: _at(t, const [(0, 1), (.92, 1), (1, 0)])),
                ),
              );
            }
          },
        );
      // Two pages lift from the bottom and turn over the top, one after the other.
      case 'calendar':
        canvas.drawRRect(RRect.fromRectXY(const Rect.fromLTWH(3, 5, 18, 16), 2.5, 2.5), pen);
        for (final from in playing ? const [.3, 0.0] : const <double>[]) {
          final leaf = ((t - from) / .58).clamp(0.0, 1.0);
          if (leaf >= 1) continue;
          sized(12, 10, 1, _at(leaf, const [(0, 1), (.5, .02), (1, -.62)]), () {
            final fade = _at(leaf, const [(0, 1), (.6, 1), (1, 0)]);
            path(
              'M3 10h18v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5z',
              Paint()..color = Colors.white.withValues(alpha: fade),
            );
            final line = Paint.from(pen)..color = color.withValues(alpha: fade);
            path('M3 10h18v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5z', line);
            path('M8 14h8M8 17.5h5', line);
          });
        }
        path('M3 10h18');
        moved(0, _at(t, const [(0, 0), (.27, -1.2), (.53, .5), (.88, 0), (1, 0)]), () => path('M8 3v4M16 3v4'));
      // The bars go up and down in turn; what is below the line is cut off.
      case 'results':
        canvas.save();
        canvas.clipRect(const Rect.fromLTWH(-4, -8, 32, 28));
        moved(0, _at(t, const [(0, 0), (.25, -5), (.52, 3), (.78, -1.5), (1, 0)]), () => path('M4 30V10'));
        moved(0, _at(t, const [(0, 0), (.25, 6), (.52, -2.5), (.78, 1.5), (1, 0)]), () => path('M10 30V5'));
        moved(0, _at(t, const [(0, 0), (.25, -2), (.52, -7), (.78, 1.5), (1, 0)]), () => path('M16 30V13'));
        canvas.restore();
        path('M21 20H3');
      // The person ducks, pops back up and nods hello.
      default:
        moved(
          0,
          _at(t, const [(0, 0), (.18, 2), (.42, -1.5), (.62, 0), (1, 0)]),
          () => path('M4 21c.6-4.4 3.7-7 8-7s7.4 2.6 8 7'),
        );
        moved(
          _at(t, const [(0, 0), (.42, 0), (.62, 1.2), (.8, -.6), (1, 0)]),
          _at(t, const [(0, 0), (.18, 3.5), (.42, -2.5), (.62, .8), (1, 0)]),
          () => canvas.drawCircle(const Offset(12, 8), 4, pen),
        );
    }
  }

  @override
  bool shouldRepaint(_TabIcon old) => old.on != on;
}
