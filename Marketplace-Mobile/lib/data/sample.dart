import '../design/draw.dart';
import 'days.dart';
import 'models.dart';

/// What a new visitor starts with: the same sample business as on the web. Its posts keep their weekdays, whatever week this is.
typedef Sample = ({List<Brand> brands, List<Post> posts, List<Comment> comments, List<Account> accounts});

const _posts = <(String, String, String, String, Map<String, List<int>>?)>[
  (
    'dance',
    '2026-11-06',
    '09:00',
    'fb ig',
    {
      'fb': [1090, 51, 5, 14, 0],
      'ig': [1760, 120, 9, 25, 11],
    },
  ),
  (
    'chess',
    '2026-11-13',
    '08:00',
    'fb ig',
    {
      'fb': [1180, 66, 7, 10, 0],
      'ig': [1490, 112, 10, 12, 9],
    },
  ),
  (
    'run-1',
    '2026-11-10',
    '09:00',
    'fb ig',
    {
      'fb': [1020, 61, 6, 9, 0],
      'ig': [1540, 118, 9, 21, 10],
    },
  ),
  (
    'yoga-1',
    '2026-11-17',
    '17:00',
    'fb ig',
    {
      'fb': [1130, 72, 9, 12, 0],
      'ig': [1690, 141, 14, 24, 12],
    },
  ),
  (
    'film',
    '2026-11-20',
    '10:00',
    'fb ig',
    {
      'fb': [1260, 83, 12, 15, 0],
      'ig': [1880, 158, 17, 27, 13],
    },
  ),
  (
    'photo-1',
    '2026-11-24',
    '09:00',
    'fb ig',
    {
      'fb': [1090, 64, 8, 11, 0],
      'ig': [1720, 134, 12, 19, 14],
    },
  ),
  (
    'choir',
    '2026-12-03',
    '09:00',
    'fb ig',
    {
      'fb': [1310, 74, 9, 13, 0],
      'ig': [1650, 131, 12, 15, 14],
    },
  ),
  (
    'ask',
    '2026-12-10',
    '12:00',
    'fb ig',
    {
      'fb': [980, 37, 18, 6, 0],
      'ig': [1430, 88, 26, 9, 5],
    },
  ),
  (
    'hire',
    '2026-12-14',
    '10:00',
    'fb ig li',
    {
      'fb': [1560, 121, 27, 4, 0],
      'ig': [1740, 167, 19, 3, 6],
      'li': [690, 48, 9, 1, 0],
    },
  ),
  (
    'two',
    '2026-12-17',
    '16:00',
    'fb ig',
    {
      'fb': [1220, 58, 6, 19, 0],
      'ig': [1980, 142, 11, 31, 18],
    },
  ),
  (
    'pour',
    '2026-12-22',
    '08:00',
    'fb ig li',
    {
      'fb': [1840, 96, 14, 11, 0],
      'ig': [2310, 188, 23, 17, 22],
      'li': [420, 21, 3, 2, 0],
    },
  ),
  (
    'open',
    '2026-12-28',
    '07:00',
    'fb ig',
    {
      'fb': [640, 28, 3, 2, 0],
      'ig': [890, 61, 7, 4, 3],
    },
  ),
  ('cake', '2026-12-31', '17:00', 'fb ig g', null),
  ('closed', '2026-12-31', '08:00', 'fb ig g', null),
  ('run', '2027-01-01', '09:00', 'fb ig', null),
  ('buns', '2027-01-02', '07:30', 'fb ig', null),
  ('poll', '2027-01-02', '', 'ig', null),
  ('kids', '2027-01-06', '10:00', 'fb li', null),
  ('photo', '2027-01-08', '09:00', 'fb ig', null),
  ('yoga', '2027-01-14', '17:00', 'fb ig g', null),
];
const _captions = {
  'pour': 'Bring a song, a poem or just your friends.\nThe stage is yours.',
  'buns': 'Bring a plant, take one home. Saturday from 10, free for all.',
  'open': 'Doors open at 7 every weekday. Come as you are.',
  'two': 'Bring a friend this week and they come in free.',
  'hire': 'We are looking for a coach. Full time, Tuesday to Saturday.',
  'ask': 'Our book club needs its next read. What should it be?',
};
const _comments = <(String, String, String, String, int, String, int, String)>[
  (
    'pour',
    'Priya',
    'ig',
    'Can I bring my own guitar?',
    20,
    'Yes, please do. We have a stand and a cable ready for you.',
    0,
    'new',
  ),
  ('ask', 'Tom', 'ig', 'Something short, please!', 65, 'Noted, Tom. Short stories are in the lead so far.', 0, 'new'),
  (
    'hire',
    'Meera',
    'fb',
    'Is this full time?',
    190,
    'It is full time, Tuesday to Saturday. Send us a message and we will share the details.',
    0,
    'new',
  ),
  (
    '',
    'Daniel',
    'g',
    'Friendly people, and they remember your name.',
    1500,
    'Thank you, Daniel. See you at the weekend.',
    5,
    'new',
  ),
  ('pour', 'Sam', 'fb', 'Best night in town.', 9000, 'Thank you, Sam. See you at the next one.', 0, 'ans'),
  ('two', 'Ravi', 'fb', 'Does it include weekends?', 16000, 'It does, all week.', 0, 'ans'),
];
const _harbour = {'choir', 'ask', 'two', 'dance', 'kids', 'chess', 'yoga', 'photo', 'yoga-1', 'photo-1'};

Sample sample() {
  final shift = daysBetween('2026-12-28', monday(today)), now = DateTime.now().millisecondsSinceEpoch;
  List<Post> posts(String brand, double scale, [Set<String>? only]) => [
    for (final (key, day, time, nets, stats) in _posts)
      if (only == null || only.contains(key))
        _post(brand, key, addDays(day, shift), time, nets.split(' '), stats, scale),
  ];
  return (
    brands: [
      Brand(id: 'northside', name: 'Northside Club', colors: ['#2456F0', '#A9C0FF', '#0E1B4D']),
      Brand(id: 'harbour', name: 'Harbour Arts', colors: ['#6A3BD1', '#FFB8D9', '#1D0E45']),
    ],
    posts: [...posts('northside', 1), ...posts('harbour', .38, _harbour)],
    comments: [
      for (final (i, (key, who, net, text, minutes, reply, stars, state)) in _comments.indexed)
        Comment(
          id: 'c$i',
          brand: 'northside',
          post: key.isEmpty ? '' : 'northside-$key',
          who: who,
          net: net,
          text: text,
          at: now - minutes * 60000,
          reply: reply,
          stars: stars,
          state: state,
        ),
    ],
    accounts: [
      for (final (i, (net, name)) in [
        ('fb', 'Northside Juniors'),
        ('ig', '@northside.events'),
        ('ig', '@northside.cafe'),
      ].indexed)
        Account(id: '$net:s$i', net: net, name: name, brands: ['northside']),
    ],
  );
}

Post _post(
  String brand,
  String key,
  String day,
  String time,
  List<String> nets,
  Map<String, List<int>>? stats,
  double scale,
) {
  final t = templateOf(key.split('-').first);
  return Post(
    id: '$brand-$key',
    brand: brand,
    title: t.name,
    design: t.design(),
    nets: nets,
    day: day,
    time: time,
    sample: true, //
    caption: _captions[key] ?? (t.name.endsWith('?') ? t.name : '${t.name}.'),
    status: stats != null
        ? Status.done
        : time.isEmpty
        ? Status.draft
        : Status.sched,
    stats: stats?.map((net, x) => MapEntry(net, [for (final n in x) (n * scale).round()])),
  );
}
