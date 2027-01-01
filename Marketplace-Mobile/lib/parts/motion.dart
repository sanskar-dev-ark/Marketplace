import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../theme.dart';
import 'icons.dart';

/// Comes up into its place when it first shows. `k` counts what comes before it, so the parts of a page follow each other.
class Rise extends StatefulWidget {
  const Rise({super.key, required this.child, this.k = 0, this.pop = false});
  final Widget child;
  final int k;

  /// Grows out of its middle instead of coming up.
  final bool pop;
  @override
  State<Rise> createState() => _RiseState();
}

class _RiseState extends State<Rise> with SingleTickerProviderStateMixin {
  late final _wait = widget.pop ? widget.k * 45 : widget.k.clamp(0, 5) * 50;
  late final _c = AnimationController(
    vsync: this,
    duration: Duration(milliseconds: 500 + _wait),
  );
  late final _t = CurvedAnimation(
    parent: _c,
    curve: Interval(_wait / (500 + _wait), 1, curve: widget.pop ? Motion.spring : Motion.glide),
  );
  bool _begun = false;
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_begun) return;
    _begun = true;
    Motion.calm(context) ? _c.value = 1 : _c.forward();
  }

  @override
  void dispose() {
    _t.dispose();
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: _t,
    child: widget.child,
    builder: (_, child) => Opacity(
      opacity: _t.value.clamp(0, 1),
      child: widget.pop
          ? Transform.scale(scale: .7 + .3 * _t.value, child: child)
          : Transform.translate(offset: Offset(0, 22 * (1 - _t.value)), child: child),
    ),
  );
}

/// A number whose digits roll to their value.
class Roll extends StatefulWidget {
  const Roll(this.value, {super.key, required this.style});
  final String value;
  final TextStyle style;
  @override
  State<Roll> createState() => _RollState();
}

class _RollState extends State<Roll> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1100));
  late List<double> _from = List.filled(widget.value.length, 0);
  bool _begun = false;

  // Counted from the right, so the units stay the units when a number gets longer.
  List<double> _targets(String s) => [for (final c in s.split('').reversed) 10.0 + (int.tryParse(c) ?? 0)];
  List<double> _now(String s) {
    final to = _targets(s), t = Motion.glide.transform(_c.value);
    return [
      for (var i = 0; i < to.length; i++)
        (i < _from.length ? _from[i] : 0) + (to[i] - (i < _from.length ? _from[i] : 0)) * t,
    ];
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_begun) return;
    _begun = true;
    Motion.calm(context) ? _c.value = 1 : _c.forward();
  }

  @override
  void didUpdateWidget(Roll old) {
    super.didUpdateWidget(old);
    if (old.value == widget.value) return;
    _from = _now(old.value);
    _c.duration = const Duration(milliseconds: 600);
    Motion.calm(context) ? _c.value = 1 : _c.forward(from: 0);
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final style = DefaultTextStyle.of(context).style.merge(widget.style), scale = MediaQuery.textScalerOf(context);
    final cells = {
      for (final c in {...'0123456789'.split(''), ...widget.value.split('')})
        c: TextPainter(
          text: TextSpan(text: c, style: style),
          textScaler: scale,
          textDirection: TextDirection.ltr,
        )..layout(),
    };
    final width = widget.value.split('').fold(0.0, (sum, c) => sum + cells[c]!.width);
    return Semantics(
      label: widget.value,
      child: CustomPaint(
        size: Size(width, cells['0']!.height),
        painter: _RollPainter(widget.value, cells, _c, () => _now(widget.value)),
      ),
    );
  }
}

class _RollPainter extends CustomPainter {
  _RollPainter(this.value, this.cells, Animation<double> t, this.now) : super(repaint: t);
  final String value;
  final Map<String, TextPainter> cells;
  final List<double> Function() now;
  @override
  void paint(Canvas canvas, Size size) {
    final at = now();
    var x = 0.0;
    for (var i = 0; i < value.length; i++) {
      final c = cells[value[i]]!, n = at[value.length - 1 - i];
      if (int.tryParse(value[i]) == null || n % 1 == 0) {
        c.paint(canvas, Offset(x, 0));
      } else {
        canvas.save();
        canvas.clipRect(Rect.fromLTWH(x - 2, 0, c.width + 4, size.height));
        final low = cells['${n.floor() % 10}']!, high = cells['${n.ceil() % 10}']!, part = n - n.floor();
        low.paint(canvas, Offset(x + (c.width - low.width) / 2, -part * size.height));
        high.paint(canvas, Offset(x + (c.width - high.width) / 2, (1 - part) * size.height));
        canvas.restore();
      }
      x += c.width;
    }
  }

  @override
  bool shouldRepaint(_RollPainter old) => true;
}

/// What a swipe does: its icon, word and colour. `go` answers whether the row may leave the list.
typedef SwipeAct = ({String icon, String label, Color color, bool Function() go});

/// A row that is swiped to either side. Everything it does is also a button somewhere, for those who do not swipe.
class SwipeRow extends StatefulWidget {
  const SwipeRow({super.key, required this.child, this.right, this.left});
  final Widget child;
  final SwipeAct? right, left;
  @override
  State<SwipeRow> createState() => _SwipeRowState();
}

class _SwipeRowState extends State<SwipeRow> with SingleTickerProviderStateMixin {
  static const far = 92.0;
  late final AnimationController _back = AnimationController.unbounded(vsync: this)
    ..addListener(() => setState(() => _dx = _back.value));
  double _dx = 0;
  bool _ready = false;
  SwipeAct? get _act => _dx > 0 ? widget.right : widget.left;

  void _to(double x, VoidCallback? then) => _back
    ..value = _dx
    ..animateTo(
      x,
      duration: Duration(milliseconds: Motion.calm(context) ? 1 : (x == 0 ? 340 : 200)),
      curve: x == 0 ? Motion.spring : Curves.easeIn,
    ).whenComplete(() => then?.call());

  @override
  void dispose() {
    _back.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final act = _dx == 0 ? null : _act,
        shown = act == null
            ? _dx * .12
            : (_dx.abs() > far && !_back.isAnimating ? _dx * .5 + _dx.sign * far * .5 : _dx);
    return GestureDetector(
      onHorizontalDragUpdate: (e) => setState(() {
        _dx += e.delta.dx;
        final now = _act != null && _dx.abs() > far;
        if (now && !_ready) HapticFeedback.mediumImpact();
        _ready = now;
      }),
      onHorizontalDragEnd: (_) {
        final act = _ready ? _act : null;
        _ready = false;
        if (act == null) return _to(0, null);
        _to(_dx.sign * context.size!.width * 1.1, () {
          if (!act.go() && mounted) _to(0, null);
        });
      },
      onHorizontalDragCancel: () => _dx == 0 ? null : _to(0, null),
      child: Stack(
        children: [
          if (act != null)
            Positioned.fill(
              child: Container(
                margin: const EdgeInsets.all(1),
                padding: const EdgeInsets.symmetric(horizontal: 22),
                alignment: _dx > 0 ? Alignment.centerLeft : Alignment.centerRight,
                decoration: BoxDecoration(color: act.color, borderRadius: BorderRadius.circular(22)),
                child: AnimatedScale(
                  duration: const Duration(milliseconds: 260),
                  curve: Motion.spring,
                  scale: _ready ? 1.12 : .88,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    spacing: 3,
                    children: [
                      Ic(act.icon, size: 22, bold: true, color: Colors.white),
                      Text(
                        act.label,
                        style: text(13, color: Colors.white, weight: FontWeight.w600),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          Transform.translate(offset: Offset(shown, 0), child: widget.child),
        ],
      ),
    );
  }
}
