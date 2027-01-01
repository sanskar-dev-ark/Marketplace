import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../data/actions.dart';
import '../data/create.dart';
import '../data/store.dart';
import '../design/draw.dart';
import '../design/images.dart';
import '../design/view.dart';
import '../parts/icons.dart';
import '../parts/motion.dart';
import '../parts/page.dart';
import '../parts/panel.dart';
import '../parts/pieces.dart';
import '../theme.dart';
import 'calendar.dart';

/// Takes photos from the person's library, kept on this phone and made small enough to send. Gives their addresses.
Future<List<String>> pickPhotos({int most = 4}) async {
  try {
    final picker = ImagePicker();
    final files = most == 1
        ? [?await picker.pickImage(source: ImageSource.gallery, maxWidth: 1600, maxHeight: 1600, imageQuality: 88)]
        : await picker.pickMultiImage(limit: most, maxWidth: 1600, maxHeight: 1600, imageQuality: 88);
    final out = <String>[];
    for (final file in files.take(most)) {
      final src = await pictures.keep(await file.readAsBytes(), '${newId()}.jpg');
      await pictures.sure(src);
      out.add(src);
    }
    return out;
  } catch (_) {
    say('Your photos could not be opened. You can allow this in the settings of your phone.', bad: true);
    return [];
  }
}

class CreatePage extends StatefulWidget {
  const CreatePage({super.key});
  @override
  State<CreatePage> createState() => _CreatePageState();
}

class _CreatePageState extends State<CreatePage> {
  final _text = TextEditingController(), _made = GlobalKey();
  List<String> photos = [];
  List<Design>? made;
  String size = 'auto', group = 'all', error = '';
  bool busy = false, all = false, named = true;
  int seed = 0;

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  Future<void> _make({bool more = false}) async {
    FocusScope.of(context).unfocus();
    if (_text.text.trim().isEmpty && photos.isEmpty) {
      return setState(() => error = 'Describe your post or add a photo first');
    }
    setState(() {
      busy = true;
      made = null;
      error = '';
      seed = more ? seed + 1 : 0;
    });
    // The designs are made below the edge of the screen: the page goes along.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final at = _made.currentContext;
      if (at != null) {
        Scrollable.ensureVisible(at, duration: const Duration(milliseconds: 420), curve: Motion.page, alignment: .14);
      }
    });
    await Future.delayed(const Duration(milliseconds: 700));
    if (!mounted) return;
    setState(() {
      busy = false;
      made = designsFor(_text.text, photos: photos, size: size, name: named, seed: seed);
    });
  }

  Future<void> _photos() async {
    final some = await pickPhotos();
    if (mounted && some.isNotEmpty) {
      setState(() => photos = [...photos, ...some].reversed.take(4).toList().reversed.toList());
    }
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final shown = templates.where((t) => group == 'all' || t.group == group).toList(), drafts = store.drafts;
      return PhonePage(
        root: true,
        title: 'Create',
        children: [
          _ask(),
          if (busy) _making(),
          if (made case final made?) ..._results(made),
          if (!busy && made == null) ...[
            if (drafts.isNotEmpty) DraftStrip(drafts: drafts),
            Head(
              'Or start from a template',
              action: all ? 'Show less' : 'See all ${templates.length}',
              onTap: () => setState(() {
                all = !all;
                group = 'all';
              }),
            ),
            if (all)
              Bleed(
                Padding(
                  padding: const EdgeInsets.only(bottom: 14),
                  child: Chips(value: group, options: groups, onChange: (to) => setState(() => group = to)),
                ),
              ),
            _Two([
              for (final t in all ? shown : shown.take(6))
                Press(
                  label: 'Use ${t.name}',
                  onTap: () => newPost(t.design()),
                  child: DecoratedBox(
                    decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), boxShadow: lift),
                    child: DesignView(t.design(), radius: 20),
                  ),
                ),
            ]),
          ],
        ],
      );
    },
  );

  Widget _ask() => Box(
    padding: const EdgeInsets.all(18),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (photos.isNotEmpty)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: Wrap(
              spacing: 12,
              runSpacing: 12,
              children: [
                for (final src in photos)
                  Press(
                    label: 'Remove photo',
                    onTap: () => setState(() => photos = [...photos]..remove(src)),
                    child: SizedBox(
                      width: 76,
                      height: 76,
                      child: Stack(
                        clipBehavior: Clip.none,
                        children: [
                          DesignView(Design(src: src), square: true, radius: 14),
                          const Positioned(
                            right: -8,
                            top: -8,
                            child: CircleAvatar(
                              radius: 14,
                              backgroundColor: Colors.white,
                              child: CircleAvatar(
                                radius: 12,
                                backgroundColor: C.ink,
                                child: Ic('close', size: 12, bold: true, color: Colors.white),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
              ],
            ),
          ),
        Row(
          children: [
            Expanded(
              child: Text('Describe your post', style: text(14.5, weight: FontWeight.w600)),
            ),
            Press(
              onTap: _ideas,
              child: Container(
                height: 44,
                alignment: Alignment.center,
                padding: const EdgeInsets.only(left: 12),
                child: Row(
                  spacing: 5,
                  children: [
                    const Ic('wand', size: 15, color: C.link),
                    Text(
                      'Ideas',
                      style: text(14.5, color: C.link, weight: FontWeight.w600),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
        Semantics(
          label: 'Describe your post',
          child: TextField(
            controller: _text,
            minLines: 2,
            maxLines: 7,
            maxLength: 400,
            style: text(17, height: 1.5, color: C.ink),
            onChanged: (_) => error.isEmpty ? null : setState(() => error = ''),
            decoration: InputDecoration(
              hintText: 'For example: our Saturday plant swap, bright and simple',
              hintMaxLines: 2,
              hintStyle: text(17, height: 1.5, color: const Color(0xFF6B7388)),
              border: InputBorder.none,
              isDense: true,
              contentPadding: EdgeInsets.zero,
              counterText: '',
            ),
          ),
        ),
        if (error.isNotEmpty)
          Semantics(
            liveRegion: true,
            child: Padding(
              padding: const EdgeInsets.only(top: 8),
              child: Text(
                error,
                style: text(15, color: C.bad, weight: FontWeight.w500),
              ),
            ),
          ),
        const Padding(
          padding: EdgeInsets.symmetric(vertical: 14),
          child: Divider(height: 1, color: C.mist),
        ),
        Row(
          spacing: 8,
          children: [
            _option('image', 'Add photos', '', _photos),
            _option('crop', 'Size', size == 'auto' ? 'Auto' : size, _sizes),
            const Spacer(),
            Btn(
              'Create',
              icon: MediaQuery.sizeOf(context).width < 350 ? null : 'wand',
              look: Look.main,
              busy: busy,
              onTap: _make,
            ),
          ],
        ),
      ],
    ),
  );

  Widget _option(String icon, String label, String words, VoidCallback go) => Press(
    label: words.isEmpty ? label : '$label: $words',
    onTap: go,
    child: Container(
      height: 46,
      padding: const EdgeInsets.symmetric(horizontal: 14),
      decoration: BoxDecoration(color: C.ice, borderRadius: BorderRadius.circular(14)),
      child: Row(
        spacing: 8,
        children: [
          Ic(icon, size: 18),
          if (words.isNotEmpty) Text(words, style: text(15, weight: FontWeight.w600)),
        ],
      ),
    ),
  );

  void _ideas() => panel(
    title: 'Ideas',
    builder: (context) => Column(
      children: [
        for (final (name, words) in ideas)
          _choice(name, words, false, () {
            Navigator.pop(context);
            setState(() {
              _text.text = words;
              error = '';
            });
          }),
      ],
    ),
  );

  void _sizes() => panel(
    title: 'Size',
    builder: (context) => StatefulBuilder(
      builder: (context, turn) => Column(
        children: [
          for (final (key, name, w, h) in sizes)
            _choice(name, key == 'auto' ? 'Fits each network' : '$key, $w × $h', key == size, () {
              setState(() => size = key);
              Navigator.pop(context);
            }, box: (w, h)),
          Row(
            children: [
              Expanded(
                child: Text('Put my business name on it', style: text(16, weight: FontWeight.w500)),
              ),
              Toggle(
                label: 'Put my business name on it',
                on: named,
                onChange: (to) {
                  turn(() {});
                  setState(() => named = to);
                },
              ),
            ],
          ),
        ],
      ),
    ),
  );

  Widget _choice(String name, String note, bool on, VoidCallback go, {(int, int)? box}) => Press(
    onTap: go,
    selected: on,
    child: Container(
      padding: const EdgeInsets.symmetric(vertical: 11),
      decoration: const BoxDecoration(
        border: Border(bottom: BorderSide(color: C.mist)),
      ),
      child: Row(
        spacing: 14,
        children: [
          if (box case (final w, final h))
            SizedBox.square(
              dimension: 28,
              child: Center(
                child: AspectRatio(
                  aspectRatio: w / h,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: on ? C.pale : Colors.white,
                      border: Border.all(color: on ? C.blue : C.soft, width: 1.8),
                      borderRadius: BorderRadius.circular(5),
                    ),
                  ),
                ),
              ),
            ),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(name, style: text(16, weight: FontWeight.w600)),
                Text(note, style: text(14.5, color: C.soft)),
              ],
            ),
          ),
          if (on) const Ic('check', bold: true, color: C.blue),
        ],
      ),
    ),
  );

  Widget _making() => Column(
    key: _made,
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      const Head('Making your designs'),
      _Two([for (var i = 0; i < 4; i++) _Shimmer(k: i)]),
    ],
  );

  List<Widget> _results(List<Design> made) => [
    Head('${made.length} designs', action: 'Templates', onTap: () => setState(() => this.made = null)),
    _Two([
      for (final (i, d) in made.indexed)
        Rise(
          pop: true,
          k: i,
          child: Press(
            label: 'Edit design ${i + 1}',
            onTap: () => newPost(d, caption: _text.text.trim().isEmpty ? '' : captionFor(_text.text)),
            child: Column(
              children: [
                DecoratedBox(
                  decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), boxShadow: lift),
                  child: DesignView(d, radius: 20),
                ),
                SizedBox(
                  height: 40,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('Design ${i + 1}', style: text(15, weight: FontWeight.w500)),
                      Text(
                        'Edit',
                        style: text(15, color: C.link, weight: FontWeight.w600),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
    ]),
    const SizedBox(height: 14),
    Btn('Make four more', icon: 'wand', wide: true, onTap: () => _make(more: true)),
  ];
}

/// Pictures of any height in two columns.
class _Two extends StatelessWidget {
  const _Two(this.children);
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Row(
    crossAxisAlignment: CrossAxisAlignment.start,
    spacing: 14,
    children: [
      for (final side in [0, 1])
        Expanded(
          child: Column(
            spacing: 14,
            children: [
              for (final (i, child) in children.indexed)
                if (i % 2 == side) child,
            ],
          ),
        ),
    ],
  );
}

class _Shimmer extends StatefulWidget {
  const _Shimmer({required this.k});
  final int k;
  @override
  State<_Shimmer> createState() => _ShimmerState();
}

class _ShimmerState extends State<_Shimmer> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 800), value: widget.k / 4)
    ..repeat(reverse: true);
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AspectRatio(
    aspectRatio: 1,
    child: FadeTransition(
      opacity: Tween<double>(begin: .45, end: 1).animate(_c),
      child: DecoratedBox(
        decoration: BoxDecoration(color: C.pale, borderRadius: BorderRadius.circular(20)),
      ),
    ),
  );
}
