import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../data/actions.dart';
import '../data/days.dart';
import '../data/models.dart';
import '../data/store.dart';
import '../data/sync.dart';
import '../design/view.dart';
import '../nav.dart';
import '../parts/icons.dart';
import '../parts/motion.dart';
import '../parts/page.dart';
import '../parts/panel.dart';
import '../parts/pieces.dart';
import '../theme.dart';
import 'composer.dart';
import 'profile.dart';

/// The last step: the post with the moment it goes out, then where and when.
class Publish extends StatefulWidget {
  const Publish({super.key});
  @override
  State<Publish> createState() => _PublishState();
}

const _times = [('07:30', 'Morning'), ('12:30', 'Midday'), ('18:00', 'Evening'), ('20:30', 'Night')];

class _PublishState extends State<Publish> {
  final draft = store.draft!;
  late String from = addDays(today, math.max(0, daysBetween(today, draft.day)) ~/ 14 * 14);
  String busy = '';
  Post? done;
  String said = '';

  bool _past(String day, String time) => !dateOf(day, time).isAfter(DateTime.now());
  void _put(VoidCallback work) => setState(() {
    work();
    draft.dirty = true;
    done = null;
  });

  /// Today with a time that has passed moves on to the next one of the day.
  void _pick(String day) => _put(() {
    if (_past(day, draft.time)) draft.time = _times.where((t) => !_past(day, t.$1)).firstOrNull?.$1 ?? draft.time;
    draft
      ..day = day
      ..planned = true;
  });

  Future<void> _send(String how) async {
    final wrong = problem(draft);
    if (how != 'draft' && wrong.isNotEmpty) {
      return wrong == 'Choose where to post' && store.mineAccounts.isEmpty
          ? say(wrong, bad: true, action: 'Accounts', go: () => open(const Accounts()))
          : say(wrong, bad: true);
    }
    if (how != 'draft') {
      final real = draft.to!.where((id) => store.account(id)?.live ?? false).toList();
      final yes = await sure(
        title: how == 'now' ? 'Publish now?' : 'Schedule this post?',
        icon: how == 'now' ? 'send' : 'clock',
        yes: how == 'now' ? 'Publish now' : 'Schedule',
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 14,
          children: [
            Mini(draft),
            Text(
              real.isEmpty
                  ? 'Only sample accounts are chosen, so nothing is really sent.'
                  : '${how == 'now' ? 'It goes out right away' : 'It goes out ${whenOf(draft.day, draft.time).replaceFirst('T', 't')}'} to ${whereTo(real)}${real.length < draft.to!.length ? '. The other accounts are samples' : ''}.',
              style: text(16, color: C.soft),
            ),
          ],
        ),
      );
      if (!yes || !mounted) return;
    }
    setState(() => busy = how);
    try {
      final post = await finish(how);
      if (!mounted) return;
      if (how == 'draft') {
        say('Draft saved');
      } else {
        setState(() {
          done = post;
          said = how != 'now'
              ? 'Scheduled for ${whenOfPost(post).split(',').first}'
              : (post.sample ? 'Posted as a sample: nothing was sent' : 'Publishing now');
        });
      }
    } catch (error) {
      oops(error);
    }
    if (mounted) setState(() => busy = '');
  }

  Future<void> _unsend() async {
    try {
      await sync.savePost(done!, 'draft');
      store.change(
        () => done!
          ..status = Status.draft
          ..sample = false,
      );
      setState(() => done = null);
      say('Back to a draft');
    } catch (error) {
      oops(error);
    }
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final to = draft.to ?? [], nets = store.netsOf(to), wrong = problem(draft);
      final [day, time] = draft.now ? ['Now', 'Right after you confirm'] : whenOf(draft.day, draft.time).split(', ');
      return PhonePage(
        title: 'Publish',
        hero: Row(
          spacing: 20,
          children: [
            Transform.rotate(
              angle: -.052,
              child: Container(
                width: 132,
                padding: const EdgeInsets.all(5),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(22),
                  boxShadow: const [
                    BoxShadow(color: Color(0x99051250), offset: Offset(0, 14), blurRadius: 26, spreadRadius: -10),
                  ],
                ),
                child: DesignView(draft.design, square: true, radius: 17),
              ),
            ),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    done != null ? (draft.now ? 'On its way' : 'Scheduled') : 'Goes out',
                    style: text(16, color: C.pale),
                  ),
                  AnimatedSwitcher(
                    duration: const Duration(milliseconds: 260),
                    layoutBuilder: (now, _) => now ?? const SizedBox(),
                    child: Column(
                      key: ValueKey('$day$time'),
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        FittedBox(
                          fit: BoxFit.scaleDown,
                          child: Text(day, style: display(31, height: 1.15)),
                        ),
                        Text(time, style: text(17, weight: FontWeight.w500)),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 9,
                    runSpacing: 6,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      if (nets.isNotEmpty) Nets(nets, size: 24),
                      Text('${to.isEmpty ? 'No' : to.length} account${to.length == 1 ? '' : 's'}', style: text(14)),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
        foot: done != null
            ? Row(
                spacing: 10,
                children: [
                  const _Yes(),
                  Expanded(
                    child: Semantics(
                      liveRegion: true,
                      child: Text(said, style: text(15.5, weight: FontWeight.w500, height: 1.3)),
                    ),
                  ),
                  if (!draft.now) Btn('Undo', look: Look.quiet, onTap: _unsend),
                  Btn('Calendar', look: Look.main, onTap: () => goTab(calendar)),
                ],
              )
            : Column(
                mainAxisSize: MainAxisSize.min,
                spacing: 10,
                children: [
                  if (wrong.isNotEmpty) Text(wrong, style: text(14, color: C.bad)),
                  Row(
                    spacing: 10,
                    children: [
                      Btn('Save draft', busy: busy == 'draft', onTap: () => _send('draft')),
                      Expanded(
                        child: Btn(
                          draft.now ? 'Publish now' : 'Schedule',
                          icon: draft.now ? 'send' : 'clock',
                          wide: true,
                          look: Look.main,
                          busy: busy == 'now' || busy == 'schedule',
                          onTap: () => _send(draft.now ? 'now' : 'schedule'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
        children: [
          Head('Where', top: 0, action: 'Accounts', onTap: () => open(const Accounts())),
          if (store.mineAccounts.isEmpty) const None('This brand uses no account yet.', icon: 'accounts'),
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: [for (final a in store.mineAccounts) _account(a, to.contains(a.id))],
          ),
          const Head('When'),
          Seg(
            value: draft.now,
            options: const [(true, 'Now'), (false, 'Schedule')],
            onChange: (to) => _put(() => draft.now = to),
          ),
          AnimatedSize(
            duration: const Duration(milliseconds: 280),
            curve: Motion.glide,
            alignment: Alignment.topCenter,
            child: draft.now
                ? const SizedBox(width: double.infinity)
                : Padding(padding: const EdgeInsets.only(top: 12), child: _when()),
          ),
        ],
      );
    },
  );

  Widget _account(Account a, bool on) => Press(
    label: '${a.name}, ${networkName[a.net]}, ${a.live ? 'connected' : 'sample'}',
    selected: on,
    onTap: () => _put(() => draft.to = on ? (draft.to!..remove(a.id)).toList() : [...?draft.to, a.id]),
    child: AnimatedContainer(
      duration: const Duration(milliseconds: 180),
      width: (MediaQuery.sizeOf(context).width - 60) / 3,
      padding: const EdgeInsets.fromLTRB(6, 12, 6, 10),
      decoration: BoxDecoration(
        color: on ? C.pale : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: on ? C.blue : Colors.white, width: 2),
        boxShadow: on ? null : lift,
      ),
      child: Column(
        children: [
          Stack(
            clipBehavior: Clip.none,
            children: [
              CircleAvatar(
                radius: 23,
                backgroundColor: on ? Colors.white : C.mist,
                child: Text(
                  initials(a.name.replaceFirst('@', '')),
                  style: text(16, color: C.deep, weight: FontWeight.w700),
                ),
              ),
              Positioned(right: -7, bottom: -4, child: NetIcon(a.net, size: 22)),
              if (on)
                const Positioned(
                  left: -7,
                  top: -4,
                  child: CircleAvatar(
                    radius: 11,
                    backgroundColor: C.blue,
                    child: Ic('check', size: 13, bold: true, color: Colors.white),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 9),
          Text(
            a.name,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: text(13.5, weight: FontWeight.w600, height: 1.3),
          ),
          Text(a.live ? 'Connected' : 'Sample', style: text(12.5, color: C.soft, height: 1.3)),
        ],
      ),
    ),
  );

  Widget _when() {
    final last = addDays(today, 364),
        same = store.on(draft.day).where((p) => p.id != draft.id && statusOf(p) != Status.draft).toList();
    final own = !_times.any((t) => t.$1 == draft.time);
    return Box(
      padding: const EdgeInsets.fromLTRB(12, 8, 12, 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Btn.icon(
                'Earlier days',
                icon: 'back',
                look: Look.quiet,
                onTap: from.compareTo(today) <= 0 ? null : () => setState(() => from = addDays(from, -14)),
              ),
              Expanded(
                child: Press(
                  onTap: () async {
                    final d = await showDatePicker(
                      context: context,
                      initialDate: dateOf(draft.day),
                      firstDate: dateOf(today),
                      lastDate: dateOf(last),
                    );
                    if (d == null) return;
                    from = addDays(today, daysBetween(today, isoDay(d)) ~/ 14 * 14);
                    _pick(isoDay(d));
                  },
                  child: SizedBox(
                    height: 44,
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      spacing: 7,
                      children: [
                        Text(
                          '${shortDay(from)} to ${shortDay(addDays(from, 13))}',
                          style: text(14.5, weight: FontWeight.w600),
                        ),
                        const Ic('calendar', size: 16),
                      ],
                    ),
                  ),
                ),
              ),
              Btn.icon(
                'Later days',
                icon: 'next',
                look: Look.quiet,
                onTap: addDays(from, 14).compareTo(last) > 0 ? null : () => setState(() => from = addDays(from, 14)),
              ),
            ],
          ),
          Row(
            children: [
              for (var i = 0; i < 7; i++)
                Expanded(
                  child: Center(
                    child: Text(
                      dayNames[weekday(addDays(from, i))].substring(0, 3),
                      textScaler: TextScaler.noScaling,
                      style: text(12, color: C.soft),
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 4),
          for (final w in [0, 7])
            Row(
              children: [
                for (var i = w; i < w + 7; i++) Expanded(child: Center(child: _dayBox(addDays(from, i), last))),
              ],
            ),
          Padding(
            padding: const EdgeInsets.fromLTRB(4, 6, 4, 12),
            child: Text(
              same.isEmpty
                  ? (draft.planned ? 'Nothing else that day' : 'Your next free day')
                  : 'Also that day: ${same.first.title}${same.length > 1 ? ' and ${same.length - 1} more' : ''}',
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: text(13, color: C.soft),
            ),
          ),
          Row(
            spacing: 6,
            children: [
              for (final (t, name) in _times)
                Expanded(
                  child: _time(
                    name,
                    clockTime(t),
                    t == draft.time,
                    _past(draft.day, t) ? null : () => _put(() => draft.time = t),
                  ),
                ),
              Expanded(
                child: _time(own ? 'Yours' : 'Other', own ? clockTime(draft.time) : 'Choose', own, () async {
                  final [h, m] = draft.time.split(':').map(int.parse).toList();
                  final t = await showTimePicker(
                    context: context,
                    initialTime: TimeOfDay(hour: h, minute: m),
                  );
                  if (t != null) _put(() => draft.time = isoTime(DateTime(2026, 1, 1, t.hour, t.minute)));
                }),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _dayBox(String d, String last) {
    final on = d == draft.day, busy = store.on(d).any((p) => p.id != draft.id && statusOf(p) != Status.draft);
    return Press(
      label: '${longDay(d)}${busy ? ', has a post' : ''}',
      selected: on,
      onTap: d.compareTo(last) > 0 ? null : () => _pick(d),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 160),
        width: 44,
        height: 44,
        decoration: BoxDecoration(color: on ? C.blue : null, borderRadius: BorderRadius.circular(14)),
        child: Stack(
          alignment: Alignment.center,
          children: [
            Text(
              '${dayNumber(d)}',
              textScaler: TextScaler.noScaling,
              style: text(15, weight: FontWeight.w600, color: on ? Colors.white : (d == today ? C.blue : C.ink)),
            ),
            if (busy)
              Positioned(
                bottom: 5,
                child: CircleAvatar(radius: 2.5, backgroundColor: on ? Colors.white : const Color(0xFFE1306C)),
              ),
          ],
        ),
      ),
    );
  }

  Widget _time(String name, String time, bool on, VoidCallback? go) => Press(
    label: '$name, $time',
    selected: on,
    onTap: go,
    child: Opacity(
      opacity: go == null ? .4 : 1,
      child: Container(
        height: 52,
        padding: const EdgeInsets.symmetric(horizontal: 3),
        decoration: BoxDecoration(
          color: on ? C.mist : Colors.white,
          borderRadius: BorderRadius.circular(13),
          border: Border.all(color: on ? C.blue : const Color(0xFFDDE2EE), width: 1.5),
        ),
        child: FittedBox(
          fit: BoxFit.scaleDown,
          child: Column(
            children: [
              Text(name, style: text(11.5, color: C.soft, height: 1.3)),
              Text(
                time,
                style: text(13, weight: FontWeight.w600, color: on ? C.deep : C.ink, height: 1.3),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

/// It worked: a green tick with a burst of colours.
class _Yes extends StatelessWidget {
  const _Yes();
  @override
  Widget build(BuildContext context) {
    const tick = CircleAvatar(
      radius: 21,
      backgroundColor: C.good,
      child: Ic('check', size: 22, bold: true, color: Colors.white),
    );
    if (Motion.calm(context)) return tick;
    return Stack(
      alignment: Alignment.center,
      clipBehavior: Clip.none,
      children: [
        TweenAnimationBuilder(
          tween: Tween<double>(begin: 0, end: 1),
          duration: const Duration(milliseconds: 900),
          curve: Curves.easeOutCubic,
          builder: (_, t, _) => Stack(
            alignment: Alignment.center,
            clipBehavior: Clip.none,
            children: [
              for (var i = 0; i < 10; i++)
                Transform.translate(
                  offset: Offset.fromDirection(i * math.pi / 5, 14 + 54 * t),
                  child: Opacity(
                    opacity: 1 - t,
                    child: Container(
                      width: 8,
                      height: 8,
                      decoration: BoxDecoration(
                        color: [C.blue, C.sun, const Color(0xFF5CC8FF), const Color(0xFFFF6B81)][i % 4],
                        borderRadius: BorderRadius.circular(3),
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
        const Rise(pop: true, child: tick),
      ],
    );
  }
}
