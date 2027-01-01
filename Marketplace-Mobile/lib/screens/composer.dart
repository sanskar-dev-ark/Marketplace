import 'package:flutter/material.dart';

import '../data/actions.dart';
import '../data/create.dart';
import '../data/models.dart';
import '../data/store.dart';
import '../design/draw.dart';
import '../design/svg.dart';
import '../design/view.dart';
import '../nav.dart';
import '../parts/icons.dart';
import '../parts/page.dart';
import '../parts/panel.dart';
import '../parts/pieces.dart';
import '../theme.dart';
import 'create.dart' show pickPhotos;
import 'publish.dart';

/// The post editor: the design with its words, colours, layout and picture, and the caption.
class Composer extends StatefulWidget {
  const Composer({super.key});
  @override
  State<Composer> createState() => _ComposerState();
}

class _ComposerState extends State<Composer> {
  final draft = store.draft!;
  late final _head = TextEditingController(text: draft.design.h),
      _sub = TextEditingController(text: draft.design.sub),
      _caption = TextEditingController(text: draft.caption);
  final _past = <Design>[], _next = <Design>[];
  String _last = '', tool = 'words';
  bool busy = false, _leaving = false;

  @override
  void dispose() {
    _head.dispose();
    _sub.dispose();
    _caption.dispose();
    super.dispose();
  }

  /// Changes the design. Typing and sliding count as one step for Undo: they give the same `step`.
  void _change(Design to, [String step = '']) => setState(() {
    if (step.isEmpty || step != _last) _past.add(draft.design);
    if (_past.length > 40) _past.removeAt(0);
    _last = step;
    _next.clear();
    _take(to);
  });

  void _take(Design to) {
    draft
      ..design = to
      ..dirty = true;
    if (draft.auto) _caption.text = draft.caption = captionOf(to);
  }

  void _step(List<Design> from, List<Design> to) => setState(() {
    to.add(draft.design);
    _take(from.removeLast());
    _last = '';
    _head.text = draft.design.h;
    _sub.text = draft.design.sub;
  });

  Future<void> _save() async {
    setState(() => busy = true);
    final known = draft.id.isNotEmpty;
    await finish('draft');
    if (!mounted) return;
    setState(() => busy = false);
    say(known ? 'Draft updated' : 'Draft saved');
  }

  /// Leaving with unsaved work asks what to do with it. What was saved before is never deleted here.
  Future<void> _leave() async {
    final keep = await panel<bool>(
      title: draft.id.isEmpty ? 'Save this post as a draft?' : 'Save your changes as a draft?',
      builder: (context) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 10,
        children: [
          Text(
            draft.id.isEmpty
                ? 'It is not saved yet. If you delete it, it is gone.'
                : 'If you delete your changes, the post stays as you last saved it.',
            style: text(16, color: C.soft),
          ),
          const SizedBox(height: 4),
          Btn(
            'Save as draft',
            icon: 'check',
            look: Look.main,
            wide: true,
            tall: 50,
            onTap: () => Navigator.pop(context, true),
          ),
          Btn(
            draft.id.isEmpty ? 'Delete' : 'Delete changes',
            icon: 'trash',
            look: Look.danger,
            wide: true,
            onTap: () => Navigator.pop(context, false),
          ),
        ],
      ),
    );
    if (keep == null || !mounted) return;
    if (keep) await _save();
    if (!mounted) return;
    setState(() => _leaving = true);
    WidgetsBinding.instance.addPostFrameCallback((_) => back());
  }

  @override
  Widget build(BuildContext context) {
    final d = draft.design, fixed = d.src != null, small = MediaQuery.viewInsetsOf(context).bottom > 0;
    return PopScope(
      canPop: _leaving || !draft.dirty,
      onPopInvokedWithResult: (popped, _) => popped ? null : _leave(),
      child: PhonePage(
        title: draft.id.isEmpty ? 'New post' : 'Edit post',
        actions: fixed
            ? const []
            : [
                Btn.icon(
                  'Undo',
                  icon: 'undo',
                  look: Look.quietOnSky,
                  onTap: _past.isEmpty ? null : () => _step(_past, _next),
                ),
                Btn.icon(
                  'Redo',
                  icon: 'redo',
                  look: Look.quietOnSky,
                  onTap: _next.isEmpty ? null : () => _step(_next, _past),
                ),
              ],
        hero: Center(
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 260),
            curve: Motion.glide,
            height: MediaQuery.sizeOf(context).height * (small ? .2 : .32),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(20),
              boxShadow: const [
                BoxShadow(color: Color(0xB3040E42), offset: Offset(0, 20), blurRadius: 34, spreadRadius: -16),
              ],
            ),
            child: DesignView(d, radius: 20),
          ),
        ),
        foot: Row(
          spacing: 10,
          children: [
            Expanded(
              child: Btn(draft.id.isEmpty ? 'Save draft' : 'Update draft', wide: true, busy: busy, onTap: _save),
            ),
            Expanded(
              child: Btn(
                'Next',
                wide: true,
                look: Look.main,
                onTap: () => open(const Publish(), foot: true).then((_) => mounted ? setState(() {}) : null),
              ),
            ),
          ],
        ),
        children: [
          if (!fixed) ...[
            Seg(
              value: tool,
              options: const [('words', 'Words'), ('colors', 'Colours'), ('layout', 'Layout'), ('picture', 'Picture')],
              onChange: (to) => setState(() => tool = to),
            ),
            const SizedBox(height: 12),
            Box(
              child: AnimatedSize(
                duration: const Duration(milliseconds: 260),
                curve: Motion.glide,
                alignment: Alignment.topCenter,
                child: Column(
                  key: ValueKey(tool),
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: switch (tool) {
                    'words' => _words(d),
                    'colors' => _colors(d),
                    'layout' => _layout(d),
                    _ => _picture(d),
                  },
                ),
              ),
            ),
            const SizedBox(height: 14),
          ],
          Box(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Head('Caption', top: 0),
                Field(
                  controller: _caption,
                  lines: 4,
                  max: 500,
                  keyboard: TextInputType.multiline,
                  hint: 'What the post says under the picture',
                  onChanged: (to) => setState(
                    () => draft
                      ..caption = to
                      ..auto = false
                      ..dirty = true,
                  ),
                ),
                if (draft.caption.length > 400)
                  Padding(
                    padding: const EdgeInsets.only(top: 6),
                    child: Text(
                      '${draft.caption.length} of 500',
                      textAlign: TextAlign.right,
                      style: text(13, color: C.soft),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _label(String words) => Padding(
    padding: const EdgeInsets.only(top: 16, bottom: 8),
    child: Text(words, style: text(16, weight: FontWeight.w600)),
  );
  Widget _slider(String label, int value, int from, int to, ValueChanged<int> go) => Row(
    children: [
      SizedBox(
        width: 92,
        child: Text(label, style: text(15, weight: FontWeight.w500)),
      ),
      Expanded(
        child: Slider(
          value: value.toDouble().clamp(from.toDouble(), to.toDouble()),
          min: from.toDouble(),
          max: to.toDouble(),
          label: '$value%',
          semanticFormatterCallback: (v) => '$label ${v.round()} percent',
          onChanged: (v) => go(v.round()),
        ),
      ),
    ],
  );
  Widget _toggle(String label, bool on, ValueChanged<bool> go) => Row(
    children: [
      Expanded(
        child: Text(label, style: text(16, weight: FontWeight.w500)),
      ),
      Toggle(label: label, on: on, onChange: go),
    ],
  );

  List<Widget> _words(Design d) => [
    Field(
      controller: _head,
      label: 'Headline',
      max: 60,
      onChanged: (to) => _change(draft.design.copyWith(h: to), 'h'),
    ),
    const SizedBox(height: 14),
    Field(
      controller: _sub,
      label: 'Second line',
      max: 60,
      onChanged: (to) => _change(draft.design.copyWith(sub: to), 'sub'),
    ),
    _label('Font'),
    Row(
      spacing: 8,
      children: [
        for (final (key, name) in [
          if (d.art.isNotEmpty) ('', 'As is'),
          ('serif', 'Serif'),
          ('modern', 'Modern'),
          ('bold', 'Bold'),
        ])
          Expanded(
            child: _pick(
              d.ft == key,
              name,
              () => _change(d.copyWith(ft: key)),
              Column(
                children: [
                  Text(
                    'Aa',
                    style: TextStyle(
                      fontFamily: fonts[key]?.family.split(',').first ?? 'Geist',
                      fontSize: 21,
                      height: 1.2,
                      fontWeight: key == 'modern' ? FontWeight.w600 : FontWeight.w400,
                    ),
                  ),
                  Text(name, maxLines: 1, style: text(12.5, color: C.soft)),
                ],
              ),
            ),
          ),
      ],
    ),
    const SizedBox(height: 8),
    _slider('Size', d.fz, 60, 150, (to) => _change(draft.design.copyWith(fz: to), 'fz')),
  ];

  Widget _pick(
    bool on,
    String label,
    VoidCallback go,
    Widget child, {
    EdgeInsets padding = const EdgeInsets.symmetric(vertical: 9),
  }) => Press(
    label: label,
    selected: on,
    onTap: go,
    child: AnimatedContainer(
      duration: const Duration(milliseconds: 180),
      padding: padding,
      decoration: BoxDecoration(
        color: on ? C.mist : C.ice,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: on ? C.blue : C.ice, width: 2),
      ),
      child: child,
    ),
  );

  List<Widget> _colors(Design d) {
    final t = d.art.isEmpty ? d.base : templateOf(d.art).colors;
    final all = [
      if (t != null) ('As it was', t),
      for (final (i, look) in looksOf(store.brand).indexed) ('${store.brand.name} ${i + 1}', look),
      for (final (name, bg, tx, ac) in palettes)
        if (t == null || [bg, tx, ac].join() != t.join()) (name, [bg, tx, ac]),
    ];
    return [
      GridView.count(
        crossAxisCount: 4,
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        padding: EdgeInsets.zero,
        mainAxisSpacing: 10,
        crossAxisSpacing: 10,
        childAspectRatio: 1.15,
        children: [
          for (final (name, [bg, tx, ac]) in all)
            _pick(
              d.bg == bg && d.tx == tx && d.ac == ac,
              name,
              () => _change(d.copyWith(bg: bg, tx: tx, ac: ac)),
              Container(
                decoration: BoxDecoration(
                  color: colorOf(bg),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: const Color(0x140A0F1C)),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  spacing: 6,
                  children: [
                    Text(
                      'Aa',
                      style: TextStyle(color: colorOf(tx), fontSize: 18, height: 1, fontWeight: FontWeight.w600),
                    ),
                    CircleAvatar(radius: 6, backgroundColor: colorOf(ac)),
                  ],
                ),
              ),
              padding: const EdgeInsets.all(3),
            ),
        ],
      ),
    ];
  }

  List<Widget> _layout(Design d) => [
    if (d.art.isEmpty)
      Row(
        spacing: 8,
        children: [
          for (final (key, name) in [
            ('classic', 'Classic'),
            ('stack', 'Middle'),
            ('band', 'Band'),
            ('side', 'Side'),
            if (d.pic == 'photo') ('full', 'Full'),
          ])
            Expanded(
              child: _pick(
                d.ly == key,
                name,
                () => _change(d.copyWith(ly: key, al: key == 'stack' ? 'm' : 'l')),
                Column(
                  spacing: 5,
                  children: [
                    DesignView(d.copyWith(ly: key, al: key == 'stack' ? 'm' : 'l'), square: true, radius: 8),
                    Text(name, maxLines: 1, style: text(12, color: C.soft)),
                  ],
                ),
                padding: const EdgeInsets.fromLTRB(5, 5, 5, 6),
              ),
            ),
        ],
      ),
    if (d.art.isEmpty) const SizedBox(height: 14),
    Seg(
      value: d.al,
      options: [if (d.art.isNotEmpty) ('o', 'As is'), ('l', 'Left'), ('m', 'Middle'), ('r', 'Right')],
      onChange: (to) => _change(d.copyWith(al: to)),
    ),
    if (d.art.isNotEmpty) ...[
      const SizedBox(height: 10),
      Seg(
        value: d.ra,
        options: const [('1:1', 'Square'), ('4:5', 'Portrait')],
        onChange: (to) => _change(d.copyWith(ra: to)),
      ),
    ],
    _label('Sticker'),
    Seg(
      value: d.sk,
      options: const [(0, 'None'), (1, 'New'), (2, '20% off'), (3, 'Today')],
      onChange: (to) => _change(d.copyWith(sk: to)),
    ),
    const SizedBox(height: 8),
    _toggle('Business name', d.nm, (to) => _change(d.copyWith(nm: to))),
    _toggle('Border', d.br, (to) => _change(d.copyWith(br: to))),
  ];

  List<Widget> _picture(Design d) {
    if (d.art.isNotEmpty) {
      return [
        Text(
          'This template comes with its own artwork. To use your own photo, change to a plain layout; your words stay.',
          style: text(15, color: C.soft),
        ),
        const SizedBox(height: 12),
        Btn(
          'Use my own photo',
          icon: 'image',
          wide: true,
          onTap: () => _photo(d.copyWith(art: '', ft: d.ft.isEmpty ? store.brand.font : d.ft, al: 'l', ly: 'full')),
        ),
      ];
    }
    return [
      Row(
        spacing: 8,
        children: [
          for (final (key, name) in const [
            ('shape', 'Shape'),
            ('buns', 'Plants'),
            ('cup', 'Music'),
            ('cake', 'Pots'),
            ('mic', 'Mic'),
            ('friends', 'Friends'),
          ])
            Expanded(
              child: _pick(
                d.pic == key,
                name,
                () => _change(d.copyWith(pic: key, ly: d.ly == 'full' ? 'classic' : d.ly)),
                DesignView(
                  d.copyWith(pic: key, h: '', sub: '', nm: false, ly: 'stack', sk: 0, br: false, ra: '1:1'),
                  square: true,
                  radius: 8,
                ),
                padding: const EdgeInsets.all(3),
              ),
            ),
        ],
      ),
      const SizedBox(height: 12),
      Btn(
        d.pic == 'photo' ? 'Change photo' : 'Use my own photo',
        icon: 'image',
        wide: true,
        onTap: () => _photo(d.copyWith(ly: d.pic == 'photo' ? d.ly : 'full')),
      ),
      const SizedBox(height: 8),
      _slider('Picture', d.pz, 60, 160, (to) => _change(draft.design.copyWith(pz: to), 'pz')),
    ];
  }

  Future<void> _photo(Design to) async {
    final src = (await pickPhotos(most: 1)).firstOrNull;
    if (src != null && mounted) _change(to.copyWith(pic: 'photo', ph: src));
  }
}

/// How the post stands among the others: its picture in small, where it goes, and its caption.
class Mini extends StatelessWidget {
  const Mini(this.draft, {super.key});
  final Draft draft;
  @override
  Widget build(BuildContext context) => Row(
    spacing: 14,
    children: [
      DesignView(draft.design, square: true, width: 72, radius: 16),
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 6,
          children: [
            Text(
              draft.caption,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: text(15.5, weight: FontWeight.w500),
            ),
            Nets(store.netsOf(draft.to ?? [])),
          ],
        ),
      ),
      const Ic('send', color: C.blue),
    ],
  );
}
