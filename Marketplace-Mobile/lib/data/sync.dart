import 'dart:async';

import '../design/draw.dart';
import '../design/view.dart';
import 'api.dart';
import 'days.dart';
import 'models.dart';
import 'store.dart';

/// Saves brands and posts to the Marketplace API, and brings back what is there: from another device or the web app, or after
/// a post went out.
final sync = Sync(Api());

class Sync {
  Sync(this.api);
  final Api api;

  /// Why the last look at the server failed, or nothing.
  String message = '';
  bool ready = false;
  Timer? _next;
  final _started = DateTime.now();
  String _short(String name) => serverName.entries.where((e) => e.value == name).firstOrNull?.key ?? '';

  /* ---------- the accounts ---------- */
  /// The pages of each sign-in, for choosing where posts go.
  Future<void> pullAccounts() async {
    final list = await api.get('/connections') as List, there = <Account>[];
    await Future.wait([
      for (final net in networks)
        if (list.any((a) => a['network'] == serverName[net] && (a['connected'] == true || a['needsChoice'] == true)))
          api.get('/connections/${serverName[net]}/choices').then((places) {
            for (final p in places as List) {
              if (p['canPost'] == true) {
                there.add(
                  Account(id: '$net:${p['id']}', net: net, name: p['name'], real: true, live: p['selected'] == true),
                );
              }
            }
          }),
    ]);
    store.change(() {
      final kept = {for (final a in store.accounts.where((a) => a.real)) a.id: a};
      store.accounts.removeWhere((a) => a.real);
      for (final a in there..sort((a, b) => networks.indexOf(a.net) - networks.indexOf(b.net))) {
        // The one that posts go to serves every brand until that is changed.
        store.accounts.add(a..brands = kept.containsKey(a.id) ? kept[a.id]!.brands : (a.live ? null : []));
      }
    });
  }

  /// Makes this page the one the server posts to on its network.
  Future<void> makeLive(Account a) async {
    await api.post('/connections/${serverName[a.net]}/select', {'id': a.id.substring(a.net.length + 1)});
    await pullAccounts();
  }

  /* ---------- the brands ---------- */
  Future<void> _saveBrand(Brand brand) async {
    final body = {'name': brand.name.trim(), 'primaryColor': brand.colors[0], 'secondaryColor': brand.colors[1]};
    final saved = brand.kit > 0
        ? await api.patch('/brand-kits/${brand.kit}', body)
        : await api.post('/brand-kits', body);
    brand.kit = saved['id'];
  }

  Future<void> pullBrands() async {
    final kits = await api.get('/brand-kits') as List;
    store.change(() {
      for (final kit in kits) {
        // A brand of the same name that was never saved is the same brand, seen from another device.
        var brand =
            store.brands.where((b) => b.kit == kit['id']).firstOrNull ??
            store.brands.where((b) => b.kit == 0 && b.name == kit['name']).firstOrNull;
        if (brand == null) {
          brand = Brand(id: 'kit-${kit['id']}', name: kit['name'], colors: ['#0F6B64', '#8FDCCB', '#15302D']);
          store.brands.add(brand);
        }
        brand
          ..kit = kit['id']
          ..name = kit['name']
          ..colors = [kit['primaryColor'], kit['secondaryColor'], brand.colors[2]]
          ..logo = kit['logoUrl'] ?? '';
      }
      for (final brand in store.brands) {
        if (brand.kit > 0 && !kits.any((k) => k['id'] == brand.kit)) brand.kit = 0;
      }
    });
  }

  /* ---------- the posts ---------- */
  /// Saves a post there; `action` is draft, schedule or now. Its picture is drawn here, so what goes out is what was on screen.
  Future<void> savePost(Post post, String action) async {
    // A draft remembers every network. What is sent goes only to accounts the server can post to; with none of those it stays a sample here.
    final nets = action == 'draft' ? post.nets : store.sending(post);
    if (nets.isEmpty && action != 'draft') return _keepSample(post, action);
    final brand = store.brandOf(post);
    if (brand.kit == 0) await _saveBrand(brand);
    final media = (await api.upload('/media', await toPng(post.design, brand), 'image/png'))['id'] as int;
    final body = {
      'action': action,
      'caption': post.caption,
      'networks': [for (final n in nets) serverName[n]],
      'brandKitId': brand.kit, //
      'design': {
        'background': {
          'type': 'picture',
          'src': 'media:$media',
          'color': 'primary',
          'color2': 'secondary',
          'angle': 45,
          'scrim': 0,
        },
        'elements': [],
      },
      if (action == 'schedule') 'scheduledAt': dateOf(post.day, post.time).toUtc().toIso8601String(),
    };
    try {
      _take(post, post.remote > 0 ? await api.put('/posts/${post.remote}', body) : await api.post('/posts', body));
    } catch (_) {
      _quietly(api.remove('/media/$media'));
      rethrow;
    }
    // The picture of the version before this one is not needed any more.
    if (post.media > 0) _quietly(api.remove('/media/${post.media}'));
    post.media = media;
  }

  void _quietly(Future<dynamic> work) => work.then((_) {}, onError: (_) {});

  void _placed(Post post, DateTime at) => post
    ..day = isoDay(at)
    ..time = isoTime(at);

  void _keepSample(Post post, String action) {
    if (post.remote > 0) {
      store.gone.add(post.remote);
      _quietly(api.remove('/posts/${post.remote}'));
    }
    post
      ..remote = 0
      ..media = 0
      ..sample = true
      ..results = {}
      ..status = action == 'now' ? Status.done : Status.sched;
    if (action == 'now') _placed(post, DateTime.now());
  }

  Future<void> removePost(Post post) async => post.remote > 0 ? await api.remove('/posts/${post.remote}') : null;
  Future<void> retryPost(Post post) async {
    _take(post, await api.post('/posts/${post.remote}/retry'));
    lookSoon();
  }

  void _take(Post post, Map<String, dynamic> there) {
    post
      ..remote = there['id']
      ..sample = false
      ..video = there['video'] != null
      ..status = switch ('${there['status']}'.toLowerCase()) {
        'draft' => Status.draft,
        'scheduled' => Status.sched,
        'publishing' => Status.now,
        'failed' => Status.err,
        _ => Status.done,
      }
      ..results = {
        for (final r in there['results'] ?? [])
          if (_short(r['network']) case final net when net.isNotEmpty)
            net: (failed: '${r['status']}'.toLowerCase() == 'failed', url: r['url'] ?? '', message: r['message'] ?? ''),
      };
    if ((there['publishedAt'] ?? there['scheduledAt']) case final String at) {
      _placed(post, DateTime.parse(at).toLocal());
    }
  }

  Future<void> pullPosts() async {
    final there = await api.all('/posts');
    store.change(() {
      for (final one in there) {
        final id = one['id'] as int;
        // Deleted here, perhaps just before the app was closed.
        if (store.gone.contains(id)) {
          if (DateTime.now().difference(_started).inSeconds > 8) _quietly(api.remove('/posts/$id'));
          continue;
        }
        var post = store.posts.where((p) => p.remote == id).firstOrNull;
        if (post == null) {
          final caption = one['caption'] as String, line = caption.split('\n').first;
          post = Post(
            id: 'post-$id',
            brand: (store.brands.where((b) => b.kit == one['brandKitId']).firstOrNull ?? store.brand).id,
            caption: caption, //
            title: line.isEmpty ? 'Post' : line.substring(0, line.length > 60 ? 60 : line.length),
            design: Design(src: one['imageUrl'] ?? ''),
            nets: [
              for (final n in one['networks'])
                if (_short(n).isNotEmpty) _short(n),
            ],
            edited: DateTime.parse(one['updatedAt']).millisecondsSinceEpoch,
          );
          store.posts.add(post);
        } else if (post.design.src != null && one['imageUrl'] != null) {
          post.design = Design(src: one['imageUrl']); // its address runs out after a while, so the newest is kept
        }
        _take(post, one);
      }
      // Deleted on another device.
      store.posts.removeWhere((p) => p.remote > 0 && !there.any((t) => t['id'] == p.remote));
    });
  }

  /* ---------- looking again ---------- */
  Future<void> look() async {
    _next?.cancel();
    try {
      if (!ready) await Future.wait([pullBrands(), pullAccounts()]);
      await pullPosts();
      ready = true;
      message = '';
    } on ApiError catch (error) {
      message = error.message;
    }
    store.tell();
    // Soon again while something is on its way out, and otherwise every now and then.
    final soon = store.posts.any(
      (p) =>
          p.status == Status.now ||
          (p.remote > 0 && p.status == Status.sched && dateOf(p.day, p.time).difference(DateTime.now()).inSeconds < 90),
    );
    _next = Timer(Duration(seconds: soon ? 3 : 60), look);
  }

  void lookSoon() {
    _next?.cancel();
    _next = Timer(const Duration(milliseconds: 1500), look);
  }

  /// The app is not on screen: nothing to follow.
  void rest() => _next?.cancel();
}
