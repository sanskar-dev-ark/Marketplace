import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter/services.dart';

import '../data/models.dart';

/// How a post's design is drawn: the same rules as src/design.js of the web app, so a post looks the same in both.
/// Not brought over yet: changes to single pieces (moved, turned, coloured), layers over photos, and the admin's templates.

/// A design is a template with its own artwork (`art`), one drawn from its settings, or a finished picture (`src`).
class Design {
  const Design({
    this.art = '',
    this.h = '',
    this.sub = '',
    this.bg = '#2456F0',
    this.tx = '#FFFFFF',
    this.ac = '#DCE6FF',
    this.ft = '',
    this.fz = 100, //
    this.al = 'o',
    this.pic = 'shape',
    this.ph = '',
    this.pz = 100,
    this.ly = 'classic',
    this.ra = '1:1',
    this.sk = 0,
    this.nm = true,
    this.br = false,
    this.src,
    this.base,
  });

  final String art, h, sub, bg, tx, ac;

  /// Font, alignment (o: as drawn, l, m, r), picture, photo, layout and shape.
  final String ft, al, pic, ph, ly, ra;

  /// Sizes of the words and the picture in percent, and the sticker.
  final int fz, pz, sk;

  /// The business name on it, and a border.
  final bool nm, br;
  final String? src;

  /// The colours it started with.
  final List<String>? base;

  Design copyWith({
    String? art,
    String? h,
    String? sub,
    String? bg,
    String? tx,
    String? ac,
    String? ft,
    int? fz,
    String? al,
    String? pic,
    String? ph,
    int? pz,
    String? ly,
    String? ra,
    int? sk,
    bool? nm,
    bool? br,
  }) => Design(
    art: art ?? this.art,
    h: h ?? this.h,
    sub: sub ?? this.sub,
    bg: bg ?? this.bg,
    tx: tx ?? this.tx,
    ac: ac ?? this.ac,
    ft: ft ?? this.ft,
    fz: fz ?? this.fz, //
    al: al ?? this.al,
    pic: pic ?? this.pic,
    ph: ph ?? this.ph,
    pz: pz ?? this.pz,
    ly: ly ?? this.ly,
    ra: ra ?? this.ra,
    sk: sk ?? this.sk,
    nm: nm ?? this.nm,
    br: br ?? this.br,
    src: src,
    base: base,
  );

  factory Design.fromJson(Map<String, dynamic> j) => Design(
    art: j['art'],
    h: j['h'],
    sub: j['sub'],
    bg: j['bg'],
    tx: j['tx'],
    ac: j['ac'],
    ft: j['ft'],
    fz: j['fz'],
    al: j['al'],
    pic: j['pic'],
    ph: j['ph'], //
    pz: j['pz'],
    ly: j['ly'],
    ra: j['ra'],
    sk: j['sk'],
    nm: j['nm'],
    br: j['br'],
    src: j['src'],
    base: (j['base'] as List?)?.cast<String>(),
  );
  Map<String, dynamic> toJson() => {
    'art': art,
    'h': h,
    'sub': sub,
    'bg': bg,
    'tx': tx,
    'ac': ac,
    'ft': ft,
    'fz': fz,
    'al': al,
    'pic': pic,
    'ph': ph,
    'pz': pz,
    'ly': ly,
    'ra': ra,
    'sk': sk,
    'nm': nm,
    'br': br, //
    if (src != null) 'src': src, if (base != null) 'base': base,
  };

  /// Its headline as a title: words in capitals only are written normally.
  String get title {
    final t = h.trim();
    return t.isNotEmpty && t == t.toUpperCase() ? t[0] + t.substring(1).toLowerCase() : t;
  }

  /// The pictures it needs before it can be drawn whole.
  List<String> get needs => [?src, if (pic == 'photo') ph];
}

/* ---------- the templates ---------- */
class Template {
  const Template(this.key, this.art, this.name, this.group, this.lines, this.sub, this.colors, this.pic);
  final String key, art, name, group, pic;

  /// The words of the artwork that the headline and the second line change.
  final List<String> lines;
  final String? sub;
  final List<String> colors;

  Design design() =>
      Design(art: key, h: lines.join(' '), sub: sub ?? '', bg: colors[0], tx: colors[1], ac: colors[2], pic: pic);
}

const templates = [
  Template(
    'buns',
    'plant-swap-saturday-from-10-3d59',
    'Plant swap, Saturday from 10',
    'new',
    ['Plant', 'swap'],
    'Saturday from 10',
    ['#FFCFDF', '#4A0A2B', '#A5134F'],
    'buns',
  ),
  Template(
    'pour',
    'open-mic-night-northside-clu-2aa1',
    'Open mic night',
    'new',
    ['OPEN', 'MIC', 'NIGHT'],
    null,
    ['#E3127E', '#FFFFFF', '#FFFFFF'],
    'mic',
  ),
  Template(
    'two',
    'bring-a-friend-northside-clu-f165',
    'Bring a friend for free',
    'offer',
    ['Bring a friend'],
    'Free all week',
    ['#BDF2D5', '#083D2D', '#0B6B43'],
    'friends',
  ),
  Template(
    'closed',
    'new-year-hours-thu-31-8-to-2-316d',
    'New Year opening hours',
    'hours',
    ['New Year', 'hours'],
    null,
    ['#0B3B2B', '#A6F2CF', '#FFFFFF'],
    'shape',
  ),
  Template(
    'cake',
    'pottery-class-thursday-6-pm-9177',
    'Pottery class this Thursday',
    'new',
    ['Pottery class'],
    'Thursday, 6 pm',
    ['#CFC0FF', '#34117A', '#8A0F5C'],
    'cake',
  ),
  Template(
    'run',
    'run-5-km-friday-7-am-northsi-20eb',
    'Friday run club, 5 km',
    'new',
    ['RUN'],
    'Friday, 7 am',
    ['#EDEEF2', '#101114', '#D91E2B'],
    'shape',
  ),
  Template(
    'film',
    'film-night-in-the-park-north-c4ee',
    'Film night in the park',
    'new',
    ['Film night'],
    'in the park',
    ['#15102B', '#F1ECFF', '#C9B4FF'],
    'shape',
  ),
  Template(
    'hire',
    'apply-today-we-are-hiring-a-379a',
    'We are hiring a coach',
    'team',
    ['We are', 'hiring', 'a coach'],
    null,
    ['#5A1FD1', '#FFFFFF', '#E5D8FF'],
    'shape',
  ),
  Template(
    'open',
    'doors-open-at-7-every-weekda-122f',
    'Doors open at 7, weekdays',
    'hours',
    ['Doors', 'open', 'at 7'],
    'Every weekday',
    ['#EF3E3A', '#FFFFFF', '#FFE3E6'],
    'shape',
  ),
  Template(
    'kids',
    'art-club-for-kids-northside-80b2',
    'Art club for kids',
    'team',
    ['Art club'],
    'for kids',
    ['#FFFFFF', '#101114', '#E5344A'],
    'shape',
  ),
  Template(
    'ask',
    'what-should-we-read-next-nor-5304',
    'What should we read next?',
    'team',
    ['What should', 'we read next?'],
    null,
    ['#4A0D2B', '#FFC3D7', '#FF9EC0'],
    'shape',
  ),
  Template(
    'dance',
    'salsa-for-beginners-northsid-87ee',
    'Salsa for beginners',
    'new',
    ['Salsa'],
    'for beginners',
    ['#FF6C8F', '#3B0518', '#3B0518'],
    'shape',
  ),
  Template(
    'photo',
    'photo-walk-sunday-8-am-north-c46b',
    'Sunday photo walk',
    'new',
    ['Photo walk'],
    'Sunday, 8 am',
    ['#C6CAD3', '#1B1D22', '#33363E'],
    'shape',
  ),
  Template(
    'chess',
    'chess-in-the-library-northsi-f7d3',
    'Chess in the library',
    'team',
    ['Chess in', 'the library'],
    null,
    ['#A6F2CF', '#06291A', '#06291A'],
    'shape',
  ),
  Template(
    'yoga',
    'slow-yoga-monday-evenings-no-371c',
    'Slow yoga, Monday evenings',
    'new',
    ['Slow yoga'],
    'Monday evenings',
    ['#0E4F4A', '#E8FFF9', '#8FDCCB'],
    'shape',
  ),
  Template(
    'poll',
    'which-class-should-we-add-sa-99e4',
    'Which class should we add?',
    'team',
    ['Which class', 'should we add?'],
    null,
    ['#0B7F78', '#FFFFFF', '#D5FFF5'],
    'shape',
  ),
  Template(
    'choir',
    'winter-choir-sunday-at-4-all-79df',
    'Winter choir, Sunday at 4',
    'new',
    ['Winter choir'],
    'Sunday at 4, all voices welcome',
    ['#F6ECF8', '#3C1053', '#7A1FA2'],
    'shape',
  ),
];
Template templateOf(String key) => templates.firstWhere((t) => t.key == key);

/// The drawings of the templates, by name. Loaded once, before the first page.
late final Map<String, String> artwork;
Future<void> loadArtwork() async =>
    artwork = (jsonDecode(await rootBundle.loadString('assets/art.json')) as Map).cast<String, String>();

/* ---------- words and colours ---------- */
typedef Face = ({String family, int weight, double wide, double size});
const fonts = <String, Face>{
  'serif': (family: 'Instrument Serif, Georgia, serif', weight: 400, wide: .42, size: 1),
  'modern': (family: 'Geist, Inter, sans-serif', weight: 600, wide: .58, size: .82),
  'bold': (family: 'Archivo Black, Geist, sans-serif', weight: 400, wide: .68, size: .72),
  'hand': (family: 'Caveat, Segoe Print, Bradley Hand, cursive', weight: 700, wide: .44, size: 1.1),
};
const _plain = (family: 'Geist, Inter, sans-serif', weight: 600, wide: .54, size: 1.0);
const _widths = {
  'Instrument': .42,
  'Anton': .45,
  'Archivo': .68,
  'Caveat': .44,
  'Bricolage': .52,
  'Syne': .74,
  'Unbounded': .78,
  'Space': .6,
  'Playfair': .5,
};
double _widthOf(String family) => _widths.entries.where((e) => family.contains(e.key)).firstOrNull?.value ?? .54;
const stickers = ['', 'New', '20% off', 'Today only'];
const _sampleName = 'Northside Club'; // written in the artwork; the brand's own name takes its place

String _esc(String s) => s.replaceAllMapped(RegExp('[&<>"\']'), (m) => '&#${m[0]!.codeUnitAt(0)};');
String _read(String s) => s.replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
String _hex(String? c, String or) => RegExp(r'^#[0-9a-f]{3,8}$', caseSensitive: false).hasMatch(c ?? '') ? c! : or;
String _n(num x) => x.toStringAsFixed(1);

/// Splits words over at most `most` lines, as evenly as they go.
List<String> splitWords(String text, int most) {
  final words = text.trim().split(RegExp(r'\s+')), count = math.min(most, words.length);
  if (words.length > 14) {
    return [
      for (var i = 0; i < count; i++)
        words.sublist(i * words.length ~/ count, (i + 1) * words.length ~/ count).join(' '),
    ];
  }
  List<String> best = [];
  var size = 1 << 30;
  void walk(int from, int left, List<String> lines) {
    if (left == 1) {
      final all = [...lines, words.sublist(from).join(' ')], longest = all.map((l) => l.length).reduce(math.max);
      if (longest <= size) (size, best) = (longest, all);
      return;
    }
    for (var i = from + 1; i <= words.length - left + 1; i++) {
      walk(i, left - 1, [...lines, words.sublist(from, i).join(' ')]);
    }
  }

  walk(0, count, []);
  return best;
}

/// Dark or light text, whichever reads better on this colour.
String inkOn(String color) {
  var c = _hex(color, '#000000').substring(1);
  if (c.length == 3) c = c.split('').map((x) => x + x).join();
  final l = [0, 2, 4]
      .map((i) => int.parse(c.substring(i, i + 2), radix: 16) / 255)
      .map((x) => x <= .04 ? x / 12.92 : math.pow((x + .055) / 1.055, 2.4))
      .toList();
  return .2126 * l[0] + .7152 * l[1] + .0722 * l[2] > .36 ? '#101114' : '#FFFFFF';
}

/// The brand's own colours in four ways: on the main one, the accent, the dark one, and white. Each is [back, words, accent].
List<List<String>> looksOf(Brand brand) {
  final [main, accent, dark] = brand.colors;
  String on(String x, String back) => inkOn(x) == inkOn(back) ? inkOn(back) : x;
  return [
    [main, inkOn(main), on(accent, main)],
    [accent, inkOn(accent), on(main, accent)],
    [dark, inkOn(dark), on(accent, dark)],
    ['#FFFFFF', on(dark, '#FFFFFF'), on(main, '#FFFFFF')],
  ];
}

/* ---------- drawing ---------- */
typedef Drawing = ({double w, double h, String svg});

Drawing draw(Design d, Brand brand) {
  if (d.src != null) {
    return (w: 400, h: 400, svg: '<rect width="400" height="400" fill="#FFFFFF"/>${_picture(d.src!, 0, 0, 400, 400)}');
  }
  return d.art.isEmpty ? _drawOwn(d, brand) : _drawArt(d, brand);
}

String _picture(String src, double x, double y, double w, double h, {bool whole = false, double round = 0}) =>
    '<image href="${_esc(src)}" x="${_n(x)}" y="${_n(y)}" width="${_n(w)}" height="${_n(h)}" data-round="${_n(round)}" preserveAspectRatio="xMidYMid ${whole ? 'meet' : 'slice'}"/>';

String _write(
  String text,
  double x,
  double y,
  double size,
  Face font,
  String fill,
  String anchor, [
  double spacing = 0,
]) => text.isEmpty
    ? ''
    : '<text x="${_n(x)}" y="${_n(y)}" font-size="${_n(size)}" font-family="${font.family}" font-weight="${font.weight}" fill="$fill" text-anchor="$anchor" letter-spacing="$spacing">${_esc(text)}</text>';

/// The business name, with the logo beside it when there is one.
String _nameTag(Brand brand, String words, double x, double y, String anchor, String fill, [double size = 15]) {
  if (brand.logo.isEmpty) return _write(words, x, y, size, _plain, fill, anchor);
  final width = words.length * size * _plain.wide, box = size * 1.75;
  final at = switch (anchor) {
    'end' => x - box,
    'middle' => x - (width + box + 7) / 2,
    _ => x,
  };
  final mark = _picture(brand.logo, at, y - size * .34 - box / 2, box, box, whole: true);
  return mark +
      (anchor == 'end'
          ? _write(words, at - 7, y, size, _plain, fill, 'end')
          : _write(words, at + box + 7, y, size, _plain, fill, 'start'));
}

String _phone(Brand brand, double x, double y, String fill) => _write(brand.phone, x, y, 15, _plain, fill, 'end');

/// What sits over any design: a border and a sticker.
String _extras(Design d, double w, double h, String line, double low) {
  final border = d.br
      ? '<rect x="11" y="11" width="${_n(w - 22)}" height="${_n(h - 22)}" fill="none" stroke="$line" stroke-width="3"/>'
      : '';
  final words = stickers[d.sk];
  if (words.isEmpty) return border;
  final size = math.min(words.length > 7 ? 14.0 : 18.0, 78 / (words.length * .58));
  return '$border<g transform="translate(${_n(w - 62)} ${_n(low)}) rotate(-10)"><circle r="44" fill="$line"/><text y="6" text-anchor="middle" font-size="${_n(size)}" font-weight="700" font-family="Geist" fill="${inkOn(line)}">${_esc(words)}</text></g>';
}

final _text = RegExp(r'<text\b([^>]*)>([^<]*)</text>');
final _attribute = RegExp(r'([\w-]+)="([^"]*)"');

Drawing _drawArt(Design d, Brand brand) {
  final t = templateOf(d.art), b0 = t.colors[0], t0 = t.colors[1];
  final h = d.ra == '4:5' ? 500.0 : 400.0;
  final lines = splitWords(d.h.isEmpty ? ' ' : d.h, t.lines.length);
  final font = fonts[d.ft], recolored = d.tx != t0;
  var headline = 0, bottom = 0.0;
  String? lineFill;
  var taken = false; // something is already written at the bottom right

  String write(Match m) {
    final text = _read(m[2]!), at = {for (final a in _attribute.allMatches(m[1]!)) a[1]!: a[2]!};
    double number(String key) => double.tryParse(at[key] ?? '') ?? 0;
    final x = number('x'), y = number('y'), drawn = number('font-size'), fill0 = at['fill'] ?? '#000000';
    if (y > 360 && at['text-anchor'] == 'end' && !text.contains(_sampleName)) taken = true;
    if (text.contains(_sampleName)) {
      if (!d.nm) return '';
      return _nameTag(
        brand,
        text.replaceAll(_sampleName, brand.name),
        x,
        y,
        at['text-anchor'] ?? 'start',
        recolored ? _hex(d.tx, fill0) : fill0,
        drawn,
      );
    }
    final isLine = headline < t.lines.length && t.lines[headline] == text, isSub = text == t.sub;
    final words = isLine
        ? (headline < lines.length ? lines[headline] : '')
        : isSub
        ? d.sub
        : text;
    if (isLine) headline++;
    final fill = recolored ? _hex(fill0 == t0 || isLine ? d.tx : d.ac, fill0) : fill0;
    if (words.trim().isEmpty) return '';
    final placed = (isLine || isSub) && d.al != 'o';
    final anchor = placed ? const {'l': 'start', 'm': 'middle', 'r': 'end'}[d.al]! : at['text-anchor'] ?? 'start';
    final left = placed ? const {'l': 28.0, 'm': 200.0, 'r': 372.0}[d.al]! : x;
    final chosen = isLine ? font : null, family = (chosen?.family ?? at['font-family'] ?? 'Geist').replaceAll('"', "'");
    final weight = chosen != null ? '${chosen.weight}' : at['font-weight'] ?? '400',
        wide = chosen?.wide ?? _widthOf(family);
    var size = drawn * (isLine ? d.fz / 100 : 1);
    if (words != text || size != drawn || chosen != null) {
      final longest = isLine ? lines.map((l) => l.length).reduce(math.max) : words.length;
      final room = t.key == 'film' && (isLine || isSub)
          ? 250.0
          : switch (anchor) {
              'middle' => 344.0,
              'end' => left - 28,
              _ => 374 - left,
            };
      // Two texts on one row, such as a day and its opening hours, share the width.
      size = math.min(size, (isLine || isSub ? room : room * .55) / (longest * wide));
    }
    if (isLine) (lineFill, bottom) = (fill, math.max(bottom, y));
    final move = left != x || at['transform'] == null ? '' : ' transform="${at['transform']}"';
    final spacing = at['letter-spacing'] != null && words == text ? ' letter-spacing="${at['letter-spacing']}"' : '';
    final style = at['font-style'] != null && chosen == null ? ' font-style="${at['font-style']}"' : '';
    return '<text x="$left" y="$y" font-size="${_n(size)}" font-family="$family" font-weight="$weight" fill="$fill" text-anchor="$anchor"$spacing$style$move>${_esc(words)}</text>';
  }

  var art = artwork[t.art]!;
  final first = RegExp(r'fill="(#[0-9a-f]+)"', caseSensitive: false).firstMatch(art)?[1] ?? b0;
  final bg = d.bg != b0 ? _hex(d.bg, first) : first;
  art = art.replaceFirst('fill="$first"', 'fill="$bg"').replaceAllMapped(_text, write);
  // A template without a second line of its own still takes one.
  if (t.sub == null && d.sub.trim().isNotEmpty) {
    final low = bottom > 280, size = math.min(17.0, (low ? 170 : 344) / (d.sub.length * _plain.wide));
    art += _write(
      d.sub,
      low ? 372 : 28,
      low ? (taken ? 350 : 376) : bottom + 26,
      size,
      _plain,
      lineFill ?? d.tx,
      low ? 'end' : 'start',
    );
    if (low) taken = true;
  }
  if (d.nm && brand.phone.isNotEmpty && !taken) art += _phone(brand, 372, 376, lineFill ?? d.tx);
  if (h > 400) {
    art =
        '<rect width="400" height="500" fill="$bg"/><svg y="50" width="400" height="400" viewBox="0 0 400 400">$art</svg>';
  }
  return (w: 400, h: h, svg: art + _extras(d, 400, h, _hex(recolored ? d.tx : lineFill, '#101114'), h - 90));
}

String _figure(String key) => switch (key) {
  'buns' => artwork['art-ecca']!,
  'cup' => artwork['art-135e']!,
  'cake' => artwork['art-8f44']!,
  'mic' =>
    '<g transform="rotate(28) scale(.8) translate(0 -78)">${RegExp(r'<g transform="translate\(292 168\) rotate\(28\)">(.*?)</g>', dotAll: true).firstMatch(artwork[templateOf('pour').art]!)![1]}</g>',
  'friends' =>
    '<g transform="scale(.82) translate(-200 -230)">${RegExp(r'<circle cx="142".*</g>', dotAll: true).firstMatch(artwork[templateOf('two').art]!)![0]}</g>',
  _ => '',
};

double _ratio(String ra) {
  final [a, b] = ra.split(':').map((x) => double.tryParse(x) ?? 1).toList();
  return (a / b).clamp(.4, 2.5);
}

Drawing _drawOwn(Design d, Brand brand) {
  final r = _ratio(d.ra), wide = r > 1.15, w = r > 1 ? 400 * r : 400.0, h = r > 1 ? 400.0 : 400 / r;
  final bg = _hex(d.bg, '#2456F0'), tx = _hex(d.tx, '#FFFFFF'), ac = _hex(d.ac, '#DCE6FF');
  final photo = d.pic == 'photo' && d.ph.isNotEmpty,
      full = d.ly == 'full' && photo,
      side = d.ly == 'side',
      band = d.ly == 'band';
  final al = d.al == 'o' ? (d.ly == 'stack' ? 'm' : 'l') : d.al;
  final font = fonts[d.ft] ?? fonts['serif']!;
  final split = splitWords(d.h.isEmpty ? ' ' : d.h, 2), l1 = split[0], l2 = split.length > 1 ? split[1] : '';
  final bh = math.min(178.0, h * .46), alone = d.pic == 'none' || (!photo && d.pic == 'photo');
  final room = side
      ? w / 2 - 50
      : wide && d.ly == 'classic' && !alone
      ? w * .52
      : w - 56;
  final x = switch (al) {
    'm' => 28 + room / 2,
    'r' => 28 + room,
    _ => 28.0,
  };
  final anchor = switch (al) {
    'm' => 'middle',
    'r' => 'end',
    _ => 'start',
  };
  final base =
          (band
              ? 42
              : wide
              ? 62
              : 50) *
          font.size *
          d.fz /
          100,
      longest = math.max(1, math.max(l1.length, l2.length));
  final size = math.min(base, math.min(band ? 50.0 : 99.0, room / (longest * font.wide)));
  final tall = size * (l2.isEmpty ? 1 : 1.92) + (d.sub.isEmpty ? 0 : 28);
  final top = band
      ? h - bh + 18
      : full
      ? h - 66 - tall
      : 32.0;
  final y1 = top + size * .76, y2 = y1 + size * .92, y3 = (l2.isEmpty ? y1 : y2) + 28;
  final (ct, cs) = band
      ? (bg, bg)
      : full
      ? ('#FFFFFF', '#FFFFFF')
      : (tx, ac);

  // Where the picture goes: its centre and half its size.
  final double px, py, q;
  if (band) {
    (px, py, q) = (w / 2, (h - bh) / 2, math.min(170, (h - bh) / 2.1));
  } else if (side) {
    (px, py, q) = (w * .75, h / 2, math.min(w * .21, h * .4));
  } else if (wide) {
    (px, py, q) = (w - 175, h / 2, 150);
  } else if (al == 'l' && d.ly == 'classic') {
    final s = math.min(170.0, (h - top - tall - 20) / 2);
    (px, py, q) = (w - s - 10, h - s - 26, s);
  } else {
    final s = math.min(170.0, (h - top - tall - 74) / 2);
    (px, py, q) = (w / 2, top + tall + 14 + s, s);
  }
  final half = math.max(20, q) * d.pz / 100;

  final out = StringBuffer('<rect width="${_n(w)}" height="${_n(h)}" fill="$bg"/>');
  if (band) out.write('<rect y="${_n(h - bh)}" width="${_n(w)}" height="${_n(bh)}" fill="$ac"/>');
  if (side) out.write('<rect x="${_n(w / 2)}" width="${_n(w / 2)}" height="${_n(h)}" fill="$ac"/>');
  final (back, front) = side ? (bg, ac) : (ac, bg);
  if (photo) {
    // A photo fills the part it is in; the picture size zooms into it.
    final z = math.max(1.0, d.pz / 100),
        frame = full
            ? (0.0, 0.0, w, h)
            : band
            ? (0.0, 0.0, w, h - bh)
            : side
            ? (w / 2, 0.0, w / 2, h)
            : null;
    if (frame case (final fx, final fy, final fw, final fh)) {
      out.write(
        '<svg x="${_n(fx)}" y="${_n(fy)}" width="${_n(fw)}" height="${_n(fh)}">${_picture(d.ph, fw * (1 - z) / 2, fh * (1 - z) / 2, fw * z, fh * z)}</svg>',
      );
    } else {
      out.write(_picture(d.ph, px - half, py - half, half * 2, half * 2, round: half * .1));
    }
    if (full) {
      for (var i = 0; i < 24; i++) {
        out.write(
          '<rect y="${_n(h * (.3 + i * .7 / 24))}" width="${_n(w)}" height="${_n(h * .7 / 24 + .6)}" fill="#0A0F1C" opacity="${(.82 * math.pow((i + 1) / 24, .8)).toStringAsFixed(3)}"/>',
        );
      }
    }
  } else if (d.pic == 'shape') {
    out.write(
      '<g transform="translate(${_n(px)} ${_n(py)}) scale(${(half / 108).toStringAsFixed(3)})"><circle r="100" fill="$back"/><path d="M-100 0A100 100 0 0 0 100 0Z" fill="$front" opacity=".32"/></g>',
    );
  } else if (_figure(d.pic) case final figure when figure.isNotEmpty) {
    out.write('<g transform="translate(${_n(px)} ${_n(py)}) scale(${(half / 112).toStringAsFixed(3)})">$figure</g>');
  }
  out
    ..write(_write(l1, x, y1, size, font, ct, anchor, -.5))
    ..write(_write(l2, x, y2, size, font, ct, anchor, -.5))
    ..write(
      _write(
        d.sub,
        x,
        y3,
        math.min(17, room / math.max(d.sub.length * .53, 1)),
        (family: 'Geist', weight: 500, wide: .53, size: 1),
        cs,
        anchor,
      ),
    );
  if (d.nm) {
    out.write(_nameTag(brand, brand.name, x, h - 24, anchor, ct));
    if (brand.phone.isNotEmpty && al == 'l' && !side) out.write(_phone(brand, w - 28, h - 24, ct));
  }
  out.write(
    _extras(
      d,
      w,
      h,
      band
          ? bg
          : full
          ? '#FFFFFF'
          : side
          ? tx
          : ac,
      band ? 62 : h - 90,
    ),
  );
  return (w: w, h: h, svg: out.toString());
}
