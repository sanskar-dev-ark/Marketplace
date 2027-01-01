/// Days are written as 2026-12-31 and times as 17:00, always in the person's own time zone.
String _two(int n) => '$n'.padLeft(2, '0');
String isoDay(DateTime d) => '${d.year}-${_two(d.month)}-${_two(d.day)}';
String isoTime(DateTime d) => '${_two(d.hour)}:${_two(d.minute)}';
String get today => isoDay(DateTime.now());
DateTime dateOf(String day, [String time = '12:00']) => DateTime.parse('$day ${time.isEmpty ? '12:00' : time}:00');
String addDays(String day, int n) {
  final d = dateOf(day);
  return isoDay(DateTime(d.year, d.month, d.day + n, 12));
}

String addMonths(String day, int n) {
  final d = dateOf(day);
  return isoDay(DateTime(d.year, d.month + n, 1, 12));
}

/// Monday is 0.
int weekday(String day) => dateOf(day).weekday - 1;
int daysBetween(String a, String b) => (dateOf(b).difference(dateOf(a)).inHours / 24).round();
String monday(String day) => addDays(day, -weekday(day));

const months = [
  'January', 'February', 'March', 'April', 'May', 'June', //
  'July', 'August', 'September', 'October', 'November', 'December',
];
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
String monthOf(String day) => months[int.parse(day.substring(5, 7)) - 1];
int dayNumber(String day) => int.parse(day.substring(8));
String shortDay(String day) => '${dayNumber(day)} ${monthOf(day).substring(0, 3)}';
String longDay(String day) => '${dayNames[weekday(day)]} ${dayNumber(day)} ${monthOf(day)}';
String clockTime(String time) {
  if (time.isEmpty) return 'No time';
  final h = int.parse(time.substring(0, 2));
  return '${h % 12 == 0 ? 12 : h % 12}:${time.substring(3)} ${h < 12 ? 'am' : 'pm'}';
}

/// "Today, 5:00 pm", "Tomorrow, 8:00 am", "Thu 31 Dec, 8:00 am"
String whenOf(String day, String time) {
  if (day.isEmpty) return 'No day yet';
  final now = today;
  final name = day == now
      ? 'Today'
      : day == addDays(now, 1)
      ? 'Tomorrow'
      : day == addDays(now, -1)
      ? 'Yesterday'
      : '${dayNames[weekday(day)].substring(0, 3)} ${shortDay(day)}';
  return '$name, ${time.isEmpty ? 'no time yet' : clockTime(time)}';
}

String ago(int at) {
  final minutes = ((DateTime.now().millisecondsSinceEpoch - at) / 60000).round();
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return '$minutes min';
  if (minutes < 1440) return '${minutes ~/ 60} hour${minutes < 120 ? '' : 's'}';
  return minutes < 2880 ? 'Yesterday' : shortDay(isoDay(DateTime.fromMillisecondsSinceEpoch(at)));
}

/// The days of a month's page: whole weeks, from Monday.
List<String> monthGrid(String day) {
  final first = '${day.substring(0, 8)}01', d = dateOf(first), start = monday(first);
  final count = ((weekday(first) + DateTime(d.year, d.month + 1, 0).day) / 7).ceil() * 7;
  return [for (var i = 0; i < count; i++) addDays(start, i)];
}
