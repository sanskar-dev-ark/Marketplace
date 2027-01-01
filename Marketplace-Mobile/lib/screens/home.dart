import 'package:flutter/material.dart';

import '../data/actions.dart';
import '../data/create.dart' show suggestions;
import '../data/days.dart';
import '../data/insights.dart';
import '../data/models.dart';
import '../data/store.dart';
import '../data/sync.dart';
import '../design/view.dart';
import '../nav.dart';
import '../parts/chart.dart';
import '../parts/deck.dart';
import '../parts/icons.dart';
import '../parts/motion.dart';
import '../parts/page.dart';
import '../parts/pieces.dart';
import '../theme.dart';
import 'calendar.dart';
import 'post.dart';
import 'profile.dart';

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  int m = 5;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final next = store.nextUp, h = DateTime.now().hour, drafts = store.drafts;
      final hello = h < 5
          ? 'Hello'
          : h < 12
          ? 'Good morning'
          : h < 17
          ? 'Good afternoon'
          : 'Good evening';
      final ideas = suggestions, top = best;
      return PhonePage(
        root: true,
        head: Press(
          label: 'Switch brand, now ${store.brand.name}',
          onTap: () => open(const Brands()),
          child: Row(
            spacing: 11,
            children: [
              BrandMark(store.brand, size: 40, ring: true),
              Flexible(
                child: Text(store.brand.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: display(20)),
              ),
              const Ic('updown', size: 18),
            ],
          ),
        ),
        actions: [
          Press(
            label: 'Your account',
            onTap: () => goTab(profile),
            child: CircleAvatar(
              radius: 22,
              backgroundColor: Colors.white,
              child: Text(
                initials(store.name),
                style: text(15, color: C.deep, weight: FontWeight.w700),
              ),
            ),
          ),
        ],
        hero: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 4),
            Text('$hello, ${store.name.split(' ').first}', style: text(16, color: C.pale)),
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Text(
                next.isEmpty
                    ? 'What will you share next?'
                    : '${next.length} post${next.length == 1 ? ' is' : 's are'} ready to go',
                style: display(28, height: 1.15),
              ),
            ),
            if (next.isEmpty)
              Padding(
                padding: const EdgeInsets.only(bottom: 14),
                child: Btn('Create a post', icon: 'plus', look: Look.white, onTap: () => goTab(create)),
              )
            else
              Deck(posts: next.take(5).toList()),
          ],
        ),
        children: [
          if (sync.message.isNotEmpty) const _Offline(),
          Row(
            spacing: 8,
            children: [
              for (final (k, (icon, label, tint, n, go)) in [
                ('wand', 'Create', Tint.blue, 0, () => goTab(create)),
                ('pen', 'Drafts', Tint.yellow, drafts.length, () => open(const Drafts())),
                ('results', 'Insights', Tint.pink, 0, () => goTab(insights)),
                ('accounts', 'Accounts', Tint.mint, 0, () => open(const Accounts())),
              ].indexed)
                Expanded(
                  child: Rise(
                    pop: true,
                    k: k,
                    child: Press(
                      scale: .9,
                      label: n > 0 ? '$label, $n' : label,
                      onTap: go,
                      child: Column(
                        spacing: 7,
                        children: [
                          Badge(
                            isLabelVisible: n > 0,
                            label: Text('$n'),
                            backgroundColor: C.night,
                            largeSize: 22,
                            padding: const EdgeInsets.symmetric(horizontal: 7),
                            textStyle: text(12, weight: FontWeight.w600),
                            child: Tile(icon, tint, size: 60),
                          ),
                          Text(label, style: text(13, weight: FontWeight.w600)),
                        ],
                      ),
                    ),
                  ),
                ),
            ],
          ),
          if (ideas.isNotEmpty) const Head('Suggested posts'),
          if (ideas.isNotEmpty)
            Bleed(
              _Side(
                height: 128,
                children: [
                  for (final x in ideas)
                    Box(
                      padding: const EdgeInsets.all(12),
                      label: 'Use ${x.design.h}, ${shortDay(x.day)}',
                      onTap: () => newPost(x.design, day: x.day),
                      child: Row(
                        spacing: 14,
                        children: [
                          DesignView(x.design, square: true, width: 96, radius: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  x.design.h,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                  style: text(15.5, weight: FontWeight.w600, height: 1.3),
                                ),
                                Text(
                                  '${dayNames[weekday(x.day)].substring(0, 3)} ${shortDay(x.day)}',
                                  style: text(14, color: C.soft),
                                ),
                                const Spacer(),
                                Text(
                                  'Use',
                                  style: text(15, color: C.link, weight: FontWeight.w600),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
          Head('Insights', note: 'last 30 days', action: 'See all', onTap: () => goTab(insights)),
          Box(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 4),
            child: Column(
              spacing: 18,
              children: [
                Measures(
                  of: const [5, 0, 1],
                  value: m,
                  onChange: (to) => setState(() => m = to),
                  number: (i) => num0(total(i).value),
                ),
                Chart(values: line(m), name: measures[m], posts: inWindow),
              ],
            ),
          ),
          if (top.isNotEmpty) Head('Best posts', action: 'See all', onTap: () => goTab(insights)),
          if (top.isNotEmpty)
            Bleed(_Side(height: 132, children: [for (final (k, p) in top.take(5).indexed) _best(p, k, top.first)])),
          Head('This week', action: 'Calendar', onTap: () => goTab(calendar)),
          _Week(),
          if (drafts.isNotEmpty) DraftStrip(drafts: drafts),
        ],
      );
    },
  );

  Widget _best(Post p, int k, Post first) => Box(
    padding: const EdgeInsets.all(12),
    onTap: () => openPost(p, 'best'),
    child: Row(
      spacing: 14,
      children: [
        Stack(
          clipBehavior: Clip.none,
          children: [
            Art(place: 'best${p.id}', child: DesignView(p.design, square: true, width: 96, radius: 16)),
            Positioned(
              left: -5,
              top: -5,
              child: Container(
                width: 28,
                height: 28,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: k == 0 ? C.sun : C.blue,
                  shape: BoxShape.circle,
                  border: Border.all(color: Colors.white, width: 2.5),
                ),
                child: Text(
                  '${k + 1}',
                  style: display(14, color: k == 0 ? const Color(0xFF4A3500) : Colors.white, height: 1),
                ),
              ),
            ),
          ],
        ),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                p.title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: text(15, weight: FontWeight.w600),
              ),
              const SizedBox(height: 2),
              Roll(num0(stat(p, 5)), style: display(26, color: C.ink, height: 1.15)),
              Text('interactions', style: text(14, color: C.soft, height: 1.3)),
              const Spacer(),
              Track(stat(p, 5) / stat(first, 5)),
            ],
          ),
        ),
      ],
    ),
  );
}

/// Cards side by side, which stop one by one when they are swiped.
class _Side extends StatelessWidget {
  const _Side({required this.children, required this.height});
  final List<Widget> children;
  final double height;
  @override
  Widget build(BuildContext context) => SizedBox(
    height: height * MediaQuery.textScalerOf(context).scale(10) / 10,
    child: ListView.separated(
      scrollDirection: Axis.horizontal,
      clipBehavior: Clip.none,
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 8),
      itemCount: children.length,
      separatorBuilder: (_, _) => const SizedBox(width: 12),
      itemBuilder: (_, i) => SizedBox(width: 272, child: children[i]),
    ),
  );
}

class _Offline extends StatelessWidget {
  const _Offline();
  @override
  Widget build(BuildContext context) => Container(
    margin: const EdgeInsets.only(bottom: 18),
    padding: const EdgeInsets.fromLTRB(14, 6, 6, 6),
    decoration: BoxDecoration(color: Tint.yellow.back, borderRadius: BorderRadius.circular(16)),
    child: Row(
      spacing: 10,
      children: [
        Ic('warn', color: Tint.yellow.ink),
        Expanded(
          child: Text(
            sync.message,
            style: text(14, color: Tint.yellow.ink, weight: FontWeight.w500, height: 1.3),
          ),
        ),
        Btn('Try again', look: Look.quiet, onTap: sync.look),
      ],
    ),
  );
}

/// A ring like a story's: blue where something is still to go out, grey where it is done, thin where the day is free.
class _Week extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final now = today, first = monday(now);
    return Row(
      children: [
        for (var k = 0; k < 7; k++)
          Expanded(
            child: Builder(
              builder: (context) {
                final day = addDays(first, k), on = store.on(day), past = day.compareTo(now) < 0, is_ = day == now;
                return Rise(
                  pop: true,
                  k: k,
                  child: Press(
                    label: '${longDay(day)}, ${on.isEmpty ? 'no' : on.length} post${on.length == 1 ? '' : 's'}',
                    onTap: () => open(DayPage(day)),
                    child: Column(
                      spacing: 6,
                      children: [
                        Container(
                          width: 44,
                          height: 44,
                          padding: EdgeInsets.all(on.isEmpty ? 0 : 3),
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: on.isEmpty && past ? const Color(0xFFE7EDFC) : null,
                            border: Border.all(
                              width: on.isEmpty ? 1.5 : 2.5,
                              color: past ? const Color(0xFFC5CFEA) : (on.isEmpty ? const Color(0xFF9DB0E6) : C.blue),
                            ),
                            boxShadow: is_ ? const [BoxShadow(color: Color(0xFFD3DFFF), spreadRadius: 4)] : null,
                          ),
                          child: on.isNotEmpty
                              ? DesignView(on.first.design, square: true, radius: 99)
                              : (past ? null : const Ic('plus', size: 16, bold: true, color: C.blue)),
                        ),
                        Text(
                          dayNames[k].substring(0, 3),
                          style: text(
                            13,
                            color: is_ ? C.deep : C.soft,
                            weight: is_ ? FontWeight.w700 : FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
      ],
    );
  }
}
