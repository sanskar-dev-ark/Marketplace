import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../data/actions.dart';
import '../data/days.dart';
import '../data/insights.dart';
import '../data/models.dart';
import '../data/store.dart';
import '../data/sync.dart';
import '../design/view.dart';
import '../nav.dart';
import '../parts/chart.dart';
import '../parts/icons.dart';
import '../parts/motion.dart';
import '../parts/page.dart';
import '../parts/pieces.dart';
import '../theme.dart';
import 'comments.dart';

/// Opens the page of a post. `place` names the picture that was pressed: it grows into the one on the page.
void openPost(Post p, [String place = '']) {
  pressedArt.value = place.isEmpty ? '' : '$place${p.id}';
  open(PostPage(p.id), foot: true);
}

/// A post in a list: its picture, when it goes out, and where.
class PostRow extends StatelessWidget {
  const PostRow(this.post, {super.key, this.place = 'row'});
  final Post post;
  final String place;
  @override
  Widget build(BuildContext context) => Box(
    onTap: () => openPost(post, place),
    padding: const EdgeInsets.fromLTRB(11, 11, 16, 11),
    child: Row(
      spacing: 14,
      children: [
        Art(place: '$place${post.id}', child: DesignView(post.design, square: true, width: 62, radius: 14)),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: 2,
            children: [
              Text(
                whenOfPost(post),
                style: text(14, color: C.link, weight: FontWeight.w500),
              ),
              Text(
                post.title,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: text(16, weight: FontWeight.w500, height: 1.3),
              ),
            ],
          ),
        ),
        Nets(post.nets, size: 20),
      ],
    ),
  );
}

class PostPage extends StatefulWidget {
  const PostPage(this.id, {super.key});
  final String id;
  @override
  State<PostPage> createState() => _PostPageState();
}

class _PostPageState extends State<PostPage> {
  int m = 5;
  String net = 'all';
  bool busy = false;

  Future<void> _retry(Post p) async {
    setState(() => busy = true);
    try {
      await sync.retryPost(p);
    } catch (error) {
      oops(error);
    }
    if (mounted) setState(() => busy = false);
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final p = store.post(widget.id);
      if (p == null) return const PhonePage(title: 'Post', children: [None('This post is not here any more.')]);
      final now = statusOf(p), done = now == Status.done;
      final said = store.heard.where((c) => c.post == p.id && c.state != 'hid').toList();
      return PhonePage(
        title: done ? 'Posted' : now.label,
        hero: Column(
          children: [
            SizedBox(
              height: 218,
              width: double.infinity,
              child: Center(
                child: Hero(
                  tag: 'art',
                  transitionOnUserGestures: true,
                  child: Container(
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: const [
                        BoxShadow(color: Color(0xB3040E42), offset: Offset(0, 20), blurRadius: 34, spreadRadius: -16),
                      ],
                    ),
                    child: DesignView(p.design, brand: store.brandOf(p), radius: 24),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Text(p.title, textAlign: TextAlign.center, style: display(25, height: 1.15)),
            const SizedBox(height: 5),
            Text(whenOfPost(p), style: text(16, color: C.pale)),
          ],
        ),
        foot: canEdit(p)
            ? Row(
                spacing: 10,
                children: [
                  Btn.icon(
                    'Delete post',
                    icon: 'trash',
                    onTap: () {
                      back();
                      removePost(p);
                    },
                  ),
                  if (now == Status.err)
                    Expanded(
                      child: Btn('Try again', wide: true, busy: busy, onTap: () => _retry(p)),
                    ),
                  Expanded(
                    child: Btn(
                      now == Status.draft ? 'Continue' : 'Edit post',
                      icon: 'pen',
                      wide: true,
                      look: Look.main,
                      onTap: () => editPost(p),
                    ),
                  ),
                ],
              )
            : Btn('Post again', wide: true, look: Look.dark, onTap: () => editPost(p, again: true)),
        children: [
          for (final e in p.results.entries.where((e) => e.value.failed))
            Container(
              margin: const EdgeInsets.only(bottom: 14),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(color: C.badBack, borderRadius: BorderRadius.circular(14)),
              child: Text(
                '${networkName[e.key]}: ${e.value.message.isEmpty ? 'the post did not go out' : e.value.message}',
                style: text(15, color: C.bad, weight: FontWeight.w500),
              ),
            ),
          Box(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 8,
              children: [
                Text(done ? 'Posted to' : 'Posting to', style: text(16, color: C.soft)),
                if (p.nets.isEmpty) Text('Nowhere yet', style: text(16, color: C.soft)),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final (n, name)
                        in p.to == null
                            ? [for (final n in p.nets) (n, networkName[n]!)]
                            : [
                                for (final id in p.to!) (id.split(':').first, whereTo([id])),
                              ])
                      Container(
                        height: 36,
                        padding: const EdgeInsets.fromLTRB(6, 0, 12, 0),
                        decoration: BoxDecoration(color: C.ice, borderRadius: BorderRadius.circular(99)),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          spacing: 8,
                          children: [
                            NetIcon(n, size: 24),
                            Flexible(
                              child: Text(
                                name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: text(15, weight: FontWeight.w500),
                              ),
                            ),
                          ],
                        ),
                      ),
                  ],
                ),
                Text(p.caption),
              ],
            ),
          ),
          if (p.stats != null) ..._numbers(p) else _later(done),
          if (said.isNotEmpty) ...[
            Head('Comments', action: 'See all', onTap: () => open(const Comments())),
            Box(
              padding: const EdgeInsets.symmetric(horizontal: 14),
              child: Column(
                children: [
                  for (final (i, c) in said.indexed)
                    Container(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      decoration: BoxDecoration(
                        border: i > 0 ? const Border(top: BorderSide(color: C.mist)) : null,
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        spacing: 12,
                        children: [
                          CircleAvatar(
                            radius: 18,
                            backgroundColor: C.mist,
                            child: Text(
                              c.who[0],
                              style: text(15, color: C.deep, weight: FontWeight.w600),
                            ),
                          ),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(c.who, style: text(15, weight: FontWeight.w600)),
                                Text(c.text),
                              ],
                            ),
                          ),
                          NetIcon(c.net, size: 20),
                        ],
                      ),
                    ),
                ],
              ),
            ),
          ],
        ],
      );
    },
  );

  Widget _later(bool done) => Padding(
    padding: const EdgeInsets.only(top: 32),
    child: Column(
      spacing: 8,
      children: [
        const Ic('results', size: 28, color: C.soft),
        Text(
          done ? 'Insights from your own accounts are not collected yet' : 'Insights show here after it is published',
          textAlign: TextAlign.center,
          style: text(16, color: C.soft),
        ),
      ],
    ),
  );

  List<Widget> _numbers(Post p) {
    final bars = dayByDay(p, m, net),
        most = bars.map((b) => b.value).fold(1.0, math.max),
        whole = math.max(1.0, stat(p, m));
    return [
      const SizedBox(height: 16),
      Row(
        spacing: 8,
        children: [
          for (final n in ['all', ...p.stats!.keys])
            Press(
              label: n == 'all' ? 'All networks' : networkName[n],
              selected: n == net,
              onTap: () => setState(() => net = n),
              child: Container(
                width: 54,
                height: 46,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: n == net ? C.mist : Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: n == net ? C.blue : Colors.white, width: 2),
                  boxShadow: lift,
                ),
                child: n == 'all' ? Text('All', style: text(14.5, weight: FontWeight.w600)) : NetIcon(n, size: 24),
              ),
            ),
        ],
      ),
      const SizedBox(height: 12),
      Measures(
        of: const [5, 0, 1],
        value: m,
        tiles: true,
        number: (i) => num0(stat(p, i, net)),
        onChange: (i) => setState(() => m = i),
      ),
      const SizedBox(height: 10),
      Measures(
        of: const [2, 3, 4],
        value: m,
        tiles: true,
        number: (i) => num0(stat(p, i, net)),
        onChange: (i) => setState(() => m = i),
      ),
      Head('${measures[m]}, day by day'),
      Box(
        padding: const EdgeInsets.fromLTRB(14, 16, 14, 12),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            for (final b in bars)
              Expanded(
                child: Column(
                  spacing: 4,
                  children: [
                    Roll(num0(b.value), style: text(12.5, weight: FontWeight.w600)),
                    TweenAnimationBuilder(
                      tween: Tween<double>(
                        begin: Motion.calm(context) ? b.value / most * 92 : 0,
                        end: b.value / most * 92,
                      ),
                      duration: const Duration(milliseconds: 700),
                      curve: Motion.glide,
                      builder: (_, h, _) => Container(
                        width: 24,
                        height: h,
                        decoration: const BoxDecoration(
                          gradient: LinearGradient(
                            begin: Alignment.topCenter,
                            end: Alignment.bottomCenter,
                            colors: [C.sky, C.blue],
                          ),
                          borderRadius: BorderRadius.vertical(top: Radius.circular(9), bottom: Radius.circular(3)),
                        ),
                      ),
                    ),
                    Text(shortDay(b.day), style: text(12, color: C.soft)),
                  ],
                ),
              ),
          ],
        ),
      ),
      if (net == 'all' && p.stats!.length > 1) ...[
        Head('${measures[m]} by network'),
        Box(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          child: Column(
            children: [
              for (final n in p.stats!.keys)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  child: Row(
                    spacing: 12,
                    children: [
                      NetIcon(n, size: 28),
                      Expanded(child: Track(stat(p, m, n) / whole, height: 8)),
                      Roll(num0(stat(p, m, n)), style: text(16, weight: FontWeight.w600)),
                    ],
                  ),
                ),
            ],
          ),
        ),
      ],
    ];
  }
}
