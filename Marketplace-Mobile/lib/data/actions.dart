import 'dart:async';

import '../design/draw.dart';
import '../nav.dart';
import '../parts/panel.dart';
import '../screens/composer.dart';
import 'api.dart';
import 'days.dart';
import 'models.dart';
import 'store.dart';
import 'sync.dart';

/// What people do with posts, from any screen. Posts that are on the server are changed there too.
void oops(Object error) =>
    say(error is ApiError ? error.message : 'Something went wrong. Please try again.', bad: true);

/* ---------- opening a post in the editor ---------- */
/// Opens the editor on a new design. Without a caption, the design's own words make one.
void newPost(Design design, {String caption = '', String day = ''}) {
  store.draft = Draft(design: design, caption: caption.isEmpty ? captionOf(design) : caption, auto: caption.isEmpty)
    ..dirty = true;
  _prepare(day.isNotEmpty ? day : store.wantedDay);
  store.wantedDay = '';
  open(const Composer(), foot: true);
}

void editPost(Post p, {bool again = false}) {
  store.draft = Draft(
    id: again ? '' : p.id,
    design: p.design,
    caption: p.caption,
    to: p.to ?? store.accountsFor(p.nets),
    day: again ? '' : p.day,
    time: again ? '' : p.time,
    planned: !again && p.day.isNotEmpty,
  );
  _prepare('');
  open(const Composer(), foot: true);
}

void _prepare(String day) {
  final d = store.draft!;
  if (d.day.isEmpty || d.day.compareTo(today) < 0) {
    d.planned = day.isNotEmpty;
    d.day = day.isNotEmpty ? day : store.freeDay();
  }
  if (d.time.isEmpty) d.time = '07:30';
  d.to ??= store.usual;
}

/// "+" on a day of the calendar.
void addTo(String day) {
  store.wantedDay = day;
  goTab(create);
}

/* ---------- saving and sending ---------- */
/// What stops this draft from going out, in words, or nothing.
String problem(Draft d) {
  if (d.to?.isEmpty ?? true) return 'Choose where to post';
  if (!d.now && !dateOf(d.day, d.time).isAfter(DateTime.now())) return 'Choose a time that is still to come';
  if (d.caption.trim().isEmpty) return 'Write a caption first';
  return '';
}

/// Saves the editor's work: `action` is draft, schedule or now.
Future<Post> finish(String action) async {
  final d = store.draft!, old = d.id.isEmpty ? null : store.post(d.id), keep = old != null && old.status != Status.done;
  final bare = action == 'draft' && (!d.planned || d.now),
      title = d.design.src != null ? (old?.title ?? 'Post') : d.design.title;
  // Nothing changes in the list until the server has accepted it, so this works on a copy.
  final post = keep
      ? Post.fromJson(old.toJson())
      : Post(id: newId(), brand: store.brand.id, title: '', design: d.design);
  post
    ..title = title.isEmpty ? 'Post' : title
    ..design = d.design
    ..caption = d.caption
    ..to = [...?d.to]
    ..nets = store.netsOf(d.to ?? [])
    ..day = bare ? '' : d.day
    ..time = bare ? '' : d.time
    ..status = Status.draft
    ..stats = null
    ..sample = false
    ..edited = DateTime.now().millisecondsSinceEpoch;
  try {
    await sync.savePost(post, action);
  } catch (_) {
    if (action != 'draft') rethrow; // a draft is kept on this phone all the same
  }
  store.change(() {
    keep ? store.posts[store.posts.indexOf(old)] = post : store.posts.add(post);
    d
      ..id = post.id
      ..dirty = false;
  });
  sync.lookSoon();
  return post;
}

/// Deletes a post, with a few seconds to change one's mind before it is deleted on the server too.
void removePost(Post p) {
  final at = store.posts.indexOf(p);
  if (at < 0) return;
  var back = false;
  store.change(() {
    store.posts.removeAt(at);
    if (p.remote > 0) store.gone.add(p.remote);
  });
  if (p.remote > 0) {
    Timer(const Duration(milliseconds: 7200), () {
      if (!back) sync.removePost(p).catchError((_) {});
    });
  }
  say(
    p.status == Status.draft ? 'Draft deleted' : 'Post deleted',
    action: 'Undo',
    go: () {
      back = true;
      store.change(() {
        store.gone.remove(p.remote);
        store.posts.insert(at.clamp(0, store.posts.length), p);
      });
    },
  );
}

/// Something is really sent to the networks: asked for every post that has an account behind it.
String whereTo(List<String> accounts) =>
    accounts.map((id) => store.account(id)?.name ?? networkName[id.split(':').first]!).join(', ');
