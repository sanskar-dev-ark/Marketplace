import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../nav.dart';
import '../theme.dart';
import 'motion.dart';
import 'pieces.dart';

/// A child of a page that reaches to both edges of the screen, such as a row that scrolls sideways.
class Bleed extends StatelessWidget {
  const Bleed(this.child, {super.key});
  final Widget child;
  @override
  Widget build(BuildContext context) => child;
}

/// The frame of every page: a blue sky, with the `hero` in it, and a white sheet that slides over it. Everything scrolls
/// together, under a bar that stays.
class PhonePage extends StatefulWidget {
  const PhonePage({
    super.key,
    this.title = '',
    this.head,
    this.actions = const [],
    this.hero,
    required this.children,
    this.foot,
    this.root = false,
  });
  final String title;

  /// In the place of the title.
  final Widget? head, hero, foot;
  final List<Widget> actions, children;

  /// One of the tabs: a large title, and nothing to go back to.
  final bool root;
  @override
  State<PhonePage> createState() => _PhonePageState();
}

class _PhonePageState extends State<PhonePage> {
  final _scroll = ScrollController();
  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final safe = MediaQuery.paddingOf(context), roof = safe.top + 62, calm = Motion.calm(context);
    final sky = Container(
      width: double.infinity,
      padding: EdgeInsets.fromLTRB(20, 4, 20, widget.hero == null ? 4 : 20),
      child: widget.hero ?? const SizedBox(height: 0, width: double.infinity),
    );
    return AnnotatedRegion(
      value: SystemUiOverlayStyle.light,
      child: Scaffold(
        backgroundColor: C.ice,
        body: Column(
          children: [
            Expanded(
              child: Stack(
                children: [
                  // Blue behind the top, for when the page is pulled down.
                  Positioned(
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 300,
                    child: ColoredBox(
                      color: C.blue,
                      child: Container(margin: const EdgeInsets.only(top: 240), color: C.ice),
                    ),
                  ),
                  SingleChildScrollView(
                    controller: _scroll,
                    primary: false,
                    keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
                    physics: const AlwaysScrollableScrollPhysics(parent: BouncingScrollPhysics()),
                    child: Column(
                      children: [
                        Stack(
                          clipBehavior: Clip.none,
                          children: [
                            const Positioned(top: 0, left: 0, right: 0, bottom: -34, child: Sky()),
                            Padding(
                              padding: EdgeInsets.only(top: roof),
                              child: DefaultTextStyle.merge(
                                style: const TextStyle(color: Colors.white),
                                child: calm || widget.hero == null
                                    ? sky
                                    : AnimatedBuilder(
                                        animation: _scroll,
                                        child: sky,
                                        // The sky sinks back as the sheet comes over it.
                                        builder: (_, child) {
                                          final t = _scroll.hasClients ? (_scroll.offset / 240).clamp(0.0, 1.0) : 0.0;
                                          return Opacity(
                                            opacity: 1 - .75 * t,
                                            child: Transform.translate(
                                              offset: Offset(0, 46 * t),
                                              child: Transform.scale(scale: 1 - .05 * t, child: child),
                                            ),
                                          );
                                        },
                                      ),
                              ),
                            ),
                          ],
                        ),
                        Container(
                          width: double.infinity,
                          padding: EdgeInsets.only(top: 22, bottom: widget.foot == null ? 118 + safe.bottom : 28),
                          decoration: const BoxDecoration(
                            color: C.ice,
                            borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              for (final (i, child) in widget.children.indexed)
                                Rise(
                                  k: i,
                                  child: child is Bleed
                                      ? child
                                      : Padding(padding: const EdgeInsets.symmetric(horizontal: 20), child: child),
                                ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  Positioned(
                    top: 0,
                    left: 0,
                    right: 0,
                    child: Container(
                      height: roof,
                      color: C.blue,
                      padding: EdgeInsets.fromLTRB(widget.root ? 20 : 8, safe.top + 10, 20, 8),
                      child: DefaultTextStyle.merge(
                        style: const TextStyle(color: Colors.white),
                        child: Row(
                          spacing: 8,
                          children: [
                            if (!widget.root) const Btn.icon('Back', icon: 'back', look: Look.quietOnSky, onTap: back),
                            Expanded(
                              child:
                                  widget.head ??
                                  Semantics(
                                    header: true,
                                    child: Text(
                                      widget.title,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: display(widget.root ? 30 : 20, color: Colors.white),
                                    ),
                                  ),
                            ),
                            ...widget.actions,
                          ],
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            if (widget.foot != null)
              Container(
                padding: EdgeInsets.fromLTRB(20, 14, 20, math.max(20, safe.bottom)),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(26)),
                  boxShadow: [
                    BoxShadow(color: Color(0x401237C4), offset: Offset(0, -8), blurRadius: 26, spreadRadius: -10),
                  ],
                ),
                child: widget.foot,
              ),
          ],
        ),
      ),
    );
  }
}

/// Two soft lights that drift behind the top of a page.
class Sky extends StatefulWidget {
  const Sky({super.key});
  @override
  State<Sky> createState() => _SkyState();
}

class _SkyState extends State<Sky> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(seconds: 14));
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    Motion.calm(context) ? _c.stop() : _c.repeat(reverse: true);
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) =>
      RepaintBoundary(child: CustomPaint(painter: _SkyPainter(_c, MediaQuery.paddingOf(context).top + 62)));
}

class _SkyPainter extends CustomPainter {
  _SkyPainter(this.t, this.roof) : super(repaint: t);
  final double roof;
  final Animation<double> t;
  @override
  void paint(Canvas canvas, Size size) {
    final box = Offset.zero & size, k = Curves.easeInOut.transform(t.value);
    canvas.clipRect(box);
    canvas.drawRect(
      box,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment(-.2, -1),
          end: Alignment(.2, 1),
          colors: [C.blue, C.deep],
          stops: [.3, 1],
        ).createShader(box),
    );
    void light(Offset at, double r, Color color, double k) {
      final rect = Rect.fromCircle(center: at + Offset(-46 * k, 38 * k), radius: r * (1 + .18 * k));
      canvas.drawOval(
        rect,
        Paint()
          ..shader = RadialGradient(
            colors: [color, color.withValues(alpha: 0)],
            stops: const [0, .72],
          ).createShader(rect),
      );
    }

    light(Offset(size.width - 20, 30), 160, const Color(0xBF7AAAFF), k);
    light(Offset(-10, size.height), 140, const Color(0x6B40D6FF), 1 - k);
    // Plain blue behind the bar, and from there the lights fade in.
    final top = Rect.fromLTWH(0, 0, size.width, roof + 70);
    canvas.drawRect(
      top,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [C.blue, C.blue.withValues(alpha: 0)],
          stops: [roof / (roof + 70), 1],
        ).createShader(top),
    );
  }

  @override
  bool shouldRepaint(_SkyPainter old) => old.roof != roof;
}
