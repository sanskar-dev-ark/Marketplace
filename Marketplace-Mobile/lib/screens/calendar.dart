import 'package:flutter/material.dart';

import '../data/actions.dart';
import '../data/days.dart';
import '../data/insights.dart';
import '../data/models.dart';
import '../data/store.dart';
import '../design/view.dart';
import '../nav.dart';
import '../parts/icons.dart';
import '../parts/motion.dart';
import '../parts/page.dart';
import '../parts/pieces.dart';
import '../theme.dart';
import 'post.dart';

class CalendarPage extends StatefulWidget {
  const CalendarPage({super.key});
  @override
  State<CalendarPage> createState() => _CalendarPageState();
}

class _CalendarPageState extends State<CalendarPage> {
  static const _middle = 1200; // pages go both ways from this month
  final _pages = PageController(initialPage: _middle);
  final _start = '${today.substring(0, 8)}01';
  int at = _middle;
  String _month(int page) => addMonths(_start, page - _middle);

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  void _turn(int to) => Motion.calm(context) || (to - at).abs() > 1
      ? _pages.jumpToPage(to)
      : _pages.animateToPage(to, duration: const Duration(milliseconds: 360), curve: Motion.page);

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final month = _month(at),
          n = store.mine.where((p) => p.day.startsWith(month.substring(0, 7))).length,
          rows = monthGrid(month).length ~/ 7,
          next = store.nextUp,
          drafts = store.drafts;
      return PhonePage(
        root: true,
        title: 'Calendar',
        actions: [
          if (at != _middle) Btn('Today', look: Look.glass, tall: 44, onTap: () => _turn(_middle)),
          Btn.icon('New post', icon: 'plus', look: Look.white, onTap: () => goTab(create)),
        ],
        hero: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 74),
          child: Row(
            children: [
              Btn.icon('Previous month', icon: 'back', look: Look.glass, onTap: () => _turn(at - 1)),
              Expanded(
                child: AnimatedSwitcher(
                  duration: const Duration(milliseconds: 240),
                  child: Column(
                    key: ValueKey(month),
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(monthOf(month), style: display(32, height: 1.1)),
                      const SizedBox(height: 3),
                      Text(
                        '${month.substring(0, 4)}, ${n == 0 ? 'no' : n} post${n == 1 ? '' : 's'}',
                        style: text(15, color: C.pale),
                      ),
                    ],
                  ),
                ),
              ),
              Btn.icon('Next month', icon: 'next', look: Look.glass, onTap: () => _turn(at + 1)),
            ],
          ),
        ),
        children: [
          Box(
            padding: const EdgeInsets.fromLTRB(0, 16, 0, 12),
            child: Column(
              children: [
                ExcludeSemantics(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(12, 0, 12, 8),
                    child: Row(
                      children: [
                        for (final d in dayNames)
                          Expanded(
                            child: Center(
                              child: Text(
                                d.substring(0, 3),
                                style: text(12, color: C.soft, weight: FontWeight.w600),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
                AnimatedContainer(
                  duration: Duration(milliseconds: Motion.calm(context) ? 0 : 300),
                  curve: Motion.page,
                  height: rows * 66 - 4,
                  child: PageView.builder(
                    controller: _pages,
                    onPageChanged: (to) => setState(() => at = to),
                    itemBuilder: (_, page) => _Month(_month(page)),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Box(
            onTap: () => open(const Drafts()),
            padding: const EdgeInsets.fromLTRB(12, 12, 16, 12),
            child: Row(
              spacing: 13,
              children: [
                const Tile('pen', Tint.yellow),
                Expanded(
                  child: Text('Drafts', style: text(16, weight: FontWeight.w600)),
                ),
                Text(drafts.isEmpty ? 'None' : '${drafts.length}', style: text(16, color: C.soft)),
                const Ic('next', color: C.soft),
              ],
            ),
          ),
          const Head('Next up'),
          if (next.isEmpty) const None('Nothing is scheduled yet.'),
          for (final p in next.take(3))
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: PostRow(p, place: 'next'),
            ),
        ],
      );
    },
  );
}

class _Month extends StatelessWidget {
  const _Month(this.month);
  final String month;
  @override
  Widget build(BuildContext context) {
    final days = monthGrid(month), byDay = <String, List<Post>>{}, now = today;
    for (final p in store.mine) {
      (byDay[p.day] ??= []).add(p);
    }
    return SingleChildScrollView(
      physics: const NeverScrollableScrollPhysics(),
      padding: const EdgeInsets.symmetric(horizontal: 12),
      child: Column(
        spacing: 4,
        children: [
          for (var w = 0; w < days.length; w += 7)
            Row(
              children: [
                for (final d in days.sublist(w, w + 7))
                  Expanded(
                    child: SizedBox(
                      height: 62,
                      child: d.startsWith(month.substring(0, 7)) ? _day(d, byDay[d] ?? const [], now) : null,
                    ),
                  ),
              ],
            ),
        ],
      ),
    );
  }

  Widget _day(String d, List<Post> on, String now) {
    final past = d.compareTo(now) < 0, is_ = d == now;
    return Press(
      scale: .92,
      label: '${longDay(d)}, ${on.isEmpty ? 'no' : on.length} post${on.length == 1 ? '' : 's'}',
      onTap: () => open(DayPage(d)),
      child: Column(
        children: [
          const SizedBox(height: 1),
          Container(
            width: 26,
            height: 26,
            alignment: Alignment.center,
            decoration: BoxDecoration(color: is_ ? C.blue : null, borderRadius: BorderRadius.circular(99)),
            child: Text(
              '${dayNumber(d)}',
              textScaler: TextScaler.noScaling,
              style: text(
                14,
                height: 1.2,
                weight: is_ ? FontWeight.w700 : (past ? FontWeight.w500 : FontWeight.w600),
                color: is_ ? Colors.white : (past ? C.soft : C.ink),
              ),
            ),
          ),
          if (on.isNotEmpty)
            Stack(
              clipBehavior: Clip.none,
              children: [
                Opacity(
                  opacity: past ? .62 : 1,
                  child: DesignView(on.first.design, square: true, width: 33, radius: 10),
                ),
                if (on.length > 1)
                  Positioned(
                    right: -7,
                    bottom: -4,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 5),
                      decoration: BoxDecoration(
                        color: C.night,
                        borderRadius: BorderRadius.circular(99),
                        border: Border.all(color: Colors.white, width: 2),
                      ),
                      child: Text(
                        '${on.length}',
                        textScaler: TextScaler.noScaling,
                        style: text(11, color: Colors.white, weight: FontWeight.w700, height: 1.3),
                      ),
                    ),
                  ),
              ],
            ),
        ],
      ),
    );
  }
}

/// One day: its week in the sky, its posts under it. A swipe goes to the next week or the next day.
class DayPage extends StatefulWidget {
  const DayPage(this.day, {super.key});
  final String day;
  @override
  State<DayPage> createState() => _DayPageState();
}

class _DayPageState extends State<DayPage> {
  late String day = widget.day;
  bool later = true;

  void _go(String to) => setState(() {
    later = to.compareTo(day) > 0;
    day = to;
  });

  Widget _swiped(int n, Widget child) => GestureDetector(
    behavior: HitTestBehavior.opaque,
    onHorizontalDragEnd: (e) {
      if (e.velocity.pixelsPerSecond.dx.abs() > 200) _go(addDays(day, e.velocity.pixelsPerSecond.dx < 0 ? n : -n));
    },
    child: child,
  );

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final first = monday(day), open_ = day.compareTo(today) >= 0, posts = store.on(day);
      return PhonePage(
        title: longDay(day),
        actions: [if (open_) Btn.icon('Add a post', icon: 'plus', look: Look.white, onTap: () => addTo(day))],
        hero: _swiped(
          7,
          Row(spacing: 5, children: [for (var i = 0; i < 7; i++) Expanded(child: _tab(addDays(first, i), i))]),
        ),
        children: [
          _swiped(
            1,
            AnimatedSwitcher(
              duration: Duration(milliseconds: Motion.calm(context) ? 0 : 240),
              layoutBuilder: (now, before) => Stack(alignment: Alignment.topCenter, children: [...before, ?now]),
              transitionBuilder: (child, t) => FadeTransition(
                opacity: t,
                child: SlideTransition(
                  position: Tween(
                    begin: Offset((child.key == ValueKey(day)) == later ? .12 : -.12, 0),
                    end: Offset.zero,
                  ).animate(t),
                  child: child,
                ),
              ),
              child: ConstrainedBox(
                key: ValueKey(day),
                constraints: BoxConstraints(
                  minHeight: MediaQuery.sizeOf(context).height * .46,
                  minWidth: double.infinity,
                ),
                child: Column(
                  children: posts.isEmpty
                      ? [_free(open_)]
                      : [for (final (i, p) in posts.indexed) _line(p, i < posts.length - 1)],
                ),
              ),
            ),
          ),
        ],
      );
    },
  );

  Widget _tab(String d, int i) {
    final on = d == day, n = store.on(d).length;
    return Press(
      label: longDay(d),
      selected: on,
      onTap: () => _go(d),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 280),
        curve: Curves.easeOut,
        height: 72,
        transform: Matrix4.translationValues(0, on ? -3 : 0, 0),
        padding: const EdgeInsets.only(top: 9),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: on ? 1 : .13),
          borderRadius: BorderRadius.circular(18),
        ),
        child: Column(
          children: [
            Text(
              dayNames[i].substring(0, 3),
              textScaler: TextScaler.noScaling,
              style: text(12, color: on ? C.blue : C.pale, weight: FontWeight.w600, height: 1.35),
            ),
            Text(
              '${dayNumber(d)}',
              textScaler: TextScaler.noScaling,
              style: display(20, color: on ? C.deep : Colors.white, height: 1.25),
            ),
            const SizedBox(height: 3),
            if (n > 0) CircleAvatar(radius: 3, backgroundColor: on ? C.blue : C.sun),
          ],
        ),
      ),
    );
  }

  Widget _line(Post p, bool more) => IntrinsicHeight(
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SizedBox(
          width: 54,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 10),
              if (p.time.isNotEmpty) Text(clockTime(p.time).split(' ').first, style: display(17, color: C.ink)),
              Text(
                p.time.isEmpty ? 'No time' : clockTime(p.time).split(' ').last,
                style: text(13, color: C.soft, weight: FontWeight.w500),
              ),
              if (more)
                Expanded(
                  child: Container(
                    width: 2,
                    margin: const EdgeInsets.fromLTRB(4, 6, 0, 0),
                    color: const Color(0xFFC9D6FB),
                  ),
                ),
            ],
          ),
        ),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: Box(
              padding: const EdgeInsets.all(10),
              onTap: () => openPost(p, 'day'),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: 14,
                children: [
                  Art(
                    place: 'day${p.id}',
                    child: SizedBox(width: 96, height: 96, child: DesignView(p.design, square: true, radius: 16)),
                  ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(p.title, style: text(16, weight: FontWeight.w700, height: 1.3)),
                        if (p.stats != null)
                          Text(
                            '${num0(stat(p, 0))} views, ${num0(stat(p, 5))} interactions',
                            style: text(14, color: C.soft),
                          ),
                        const SizedBox(height: 8),
                        Tag.status(statusOf(p)),
                        const SizedBox(height: 8),
                        Nets(p.nets, size: 20),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    ),
  );

  Widget _free(bool open_) => Padding(
    padding: const EdgeInsets.only(top: 34),
    child: Column(
      children: [
        const Tile('calendar', Tint.mist, size: 88),
        const SizedBox(height: 16),
        Text('No posts on this day', style: display(20, color: C.ink)),
        const SizedBox(height: 18),
        if (open_) Btn('Add a post', icon: 'plus', look: Look.main, onTap: () => addTo(day)),
      ],
    ),
  );
}

/* ---------- drafts ---------- */
String _note(Post p) {
  final edited = p.edited == 0 ? '' : ago(p.edited);
  final all = [
    if (p.day.isNotEmpty) 'Planned for ${shortDay(p.day)}${p.time.isEmpty ? '' : ', ${clockTime(p.time)}'}',
    if (edited.isNotEmpty)
      RegExp('min|hour').hasMatch(edited) ? 'edited $edited ago' : 'edited ${edited.toLowerCase()}',
  ].join(', ');
  return all.isEmpty ? 'No day yet' : all[0].toUpperCase() + all.substring(1);
}

class Drafts extends StatelessWidget {
  const Drafts({super.key});
  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final drafts = store.drafts;
      return PhonePage(
        title: 'Drafts',
        actions: [Btn.icon('New post', icon: 'plus', look: Look.white, onTap: () => goTab(create))],
        children: [
          if (drafts.isEmpty)
            const None('Nothing here yet. A post you save without sending waits for you here.', icon: 'pen'),
          for (final p in drafts)
            Padding(
              key: ValueKey(p.id),
              padding: const EdgeInsets.only(bottom: 12),
              child: SwipeRow(
                right: (
                  icon: 'pen',
                  label: 'Continue',
                  color: C.good,
                  go: () {
                    editPost(p);
                    return false;
                  },
                ),
                left: (
                  icon: 'trash',
                  label: 'Delete',
                  color: const Color(0xFFC81E3C),
                  go: () {
                    removePost(p);
                    return true;
                  },
                ),
                child: Box(
                  padding: const EdgeInsets.all(11),
                  onTap: () => openPost(p, 'draft'),
                  child: Row(
                    spacing: 14,
                    children: [
                      Art(place: 'draft${p.id}', child: DesignView(p.design, square: true, width: 88, radius: 14)),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              p.title,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: text(16, weight: FontWeight.w600),
                            ),
                            Text(
                              _note(p),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: text(14, color: C.soft),
                            ),
                            const SizedBox(height: 8),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Btn('Continue', tall: 44, onTap: () => editPost(p)),
                                Btn.icon('Delete ${p.title}', icon: 'trash', onTap: () => removePost(p)),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          if (drafts.isNotEmpty)
            Text(
              'Swipe right to continue, left to delete.',
              textAlign: TextAlign.center,
              style: text(14, color: C.soft),
            ),
        ],
      );
    },
  );
}

/// The drafts as a row to swipe through, for Home and Create.
class DraftStrip extends StatelessWidget {
  const DraftStrip({super.key, required this.drafts});
  final List<Post> drafts;
  @override
  Widget build(BuildContext context) => Column(
    children: [
      Head(
        'Continue a draft',
        action: drafts.length > 1 ? 'All ${drafts.length} drafts' : 'All drafts',
        onTap: () => open(const Drafts()),
      ),
      SizedBox(
        height: 84 * MediaQuery.textScalerOf(context).scale(10) / 10,
        child: ListView.separated(
          scrollDirection: Axis.horizontal,
          clipBehavior: Clip.none,
          padding: const EdgeInsets.fromLTRB(0, 4, 0, 6),
          itemCount: drafts.length,
          separatorBuilder: (_, _) => const SizedBox(width: 12),
          itemBuilder: (_, i) => SizedBox(
            width: 254,
            child: Box(
              padding: const EdgeInsets.all(9),
              onTap: () => editPost(drafts[i]),
              child: Row(
                spacing: 12,
                children: [
                  DesignView(drafts[i].design, square: true, width: 56, radius: 13),
                  Expanded(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          drafts[i].title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: text(15.5, weight: FontWeight.w600),
                        ),
                        Text(
                          _note(drafts[i]),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: text(13.5, color: C.soft),
                        ),
                      ],
                    ),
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
