import '../design/draw.dart';

const networkName = {'fb': 'Facebook', 'ig': 'Instagram', 'li': 'LinkedIn', 'g': 'Google', 'x': 'X', 'yt': 'YouTube'};

/// What the server calls the networks that posts can go to.
const serverName = {'fb': 'facebook', 'ig': 'instagram', 'li': 'linkedin', 'g': 'google_business'};
const networks = ['fb', 'ig', 'li', 'g'];

class Brand {
  Brand({
    required this.id,
    required this.name,
    required this.colors,
    this.font = 'serif',
    this.phone = '',
    this.logo = '',
    this.kit = 0,
  });
  final String id;
  String name, font, phone, logo;

  /// Main, accent and dark.
  List<String> colors;

  /// Its number on the server, or 0 where it was never saved there.
  int kit;

  factory Brand.fromJson(Map<String, dynamic> j) => Brand(
    id: j['id'],
    name: j['name'],
    colors: [...j['colors']],
    font: j['font'],
    phone: j['phone'],
    logo: j['logo'],
    kit: j['kit'], //
  );
  Map<String, dynamic> toJson() => {
    'id': id,
    'name': name,
    'colors': colors,
    'font': font,
    'phone': phone,
    'logo': logo,
    'kit': kit,
  };
}

enum Status {
  draft('Draft'),
  sched('Scheduled'),
  now('Publishing'),
  done('Posted'),
  err('Failed');

  const Status(this.label);
  final String label;
}

/// How a post did on one network, as the server says.
typedef Result = ({bool failed, String url, String message});

class Post {
  Post({
    required this.id,
    required this.brand,
    required this.title,
    required this.design,
    this.caption = '',
    List<String>? nets, //
    this.to,
    this.day = '',
    this.time = '',
    this.status = Status.draft,
    this.sample = false,
    this.stats,
    this.remote = 0,
    this.media = 0,
    this.edited = 0,
    this.video = false,
    Map<String, Result>? results,
  }) : nets = nets ?? [],
       results = results ?? {};

  final String id, brand;
  String title, caption, day, time;
  Design design;
  List<String> nets;

  /// The accounts it goes to. Posts from the server only know their networks.
  List<String>? to;
  Status status;

  /// Never sent anywhere: it only shows how things look.
  bool sample;

  /// By network: views, likes, comments, shares, saves.
  Map<String, List<int>>? stats;

  /// Its number on the server, and that of its picture there.
  int remote, media;
  int edited;
  bool video;
  Map<String, Result> results;

  factory Post.fromJson(Map<String, dynamic> j) => Post(
    id: j['id'],
    brand: j['brand'],
    title: j['title'],
    design: Design.fromJson(j['design']),
    caption: j['caption'], //
    nets: [...j['nets']],
    to: j['to'] == null ? null : [...j['to']],
    day: j['day'],
    time: j['time'],
    status: Status.values.byName(j['status']),
    sample: j['sample'],
    remote: j['remote'],
    media: j['media'],
    edited: j['edited'],
    video: j['video'],
    stats: (j['stats'] as Map?)?.map((k, v) => MapEntry(k as String, [...(v as List).cast<int>()])),
    results: (j['results'] as Map).map(
      (k, v) => MapEntry(k as String, (failed: v['failed'], url: v['url'], message: v['message'])),
    ),
  );
  Map<String, dynamic> toJson() => {
    'id': id,
    'brand': brand,
    'title': title,
    'design': design.toJson(),
    'caption': caption,
    'nets': nets,
    'to': to,
    'day': day, //
    'time': time,
    'status': status.name,
    'sample': sample,
    'remote': remote,
    'media': media,
    'edited': edited,
    'video': video,
    'stats': stats,
    'results': {
      for (final MapEntry(:key, :value) in results.entries)
        key: {'failed': value.failed, 'url': value.url, 'message': value.message},
    },
  };
}

/// A social account. `brands` are those that use it; null means all of them.
class Account {
  Account({required this.id, required this.net, required this.name, this.real = false, this.live = false, this.brands});
  final String id, net;
  String name;
  final bool real;

  /// The one that the server posts to on its network. The others are samples, or wait for the server to hold more.
  bool live;
  List<String>? brands;
  bool serves(String brand) => brands?.contains(brand) ?? true;

  factory Account.fromJson(Map<String, dynamic> j) => Account(
    id: j['id'],
    net: j['net'],
    name: j['name'],
    real: j['real'],
    live: j['live'],
    brands: j['brands'] == null ? null : [...j['brands']], //
  );
  Map<String, dynamic> toJson() => {'id': id, 'net': net, 'name': name, 'real': real, 'live': live, 'brands': brands};
}

class Comment {
  Comment({
    required this.id,
    required this.brand,
    required this.post,
    required this.who,
    required this.net,
    required this.text,
    required this.at,
    required this.reply,
    this.stars = 0,
    this.state = 'new',
  });
  final String id, brand, post, who, net, text;
  final int at, stars;
  String reply;

  /// new, ans (answered) or hid (hidden).
  String state;

  factory Comment.fromJson(Map<String, dynamic> j) => Comment(
    id: j['id'],
    brand: j['brand'],
    post: j['post'],
    who: j['who'],
    net: j['net'],
    text: j['text'],
    at: j['at'],
    reply: j['reply'],
    stars: j['stars'],
    state: j['state'], //
  );
  Map<String, dynamic> toJson() => {
    'id': id,
    'brand': brand,
    'post': post,
    'who': who,
    'net': net,
    'text': text,
    'at': at,
    'reply': reply,
    'stars': stars,
    'state': state,
  };
}

/// A post while it is being made or changed.
class Draft {
  Draft({
    this.id = '',
    required this.design,
    required this.caption,
    this.auto = false,
    this.to,
    this.day = '',
    this.time = '',
    this.planned = false,
  });

  /// The post it came from, or empty for a new one.
  String id;
  Design design;
  String caption;

  /// The caption follows the words of the design until the person writes one.
  bool auto;
  List<String>? to;
  String day, time;

  /// The person chose the day.
  bool planned;
  bool now = false, dirty = false;
}
