import 'package:flutter/material.dart';

import '../data/days.dart';
import '../data/models.dart';
import '../data/store.dart';
import '../design/view.dart';
import '../parts/icons.dart';
import '../parts/motion.dart';
import '../parts/page.dart';
import '../parts/panel.dart';
import '../parts/pieces.dart';
import '../theme.dart';

const _note = 'These are sample comments. Replies are kept here and are not sent to a network.';

/// Puts a comment in another list, with a way back.
void _put(Comment c, String to, String words) {
  final was = c.state;
  store.change(() => c.state = to);
  say(words, action: 'Undo', go: () => store.change(() => c.state = was));
}

bool _answer(Comment c) {
  if (c.reply.trim().isEmpty) {
    say('Write a reply first.', bad: true);
    return false;
  }
  _put(c, 'ans', 'Reply to ${c.who} is saved');
  return true;
}

class Comments extends StatefulWidget {
  const Comments({super.key});
  @override
  State<Comments> createState() => _CommentsState();
}

class _CommentsState extends State<Comments> {
  String list = 'new';

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final rows = store.heard.where((c) => c.state == list).toList();
      return PhonePage(
        title: 'Comments',
        hero: Seg(
          onSky: true,
          value: list,
          options: const [('new', 'New'), ('ans', 'Answered'), ('hid', 'Hidden')],
          onChange: (to) => setState(() => list = to),
        ),
        children: [
          if (rows.isEmpty) const None('Nothing here right now.', icon: 'check'),
          for (final c in rows)
            Padding(
              key: ValueKey(c.id + c.state),
              padding: const EdgeInsets.only(bottom: 12),
              child: SwipeRow(
                right: c.state == 'new'
                    ? (icon: 'check', label: 'Save reply', color: C.good, go: () => _answer(c))
                    : (
                        icon: 'undo',
                        label: 'To new',
                        color: C.blue,
                        go: () {
                          store.change(() => c.state = 'new');
                          return true;
                        },
                      ),
                left: c.state == 'new' && c.net != 'g'
                    ? (
                        icon: 'close',
                        label: 'Hide',
                        color: const Color(0xFF43507A),
                        go: () {
                          _put(c, 'hid', 'Comment hidden');
                          return true;
                        },
                      )
                    : null,
                child: Box(padding: const EdgeInsets.all(14), onTap: () => _reply(c), child: _row(c)),
              ),
            ),
          if (rows.isNotEmpty && list == 'new')
            Text(
              'Swipe right to save the suggested reply, left to hide.',
              textAlign: TextAlign.center,
              style: text(14, color: C.soft),
            ),
          const SizedBox(height: 10),
          Text(
            _note,
            textAlign: TextAlign.center,
            style: text(14, color: C.soft),
          ),
        ],
      );
    },
  );

  Widget _row(Comment c) {
    final post = store.post(c.post);
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 15,
      children: [
        Stack(
          clipBehavior: Clip.none,
          children: [
            if (post != null)
              DesignView(post.design, square: true, width: 54, radius: 14)
            else
              CircleAvatar(
                radius: 27,
                backgroundColor: C.mist,
                child: Text(c.who[0], style: display(20, color: C.deep)),
              ),
            Positioned(right: -5, bottom: -5, child: NetIcon(c.net, size: 22)),
          ],
        ),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(c.who, style: text(16, weight: FontWeight.w700)),
                  ),
                  Text(ago(c.at), style: text(14, color: C.soft)),
                ],
              ),
              if (c.stars > 0)
                Semantics(
                  label: '${c.stars} stars',
                  child: Row(
                    children: [
                      for (var i = 0; i < c.stars; i++)
                        const Ic('star', size: 15, bold: true, color: Color(0xFF9A6A00)),
                    ],
                  ),
                ),
              Text(c.text),
            ],
          ),
        ),
      ],
    );
  }

  Future<void> _reply(Comment c) async {
    final words = TextEditingController(text: c.reply);
    await panel(
      title: 'Reply to ${c.who}',
      builder: (context) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 14,
        children: [
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: C.ice, borderRadius: BorderRadius.circular(16)),
            child: _row(c),
          ),
          Field(controller: words, label: 'Your reply', lines: 3, max: 400, onChanged: (to) => c.reply = to),
          Btn(
            'Save reply',
            icon: 'check',
            look: Look.main,
            wide: true,
            tall: 50,
            onTap: () {
              if (_answer(c)) Navigator.pop(context);
            },
          ),
          Text(
            _note,
            textAlign: TextAlign.center,
            style: text(14, color: C.soft),
          ),
        ],
      ),
    );
    store.change();
  }
}
