import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../data/days.dart';
import '../data/insights.dart';
import '../data/models.dart';
import '../data/store.dart';
import '../design/view.dart';
import '../nav.dart';
import '../parts/chart.dart';
import '../parts/icons.dart';
import '../parts/motion.dart';
import '../parts/page.dart';
import '../parts/panel.dart';
import '../parts/pieces.dart';
import '../theme.dart';
import 'comments.dart';
import 'post.dart';

class InsightsPage extends StatefulWidget {
  const InsightsPage({super.key});
  @override
  State<InsightsPage> createState() => _InsightsPageState();
}

class _InsightsPageState extends State<InsightsPage> {
  int m = 5;
  String net = 'all';
  bool all = false;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final now = total(m, net),
          change = now.change ?? 0,
          list = ranked(m, net),
          rows = all ? list : list.take(5).toList();
      final most = list.map((p) => stat(p, m, net)).fold(1.0, math.max), fresh = store.fresh.length;
      return PhonePage(
        root: true,
        title: 'Insights',
        actions: [Text('Last 30 days', style: text(15, color: C.pale))],
        hero: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(measures[m], style: text(16, color: C.pale)),
            Row(
              spacing: 12,
              children: [
                Roll(num0(now.value), style: display(54, height: 1.05)),
                if (change != 0)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 4),
                    decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(99)),
                    child: Row(
                      spacing: 4,
                      children: [
                        Ic(change > 0 ? 'up' : 'down', size: 13, color: C.deep),
                        Text(
                          '${change.abs()}%',
                          style: text(15, color: C.deep, weight: FontWeight.w700),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 14),
            Chart(
              values: line(m, net),
              name: measures[m],
              posts: inWindow.where((p) => p.stats != null && (net == 'all' || p.stats!.containsKey(net))).toList(),
              height: 132,
              light: true,
            ),
          ],
        ),
        children: [
          Measures(
            of: mainMeasures,
            value: m,
            tiles: true,
            onChange: (to) => setState(() => m = to),
            number: (i) => num0(total(i, net).value),
          ),
          const SizedBox(height: 16),
          Row(
            spacing: 10,
            children: [
              for (final n in ['all', 'fb', 'ig', 'li'])
                Expanded(
                  child: Press(
                    label: n == 'all' ? 'All networks' : networkName[n],
                    selected: n == net,
                    onTap: () => setState(() => net = n),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      height: 46,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: n == net ? const Color(0xFFC9D8FF) : Colors.white,
                        borderRadius: BorderRadius.circular(15),
                        border: Border.all(color: n == net ? C.blue : Colors.white, width: 2),
                        boxShadow: n == net ? null : lift,
                      ),
                      child: n == 'all'
                          ? Text(
                              'All',
                              style: text(16, weight: FontWeight.w700, color: n == net ? C.deep : C.ink),
                            )
                          : NetIcon(n, size: 24),
                    ),
                  ),
                ),
            ],
          ),
          Row(
            children: [
              const Expanded(child: Head('Top posts')),
              Padding(
                padding: const EdgeInsets.only(top: 20),
                child: Press(
                  label: sampleNote,
                  onTap: () => say(sampleNote),
                  child: SizedBox(
                    height: 44,
                    child: Center(
                      child: Tag('Sample', icon: 'info', back: Tint.yellow.back, ink: Tint.yellow.ink),
                    ),
                  ),
                ),
              ),
            ],
          ),
          if (rows.isEmpty)
            const None('Posts show here after you publish.')
          else
            Box(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
              child: Column(
                children: [
                  for (final (i, p) in rows.indexed) _row(p, i, most),
                  if (list.length > 5)
                    Container(
                      decoration: const BoxDecoration(
                        border: Border(top: BorderSide(color: C.mist)),
                      ),
                      child: Btn(
                        all ? 'Show less' : 'Show all ${list.length}',
                        look: Look.quiet,
                        wide: true,
                        onTap: () => setState(() => all = !all),
                      ),
                    ),
                ],
              ),
            ),
          const SizedBox(height: 14),
          Box(
            onTap: () => open(const Comments()),
            padding: const EdgeInsets.fromLTRB(12, 12, 16, 12),
            child: Row(
              spacing: 13,
              children: [
                const Tile('comments', Tint.mist),
                Expanded(
                  child: Text('Comments', style: text(16, weight: FontWeight.w600)),
                ),
                if (fresh > 0) Text('$fresh to answer', style: text(15, color: C.soft)),
                const Ic('next', color: C.soft),
              ],
            ),
          ),
        ],
      );
    },
  );

  Widget _row(Post p, int i, double most) => Press(
    onTap: () => openPost(p, 'top'),
    child: Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      decoration: BoxDecoration(
        border: i > 0 ? const Border(top: BorderSide(color: C.mist)) : null,
      ),
      child: Row(
        spacing: 13,
        children: [
          Art(place: 'top${p.id}', child: DesignView(p.design, square: true, width: 54, radius: 14)),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  p.title,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: text(16, weight: FontWeight.w600, height: 1.3),
                ),
                Text(shortDay(p.day), style: text(14, color: C.soft, height: 1.3)),
                if (p.stats != null)
                  Padding(padding: const EdgeInsets.only(top: 6), child: Track(stat(p, m, net) / most)),
              ],
            ),
          ),
          if (p.stats != null)
            Roll(num0(stat(p, m, net)), style: display(19, color: C.ink))
          else
            Text('No numbers yet', style: text(14, color: C.soft)),
        ],
      ),
    ),
  );
}
