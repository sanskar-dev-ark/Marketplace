import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:flutter/foundation.dart';
import 'package:path_provider/path_provider.dart';

import '../design/draw.dart';
import 'days.dart';
import 'models.dart';
import 'sample.dart';

String newId() => DateTime.now().millisecondsSinceEpoch.toRadixString(36) + Random().nextInt(1 << 31).toRadixString(36);
String initials(String name) {
  final s = name.trim().split(RegExp(r'\s+')).where((w) => w.isNotEmpty).map((w) => w[0]).join().toUpperCase();
  return s.isEmpty ? '?' : s.substring(0, min(2, s.length));
}

/// Everything the screens show and change, in one place, so a change on one page is seen on all of them. It is kept on this
/// phone; brands and posts are also saved to the server (see sync.dart).
final store = Store();

class Store extends ChangeNotifier {
  Store() {
    startOver();
  }

  late List<Brand> brands;
  late List<Post> posts;
  late List<Comment> comments;
  late List<Account> accounts;
  String current = 'northside', name = 'Asha Rao', email = 'asha@northsideclub.example';
  bool signedIn = false;

  /// Posts that were deleted here and may still be on the server.
  Set<int> gone = {};

  /// The post being made. It is not kept when the app closes: what matters is saved as a draft.
  Draft? draft;

  /// "+" was pressed on a day: the next new post starts there.
  String wantedDay = '';

  void startOver() {
    final s = sample();
    brands = s.brands;
    posts = s.posts;
    comments = s.comments;
    accounts = s.accounts;
    current = 'northside';
  }

  /* ---------- what the pages ask ---------- */
  Brand get brand => brands.firstWhere((b) => b.id == current, orElse: () => brands.first);
  Brand brandOf(Post post) => brands.firstWhere((b) => b.id == post.brand, orElse: () => brand);
  Post? post(String id) => posts.where((p) => p.id == id).firstOrNull;

  /// The posts of the brand in use, by day and time.
  List<Post> get mine {
    String order(Post p) => p.day + (p.time.isEmpty ? '99' : p.time);
    return posts.where((p) => p.brand == brand.id).toList()..sort((a, b) => order(a).compareTo(order(b)));
  }

  List<Post> on(String day) => mine.where((p) => p.day == day).toList();
  List<Post> get nextUp => mine.where((p) => statusOf(p) == Status.sched && p.time.isNotEmpty).toList();
  List<Post> get posted => mine.where((p) => statusOf(p) == Status.done || statusOf(p) == Status.err).toList();
  List<Post> get drafts =>
      mine.where((p) => p.status == Status.draft).toList()..sort((a, b) => b.edited.compareTo(a.edited));
  List<Comment> get heard => comments.where((c) => c.brand == brand.id).toList()..sort((a, b) => b.at.compareTo(a.at));
  List<Comment> get fresh => heard.where((c) => c.state == 'new').toList();

  /// The accounts of the brand in use.
  List<Account> get mineAccounts => accounts.where((a) => a.serves(brand.id)).toList();
  Account? account(String id) => accounts.where((a) => a.id == id).firstOrNull;

  /// What a new post starts with: the accounts that really send, or the samples where there are none.
  List<String> get usual {
    final live = mineAccounts.where((a) => a.live);
    return (live.isNotEmpty ? live : mineAccounts).map((a) => a.id).toList();
  }

  /// Accounts for a post that only knows its networks: the live one, or the first there is.
  List<String> accountsFor(List<String> nets) => [
    for (final net in nets)
      if (mineAccounts.where((a) => a.net == net).toList() case final all when all.isNotEmpty)
        (all.where((a) => a.live).firstOrNull ?? all.first).id,
  ];
  List<String> netsOf(List<String> ids) => networks.where((n) => ids.any((id) => id.split(':').first == n)).toList();

  /// The networks of a post that something is really sent to.
  List<String> sending(Post p) => p.to == null
      ? p.nets
      : p.nets.where((n) => p.to!.any((id) => id.startsWith('$n:') && (account(id)?.live ?? false))).toList();

  /// The next day that is still free, from tomorrow on.
  String freeDay() {
    for (var i = 1; i < 30; i++) {
      final day = addDays(today, i);
      if (!on(day).any((p) => statusOf(p) != Status.draft)) return day;
    }
    return addDays(today, 1);
  }

  /* ---------- changing and keeping ---------- */
  /// Every change goes through here: `work` changes things, the pages follow, and it is kept.
  void change([VoidCallback? work]) {
    work?.call();
    notifyListeners();
    _timer?.cancel();
    _timer = Timer(const Duration(milliseconds: 250), keep);
  }

  /// Only the pages follow: nothing that is kept has changed.
  void tell() => notifyListeners();

  Timer? _timer;
  File? _file;

  Future<void> start() async {
    _file = File('${(await getApplicationSupportDirectory()).path}/everything-1.json');
    try {
      if (await _file!.exists()) _read(jsonDecode(await _file!.readAsString()));
    } catch (error) {
      debugPrint('What was kept could not be read: $error'); // the sample takes its place
      startOver();
    }
    notifyListeners();
  }

  void _read(Map<String, dynamic> j) {
    List<T> list<T>(String key, T Function(Map<String, dynamic>) make) => [for (final x in j[key]) make(x)];
    brands = list('brands', Brand.fromJson);
    posts = list('posts', Post.fromJson);
    comments = list('comments', Comment.fromJson);
    accounts = list('accounts', Account.fromJson);
    current = j['current'];
    name = j['name'];
    email = j['email'];
    signedIn = j['signedIn'];
    gone = {...j['gone'].cast<int>()};
  }

  Future<void> keep() async {
    _timer?.cancel();
    final file = _file;
    if (file == null) return;
    final all = jsonEncode({
      'brands': brands, 'posts': posts, 'comments': comments, 'accounts': accounts, //
      'current': current, 'name': name, 'email': email, 'signedIn': signedIn, 'gone': [...gone],
    });
    // Written beside the old one first, so a phone that dies halfway loses nothing.
    await File('${file.path}.new').writeAsString(all, flush: true);
    await File('${file.path}.new').rename(file.path);
  }
}

/// A sample post whose time has come counts as posted. Real ones wait for the server to say so.
Status statusOf(Post p) =>
    p.sample && p.status == Status.sched && !dateOf(p.day, p.time).isAfter(DateTime.now()) ? Status.done : p.status;
bool canEdit(Post p) => const {Status.sched, Status.draft, Status.err}.contains(statusOf(p));
String whenOfPost(Post p) => whenOf(p.day, p.time);
String tagOf(Brand brand) => '#${brand.name.toLowerCase().replaceAll(RegExp(r'[^\p{L}\p{N}]', unicode: true), '')}';

/// A caption from the design's own words.
String captionOf(Design d) {
  final t = d.title, ends = RegExp(r'[?!.]$');
  final line = '$t${d.sub.isEmpty ? '' : '${ends.hasMatch(t) ? ' ' : '. '}${d.sub}'}'.trim();
  return '$line${line.isEmpty || ends.hasMatch(line) ? '' : '.'}\n\n${tagOf(store.brand)}'.trim();
}
