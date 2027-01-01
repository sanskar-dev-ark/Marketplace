import 'dart:math';

import 'days.dart';
import 'models.dart';
import 'store.dart';

/// The numbers of Insights, Home and the post pages. Only the sample posts have numbers: the networks' own are not collected yet.
const measures = ['Views', 'Likes', 'Comments', 'Shares', 'Saves', 'Interactions'];
const mainMeasures = [5, 0, 2];
const sampleNote = 'These are sample numbers. Insights from your own accounts are not collected yet.';

String num0(num x) => x.round().toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+$)'), (_) => ',');
const _spread = [.46, .24, .13, .08, .05, .04]; // how a post's numbers arrive over its first days
int _age(Post p) => max(0, daysBetween(p.day, today));
double _grown(Post p) => _spread.take(_age(p) + 1).fold(0, (a, b) => a + b);
int _pick(List<int> x, int m) => m == 5 ? x[1] + x[2] + x[3] + x[4] : x[m];

/// One number of one post so far, on one network or all of them.
double stat(Post p, int m, [String net = 'all']) =>
    (p.stats ?? {}).entries.where((e) => net == 'all' || net == e.key).fold(0, (sum, e) => sum + _pick(e.value, m)) *
    _grown(p);

/// The same number, day by day since the post went out.
List<({String day, double value})> dayByDay(Post p, int m, [String net = 'all']) {
  final all = stat(p, m, net) / _grown(p);
  return [for (final (i, w) in _spread.take(_age(p) + 1).indexed) (day: addDays(p.day, i), value: all * w)];
}

List<String> get lastDays => [for (var i = 0; i < 30; i++) addDays(today, i - 29)];
List<Post> get inWindow {
  final first = addDays(today, -29), last = today;
  return store.posted.where((p) => p.day.compareTo(first) >= 0 && p.day.compareTo(last) <= 0).toList();
}

List<double> _line(int m, String net, String from) {
  final line = List.filled(30, 0.0);
  for (final p in store.posted.where((p) => p.stats != null)) {
    for (final x in dayByDay(p, m, net)) {
      final i = daysBetween(from, x.day);
      if (i >= 0 && i < 30) line[i] += x.value;
    }
  }
  return line;
}

List<double> line(int m, [String net = 'all']) => _line(m, net, addDays(today, -29));

/// A measure's total, and its change in percent from the 30 days before (nothing where there is no earlier number).
({double value, int? change}) total(int m, [String net = 'all']) {
  double add(List<double> x) => x.fold(0, (a, b) => a + b);
  final now = add(line(m, net)), was = add(_line(m, net, addDays(today, -59)));
  return (value: now, change: was > 0 ? ((now / was - 1) * 100).round() : null);
}

/// The posts of these 30 days, the strongest first. Those without numbers follow, newest first.
List<Post> ranked([int m = 5, String net = 'all']) =>
    inWindow.where((p) => net == 'all' || p.nets.contains(net)).toList()..sort((a, b) {
      if ((a.stats == null) != (b.stats == null)) return a.stats == null ? 1 : -1;
      final by = stat(b, m, net).compareTo(stat(a, m, net));
      return by != 0 ? by : b.day.compareTo(a.day);
    });
List<Post> get best => ranked().where((p) => p.stats != null).toList();

/// The top of an axis: four even steps that are easy to read.
double nice(double x) {
  final q = max(x, 4) / 4, e = pow(10, (log(q) / ln10).floor()).toDouble(), k = q / e;
  return 4 *
      e *
      [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10].firstWhere((s) => k <= s && (e >= 10 || s % 1 == 0), orElse: () => 10);
}
