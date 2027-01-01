import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../data/store.dart';
import '../design/draw.dart';
import '../design/view.dart';
import '../parts/icons.dart';
import '../parts/motion.dart';
import '../parts/page.dart';
import '../parts/pieces.dart';
import '../theme.dart';

class Logo extends StatelessWidget {
  const Logo({super.key, this.color = C.ink});
  final Color color;
  @override
  Widget build(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    spacing: 9,
    children: [
      Container(
        width: 28,
        height: 28,
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(
          color: C.blue,
          borderRadius: BorderRadius.circular(8),
          border: color == Colors.white
              ? Border.all(color: Colors.white, width: 1.5, strokeAlign: BorderSide.strokeAlignOutside)
              : null,
        ),
        child: const CustomPaint(painter: _Mark()),
      ),
      Text('Marketplace', style: display(18, color: color)),
    ],
  );
}

class _Mark extends CustomPainter {
  const _Mark();
  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 18);
    canvas.drawPath(
      Path()
        ..moveTo(3, 14)
        ..lineTo(3, 4)
        ..lineTo(9, 10)
        ..lineTo(15, 4)
        ..lineTo(15, 14),
      Paint()
        ..color = Colors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.4
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_Mark old) => false;
}

/// The first page: a wall of posts that drifts by, and what the app is for.
class Welcome extends StatefulWidget {
  const Welcome({super.key});
  @override
  State<Welcome> createState() => _WelcomeState();
}

class _WelcomeState extends State<Welcome> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(seconds: 26));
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

  Widget _column(List<String> keys, double from, double to) => Expanded(
    child: AnimatedBuilder(
      animation: _c,
      builder: (_, child) => Transform.translate(
        offset: Offset(0, from + (to - from) * Curves.easeInOut.transform(_c.value)),
        child: child,
      ),
      child: OverflowBox(
        maxHeight: double.infinity,
        alignment: Alignment.topCenter,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          spacing: 14,
          children: [
            for (final key in keys)
              DecoratedBox(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: const [
                    BoxShadow(color: Color(0xB3040E42), offset: Offset(0, 14), blurRadius: 24, spreadRadius: -14),
                  ],
                ),
                child: DesignView(templateOf(key).design(), radius: 24),
              ),
          ],
        ),
      ),
    ),
  );

  @override
  Widget build(BuildContext context) => AnnotatedRegion(
    value: SystemUiOverlayStyle.light,
    child: Scaffold(
      backgroundColor: Colors.white,
      body: Column(
        children: [
          Expanded(
            child: ExcludeSemantics(
              child: ClipRect(
                child: Stack(
                  children: [
                    const Positioned.fill(child: Sky()),
                    Positioned.fill(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 14),
                        child: Row(
                          spacing: 14,
                          children: [
                            _column(const ['pour', 'two', 'hire', 'closed', 'dance'], -20, -230),
                            _column(const ['yoga', 'open', 'buns', 'poll', 'cake'], -210, -16),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          Transform.translate(
            offset: const Offset(0, -30),
            child: Rise(
              child: Container(
                padding: const EdgeInsets.fromLTRB(24, 28, 24, 0),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(34)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Align(alignment: Alignment.centerLeft, child: Logo()),
                    const SizedBox(height: 16),
                    Semantics(
                      header: true,
                      label: 'Social posts in your own brand',
                      excludeSemantics: true,
                      child: Wrap(
                        children: [
                          for (final (i, w) in 'Social posts in your own brand'.split(' ').indexed)
                            Rise(
                              k: 4 + i,
                              pop: true,
                              child: Text(
                                '$w ',
                                style: display(
                                  38,
                                  weight: FontWeight.w800,
                                  height: 1.06,
                                  color: i > 2 ? C.blue : C.ink,
                                ),
                              ),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 10),
                    Text('Make and publish everywhere, then see what works.', style: text(17, color: C.soft)),
                    const SizedBox(height: 24),
                    Btn(
                      'Log in',
                      look: Look.main,
                      wide: true,
                      tall: 52,
                      onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const Login())),
                    ),
                  ],
                ),
              ),
            ),
          ),
          SizedBox(height: MediaQuery.paddingOf(context).bottom),
        ],
      ),
    ),
  );
}

/// Logging in. As on the web, no code is sent yet: any six digits open the app.
class Login extends StatefulWidget {
  const Login({super.key});
  @override
  State<Login> createState() => _LoginState();
}

class _LoginState extends State<Login> {
  final _who = TextEditingController(text: store.email), _code = TextEditingController();
  bool sent = false;
  String error = '';

  void _next() {
    final who = _who.text.trim();
    if (!sent) {
      final ok = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(who) || RegExp(r'^\+?[\d ()-]{7,}$').hasMatch(who);
      return setState(() => ok ? sent = true : error = 'Enter an email or phone number');
    }
    if (!RegExp(r'^\d{6}$').hasMatch(_code.text)) return setState(() => error = 'Enter 6 digits');
    TextInput.finishAutofillContext();
    Navigator.popUntil(context, (route) => route.isFirst);
    store.change(() {
      store.email = who;
      store.signedIn = true;
    });
  }

  @override
  void dispose() {
    _who.dispose();
    _code.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => PhonePage(
    root: true,
    head: const Logo(color: Colors.white),
    hero: Padding(
      padding: const EdgeInsets.fromLTRB(0, 18, 0, 26),
      child: SizedBox(
        height: 160,
        child: Stack(
          alignment: Alignment.center,
          children: [
            for (final (i, key) in const [(0, 'yoga'), (2, 'dance'), (1, 'buns')])
              Transform.translate(
                offset: Offset((i - 1) * 96, i == 1 ? 0 : 12),
                child: Transform.rotate(
                  angle: (i - 1) * 9 * math.pi / 180,
                  child: Rise(pop: true, k: i * 2, child: DesignView(templateOf(key).design(), width: 128, radius: 22)),
                ),
              ),
          ],
        ),
      ),
    ),
    children: [
      const SizedBox(height: 10),
      Text('Log in', style: display(32, color: C.ink)),
      const SizedBox(height: 18),
      if (!sent)
        Field(
          key: const ValueKey('who'),
          controller: _who,
          label: 'Email or phone',
          keyboard: TextInputType.emailAddress,
          onChanged: (_) => setState(() => error = ''),
          onDone: _next,
        )
      else
        Field(
          key: const ValueKey('code'),
          controller: _code,
          label: '6-digit code',
          keyboard: TextInputType.number,
          max: 6,
          spaced: true,
          onChanged: (_) => setState(() => error = ''),
          onDone: _next,
        ),
      if (error.isNotEmpty)
        Semantics(
          liveRegion: true,
          child: Padding(
            padding: const EdgeInsets.only(top: 8),
            child: Text(error, style: text(15, color: C.bad)),
          ),
        ),
      const SizedBox(height: 18),
      Btn(sent ? 'Log in' : 'Continue', look: Look.main, wide: true, tall: 50, onTap: _next),
      const SizedBox(height: 14),
      Row(
        spacing: 8,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Ic('info', size: 18, color: C.soft),
          Expanded(
            child: Text(
              'Sign-in is not connected yet, so no code is sent.${sent ? ' Any 6 digits open the app.' : ''}',
              style: text(14.5, color: C.soft),
            ),
          ),
        ],
      ),
      if (sent)
        Btn(
          'Use a different email or phone',
          look: Look.quiet,
          wide: true,
          onTap: () => setState(() {
            sent = false;
            error = '';
          }),
        ),
    ],
  );
}
