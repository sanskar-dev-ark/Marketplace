import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../data/models.dart';
import '../data/store.dart';
import '../design/view.dart';
import '../nav.dart';
import '../screens/post.dart';
import '../theme.dart';
import 'icons.dart';

/// The next posts as a pile of cards. The front one is thrown aside, to either side, and goes to the back.
class Deck extends StatefulWidget {
  const Deck({super.key, required this.posts});
  final List<Post> posts;
  @override
  State<Deck> createState() => _DeckState();
}

class _DeckState extends State<Deck> with SingleTickerProviderStateMixin {
  int at = 0;
  double dx = 0;
  bool held = false;
  String gone = '';
  int side = -1;
  Timer? _turn, _clear;

  @override
  void initState() {
    super.initState();
    _play();
  }

  @override
  void dispose() {
    _turn?.cancel();
    _clear?.cancel();
    super.dispose();
  }

  void _play() {
    _turn?.cancel();
    _turn = Timer.periodic(const Duration(seconds: 5), (_) {
      if (!held && mounted && TickerMode.valuesOf(context).enabled && !Motion.calm(context)) _toss(-1);
    });
  }

  void _toss(int way) {
    if (widget.posts.length < 2) return setState(() => dx = 0);
    setState(() {
      side = way;
      gone = Motion.calm(context) ? '' : widget.posts[at].id;
      at = (at + 1) % widget.posts.length;
      dx = 0;
    });
    _clear?.cancel();
    _clear = Timer(const Duration(milliseconds: 330), () => setState(() => gone = ''));
  }

  @override
  Widget build(BuildContext context) {
    final posts = widget.posts, n = posts.length;
    if (at >= n) at = 0;
    // The cards from the back of the pile to the front, the one that flies off over all of them.
    final order = [for (var i = 0; i < n; i++) i]..sort((a, b) => _height(b).compareTo(_height(a)));
    return Column(
      children: [
        GestureDetector(
          onHorizontalDragStart: (_) => setState(() => held = true),
          onHorizontalDragUpdate: (e) => setState(() => dx += e.delta.dx * (n > 1 ? 1 : .2)),
          onHorizontalDragEnd: (e) {
            held = false;
            if (dx.abs() > 80 || e.velocity.pixelsPerSecond.dx.abs() > 500) {
              HapticFeedback.selectionClick();
              _toss(dx < 0 ? -1 : 1);
            } else {
              setState(() => dx = 0);
            }
            _play();
          },
          onHorizontalDragCancel: () => setState(() {
            held = false;
            dx = 0;
          }),
          child: SizedBox(
            height: 172,
            child: LayoutBuilder(
              builder: (context, box) =>
                  Stack(clipBehavior: Clip.none, children: [for (final i in order) _card(posts[i], i, box.maxWidth)]),
            ),
          ),
        ),
        if (n > 1)
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              for (var i = 0; i < n; i++)
                Semantics(
                  button: true,
                  selected: i == at,
                  label: posts[i].title,
                  child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onTap: () {
                      setState(() => at = i);
                      _play();
                    },
                    child: SizedBox(
                      height: 44,
                      width: i == at ? 36 : 28,
                      child: Center(
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 300),
                          curve: Motion.spring,
                          width: i == at ? 24 : 7,
                          height: 7,
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: i == at ? 1 : .5),
                            borderRadius: BorderRadius.circular(9),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
      ],
    );
  }

  int _rank(int i) => (i - at + widget.posts.length) % widget.posts.length;
  int _height(int i) => widget.posts[i].id == gone ? -1 : _rank(i);

  Widget _card(Post p, int i, double width) {
    final rank = _rank(i), flies = p.id == gone;
    // The cards behind come forward as the front one is pulled away.
    final near = math.max<double>(0, rank - math.min<double>(1, dx.abs() / 160));
    final (double x, double y, double turn, double scale, double seen) = flies
        ? (side * width * 1.25, 0.0, side * .227, 1.0, 0.0)
        : rank == 0
        ? (dx, 0.0, dx / 24 * math.pi / 180, 1.0, 1.0)
        : (0.0, near * 13, 0.0, 1 - near * .065, rank > 2 ? 0.0 : 1.0);
    final time = Duration(milliseconds: Motion.calm(context) || (rank == 0 && held) ? 0 : (flies ? 320 : 420));
    return AnimatedPositioned(
      key: ValueKey(p.id),
      duration: time,
      curve: flies ? Curves.easeOut : const Cubic(.25, 1.2, .4, 1),
      left: x,
      top: y,
      width: width,
      height: 146,
      child: IgnorePointer(
        ignoring: rank > 0 || flies,
        child: ExcludeSemantics(
          excluding: rank > 0,
          child: AnimatedOpacity(
            duration: const Duration(milliseconds: 300),
            opacity: seen,
            child: AnimatedRotation(
              duration: time,
              turns: turn / (2 * math.pi),
              child: AnimatedScale(
                duration: time,
                curve: const Cubic(.25, 1.2, .4, 1),
                scale: scale,
                child: GestureDetector(
                  onTap: () => openPost(p, 'deck'),
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(26),
                      boxShadow: const [
                        BoxShadow(color: Color(0x99061454), offset: Offset(0, 14), blurRadius: 26, spreadRadius: -14),
                      ],
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      spacing: 16,
                      children: [
                        Art(place: 'deck${p.id}', child: DesignView(p.design, square: true, radius: 18)),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const SizedBox(height: 4),
                              Container(
                                padding: const EdgeInsets.fromLTRB(7, 4, 10, 4),
                                decoration: BoxDecoration(color: C.mist, borderRadius: BorderRadius.circular(99)),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  spacing: 5,
                                  children: [
                                    const Ic('clock', size: 14, bold: true, color: C.deep),
                                    Flexible(
                                      child: Text(
                                        whenOfPost(p),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: text(13, color: C.deep, weight: FontWeight.w600, height: 1.3),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(height: 8),
                              Expanded(
                                child: Text(
                                  p.title,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                  style: display(18, color: C.ink, height: 1.22),
                                ),
                              ),
                              Nets(p.nets),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
