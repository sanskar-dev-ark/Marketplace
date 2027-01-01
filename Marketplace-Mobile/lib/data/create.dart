import '../design/draw.dart';
import 'days.dart';
import 'store.dart';

/// "Create" turns a description and a few choices into designs, the same way as the web app: here on the phone, from the
/// words, the brand's colours and the photos given.
const sizes = <(String, String, int, int)>[
  ('auto', 'Auto', 1080, 1080),
  ('1:1', 'Square', 1080, 1080),
  ('4:5', 'Portrait', 1080, 1350),
  ('3:4', 'Tall', 1080, 1440), //
  ('9:16', 'Story, reel', 1080, 1920),
  ('16:9', 'Wide', 1920, 1080),
  ('1.91:1', 'Link post', 1200, 628),
  ('4:3', 'Google', 1200, 900),
];
const ideas = [
  ('New event', 'An open mic night this Friday from 7, with a big headline'),
  ('Special offer', 'Bring a friend for free all week'),
  ('Holiday hours', 'Our New Year opening hours, easy to read'),
  ('We are hiring', 'We are hiring. Join our team'),
];
const groups = [('all', 'All'), ('new', 'Events'), ('offer', 'Offers'), ('hours', 'Hours'), ('team', 'Community')];

/// Ready-made colours: name, back, words, accent.
const palettes = [
  ('Plum', '#4A0D2B', '#FFFFFF', '#FF9EC0'),
  ('Pink', '#FFCFDF', '#4A0A2B', '#A5134F'),
  ('Forest', '#0B3B2B', '#FFFFFF', '#A6F2CF'), //
  ('Lilac', '#CFC0FF', '#34117A', '#8A0F5C'),
  ('Teal', '#0B7F78', '#FFFFFF', '#D5FFF5'),
  ('Violet', '#5A1FD1', '#FFFFFF', '#E5D8FF'),
  ('Red', '#C81E2F', '#FFFFFF', '#FFE3E6'),
  ('Mint', '#BDF2D5', '#083D2D', '#0B6B43'),
  ('Rose', '#F6D5D3', '#4A1525', '#A81D3A'),
  ('Grey', '#E3E5EA', '#101114', '#A5134F'), ('Black', '#101114', '#FFFFFF', '#2BEA8F'),
];

RegExp _re(String s) => RegExp(s, caseSensitive: false);
String _up(String s) => s.isEmpty ? s : s[0].toUpperCase() + s.substring(1);
final _day = _re(
  r'\b(?:(?:this|next|every|on)\s+)?(?:(?:mon|tues|wednes|thurs|fri|satur|sun)days?|tomorrow|today|tonight|weekends?|weekdays)\b(?:\s*(?:from|at|,)?\s*\d{1,2}(?:[:.]\d{2})?(?:\s*(?:am|pm))?(?:\s*(?:to|-|until)\s*\d{1,2}(?:[:.]\d{2})?(?:\s*(?:am|pm))?)?)?|\ball week(?:end)?\b|\b\d{1,2}\s*% off\b|\b(?:from|at) \d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)\b',
);

/// The headline, second line and picture that a description asks for.
({String h, String sub, String pic}) wordsOf(String text) {
  var t = text.trim().replaceAll(RegExp(r'\s+'), ' ');
  final pic = [
    (r'plant|garden|flower|swap', 'buns'), (r'friend|together|people', 'friends'), (r'open mic|sing|karaoke', 'mic'), //
    (r'music|song|band|concert|coffee|tea\b', 'cup'), (r'pottery|clay|craft|\bpots?\b', 'cake'),
  ].where((x) => _re(x.$1).hasMatch(t)).firstOrNull?.$2;
  final quoted = RegExp('["“”]([^"“”]{2,40})["“”]').firstMatch(t)?[1];
  // Words about how it should look are not words to put on it.
  t = t.replaceAll(
    _re(r',?\s*(with a big headline|bright and simple|easy to read|simple and bright|in (our|my) (brand )?colou?rs)'),
    '',
  );
  final when = _day.firstMatch(t)?[0], time = when?.replaceFirst(_re(r'^on\s+'), '') ?? '';
  final parts = (when == null ? t : t.replaceFirst(when, ','))
      .replaceFirst(
        _re(
          r'^(please\s+)?(make|create|design|write)\s+(me\s+)?(a\s+)?(post|design|picture|video|reel|story)?\s*(about|for|saying)?\s*',
        ),
        '',
      )
      .split(RegExp(r'[.,;:!?\n]+'))
      .map(
        (x) => x
            .trim()
            .replaceFirst(_re(r'^(and|with|for|our|my|the|an?|of|in|on|at)\s+'), '')
            .replaceFirst(_re(r'\s+(for|on|at|in|from|this|the|a|and|with)$'), '')
            .trim(),
      )
      .where((x) => x.isNotEmpty)
      .toList();
  var h = quoted ?? parts.firstOrNull ?? 'New this week';
  var rest = quoted != null || parts.length < 2 ? '' : parts[1];
  if (h.length > 28) {
    final words = h.split(' ');
    var n = words.length;
    while (n > 1 && words.take(n).join(' ').length > 26) {
      n--;
    }
    while (n > 1 && _re(r'^(and|with|for|our|my|the|an?|of|to|in|on|at|is|are)$').hasMatch(words[n - 1])) {
      n--;
    }
    rest = words.skip(n).join(' ');
    h = words.take(n).join(' ');
  }
  final sub = time.isEmpty ? rest : time;
  return (h: _up(h), sub: _up(sub.length > 34 ? sub.substring(0, 34) : sub), pic: pic ?? 'shape');
}

/// Four different designs for a description, in the brand's own colours and font. A new `seed` puts the colours on other layouts.
List<Design> designsFor(
  String text, {
  List<String> photos = const [],
  String size = 'auto',
  bool name = true,
  int seed = 0,
}) {
  final words = text.trim().isEmpty ? (h: 'New this week', sub: '', pic: 'shape') : wordsOf(text),
      looks = looksOf(store.brand);
  final (_, _, w, h) = sizes.firstWhere((s) => s.$1 == size);
  return [
    for (var i = 0; i < 4; i++)
      _own(
        looks[(i + seed) % 4],
        words.h,
        words.sub,
        photos.isEmpty ? words.pic : 'photo', //
        (photos.isEmpty ? const ['classic', 'stack', 'band', 'side'] : const ['full', 'classic', 'band', 'side'])[i],
        ph: photos.isEmpty ? '' : photos[(i + seed) % photos.length],
        ra: '$w:$h',
        nm: name,
      ),
  ];
}

Design _own(
  List<String> look,
  String h,
  String sub,
  String pic,
  String ly, {
  String ph = '',
  String ra = '1:1',
  bool nm = true,
}) => Design(
  h: h,
  sub: sub,
  bg: look[0],
  tx: look[1],
  ac: look[2],
  base: look,
  ft: store.brand.font,
  al: ly == 'stack' ? 'm' : 'l',
  pic: pic,
  ph: ph,
  ly: ly,
  ra: ra,
  nm: nm, //
);

String captionFor(String text) {
  final t = text.trim(), all = '${_up(t)}${RegExp(r'[.!?]$').hasMatch(t) ? '' : '.'}\n\n${tagOf(store.brand)}';
  return all.length > 500 ? all.substring(0, 500) : all;
}

/* ---------- what to post next, for Home ---------- */
const _marked = [
  ('01-01', 'Happy New Year', 'From all of us'), ('02-14', 'Happy Valentine’s Day', 'With love from all of us'), //
  ('03-08', 'Happy Women’s Day', 'Thank you to every one of you'),
  ('04-07', 'World Health Day', 'Take a little care of yourself today'),
  ('04-22', 'Happy Earth Day', 'Small steps count'), ('06-05', 'World Environment Day', 'Plant something today'),
  ('06-21', 'International Yoga Day', 'Take a deep breath'), ('12-25', 'Merry Christmas', 'From all of us'),
];
const _india = [
  ('01-26', 'Happy Republic Day', 'From all of us'), ('08-15', 'Happy Independence Day', 'From all of us'), //
  ('09-05', 'Happy Teachers’ Day', 'Thank you to every teacher'),
  ('10-02', 'Gandhi Jayanti', 'Remembering Gandhiji today'),
];
const _any = [
  ('Meet our team', 'The people behind it all', 'friends'),
  ('Behind the scenes', 'See how we get ready', 'shape'),
  ('Thank you', 'For your support', 'friends'), //
  ('What should we do next?', 'Tell us in the comments', 'shape'),
  ('Come and say hello', 'We would love to see you', 'friends'),
];

/// Up to five ideas, each for a day of its own and in another of the brand's looks: days worth marking that are near, then others.
List<({String day, Design design})> get suggestions {
  final now = today, mine = store.mine, india = DateTime.now().timeZoneOffset == const Duration(hours: 5, minutes: 30);
  bool has(String h) => mine.any((p) => p.title.toLowerCase().contains(h.toLowerCase()));
  final near = [
    for (final (md, h, sub) in [..._marked, if (india) ..._india])
      if ([0, 1]
              .map((n) => '${int.parse(now.substring(0, 4)) + n}-$md')
              .firstWhere((d) => d.compareTo(now) > 0, orElse: () => '')
          case final day when day.isNotEmpty && daysBetween(now, day) <= 10 && !has(h))
        (day: day, h: h, sub: sub, pic: 'shape'),
  ]..sort((a, b) => a.day.compareTo(b.day));
  final taken = {...mine.map((p) => p.day), ...near.map((x) => x.day)},
      turn = daysBetween('2026-01-01', now) % _any.length;
  var free = now;
  String next() {
    do {
      free = addDays(free, 1);
    } while (taken.contains(free));
    return free;
  }

  final all = [
    ...near,
    for (final (h, sub, pic) in [..._any.skip(turn), ..._any.take(turn)])
      if (!has(h)) (day: next(), h: h, sub: sub, pic: pic),
  ];
  final looks = looksOf(store.brand);
  return [
    for (final (i, x) in all.take(5).indexed)
      (
        day: x.day,
        design: _own(
          looks[i % 4],
          x.h,
          x.sub,
          x.pic,
          const ['classic', 'stack', 'classic', 'side'][i % 4],
        ).copyWith(al: 'l'),
      ),
  ];
}
