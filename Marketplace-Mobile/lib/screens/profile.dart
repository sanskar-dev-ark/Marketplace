import 'package:flutter/material.dart';

import '../data/actions.dart';
import '../data/models.dart';
import '../data/store.dart';
import '../data/sync.dart';
import '../design/svg.dart';
import '../design/view.dart';
import '../nav.dart';
import '../parts/icons.dart';
import '../parts/motion.dart';
import '../parts/page.dart';
import '../parts/panel.dart';
import '../parts/pieces.dart';
import '../theme.dart';
import 'calendar.dart';

class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  Future<void> _edit() async {
    final name = TextEditingController(text: store.name), email = TextEditingController(text: store.email);
    await panel(
      title: 'Your details',
      builder: (context) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 14,
        children: [
          Field(controller: name, label: 'Your name', max: 40),
          Field(controller: email, label: 'Email or phone', max: 80, keyboard: TextInputType.emailAddress),
          Btn(
            'Save details',
            look: Look.main,
            wide: true,
            tall: 50,
            onTap: () {
              if (name.text.trim().isEmpty || email.text.trim().isEmpty) {
                return say('Please enter your name and an email or phone number.', bad: true);
              }
              store.change(() {
                store.name = name.text.trim();
                store.email = email.text.trim();
              });
              Navigator.pop(context);
              say('Details saved');
            },
          ),
        ],
      ),
    );
  }

  Future<void> _out() async {
    if (await sure(
      title: 'Log out?',
      body: Text(
        'You will need to log in again to come back. Your drafts and scheduled posts are kept.',
        style: text(16, color: C.soft),
      ),
      yes: 'Log out',
      icon: 'out',
    )) {
      store.change(() => store.signedIn = false);
    }
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) => PhonePage(
      root: true,
      title: 'Profile',
      actions: [Btn.icon('Edit your details', icon: 'pen', look: Look.glass, onTap: _edit)],
      hero: SizedBox(
        width: double.infinity,
        child: Column(
          children: [
            _Halo(initials(store.name)),
            const SizedBox(height: 12),
            Text(store.name, textAlign: TextAlign.center, style: display(27)),
            Text(
              store.email,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: text(15, color: C.pale),
            ),
            const SizedBox(height: 18),
            Container(
              padding: const EdgeInsets.symmetric(vertical: 12),
              decoration: BoxDecoration(color: const Color(0x57091E78), borderRadius: BorderRadius.circular(22)),
              child: Row(
                children: [
                  for (final (i, (label, n, go)) in [
                    ('Posted', store.posted.length, () => goTab(insights)),
                    ('Scheduled', store.nextUp.length, () => goTab(calendar)),
                    (
                      'Drafts',
                      store.drafts.length,
                      () {
                        open(const Drafts());
                      },
                    ),
                  ].indexed)
                    Expanded(
                      child: Press(
                        onTap: go,
                        child: Container(
                          decoration: BoxDecoration(
                            border: i > 0 ? Border(left: BorderSide(color: Colors.white.withValues(alpha: .18))) : null,
                          ),
                          child: Column(
                            children: [
                              Roll('$n', style: display(25)),
                              Text(label, style: text(14, color: C.pale)),
                            ],
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
      children: [
        Box(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
          onTap: () => open(const Brands()),
          child: Row(
            spacing: 14,
            children: [
              BrandMark(store.brand, size: 52),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Working as', style: text(14, color: C.soft)),
                    Text(store.brand.name, style: display(19, color: C.ink)),
                  ],
                ),
              ),
              const Tile('updown', Tint.mist),
            ],
          ),
        ),
        const SizedBox(height: 14),
        Box(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
          child: Column(
            children: [
              for (final (i, (icon, tint, label, n, page)) in [
                ('pen', Tint.yellow, 'Drafts', store.drafts.length, const Drafts() as Widget),
                ('brands', Tint.mist, 'Brands', store.brands.length, const Brands()),
                ('accounts', Tint.mint, 'Social accounts', store.mineAccounts.length, const Accounts()),
              ].indexed)
                Press(
                  onTap: () => open(page),
                  child: Container(
                    height: 66,
                    decoration: BoxDecoration(
                      border: i > 0 ? const Border(top: BorderSide(color: C.mist)) : null,
                    ),
                    child: Row(
                      spacing: 14,
                      children: [
                        Tile(icon, tint),
                        Expanded(
                          child: Text(label, style: text(16, weight: FontWeight.w600)),
                        ),
                        if (n > 0) Text('$n', style: text(15, color: C.soft)),
                        const Ic('next', color: C.soft),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        Btn('Log out', icon: 'out', wide: true, onTap: _out),
      ],
    ),
  );
}

/// The person's initials, in a ring that turns slowly.
class _Halo extends StatefulWidget {
  const _Halo(this.letters);
  final String letters;
  @override
  State<_Halo> createState() => _HaloState();
}

class _HaloState extends State<_Halo> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(seconds: 7));
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    Motion.calm(context) ? _c.stop() : _c.repeat();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: SizedBox.square(
      dimension: 92,
      child: Stack(
        alignment: Alignment.center,
        children: [
          RotationTransition(
            turns: _c,
            child: const DecoratedBox(
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: SweepGradient(
                  colors: [Colors.white, Color(0xFF7FC4FF), C.sun, Colors.white, Colors.white],
                  stops: [0, .27, .55, .82, 1],
                ),
              ),
              child: SizedBox.square(dimension: 92),
            ),
          ),
          Container(
            width: 82,
            height: 82,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: Colors.white,
              shape: BoxShape.circle,
              border: Border.all(color: C.blue, width: 4),
            ),
            child: Text(widget.letters, style: display(29, color: C.deep, height: 1)),
          ),
        ],
      ),
    ),
  );
}

/// The brands, each with some of its work. Pressing one works as it from then on.
class Brands extends StatelessWidget {
  const Brands({super.key});
  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) => PhonePage(title: 'Brands', children: [for (final b in store.brands) _one(b)]),
  );

  Widget _one(Brand b) {
    final its = store.posts.where((p) => p.brand == b.id).toList(), on = b.id == store.brand.id;
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Press(
        selected: on,
        onTap: () {
          store.change(() => store.current = b.id);
          goTab(home);
        },
        child: Container(
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(22), boxShadow: lift),
          foregroundDecoration: on
              ? BoxDecoration(
                  borderRadius: BorderRadius.circular(22),
                  border: Border.all(color: C.blue, width: 2.5),
                )
              : null,
          child: Column(
            children: [
              Container(
                height: 96,
                width: double.infinity,
                clipBehavior: Clip.hardEdge,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.centerLeft,
                    end: Alignment.bottomRight,
                    colors: [colorOf(b.colors[0]), colorOf(b.colors[1])],
                    stops: const [.45, 1],
                  ),
                ),
                child: OverflowBox(
                  maxWidth: double.infinity,
                  maxHeight: double.infinity,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    spacing: 10,
                    children: [
                      for (final (i, p) in its.reversed.take(4).indexed)
                        Transform.translate(
                          offset: Offset(0, i.isEven ? 10 : 24),
                          child: Transform.rotate(
                            angle: i.isEven ? -.07 : .07,
                            child: DesignView(p.design, brand: b, square: true, width: 76, radius: 14),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  spacing: 13,
                  children: [
                    BrandMark(b, size: 52),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(b.name, style: display(18, color: C.ink)),
                          Text(
                            its.isEmpty ? 'No posts yet' : '${its.length} post${its.length == 1 ? '' : 's'}',
                            style: text(14, color: C.soft),
                          ),
                        ],
                      ),
                    ),
                    if (on) const Tag('In use', icon: 'check'),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// The social accounts, by network, with a switch for the brand in use.
class Accounts extends StatefulWidget {
  const Accounts({super.key});
  @override
  State<Accounts> createState() => _AccountsState();
}

class _AccountsState extends State<Accounts> {
  String busy = '';

  void _turn(Account a, bool on) => store.change(() {
    final now = a.brands ?? store.brands.map((b) => b.id).toList();
    a.brands = on ? {...now, store.brand.id}.toList() : (now.toList()..remove(store.brand.id));
  });

  Future<void> _live(Account a) async {
    final yes = await sure(
      title: 'Send posts to ${a.name}?',
      body: Text(
        'Posts to ${networkName[a.net]} go to one place for now. From now on that is ${a.name}, also for posts that are already scheduled.',
        style: text(16, color: C.soft),
      ),
      yes: 'Send posts here',
    );
    if (!yes || !mounted) return;
    setState(() => busy = a.id);
    try {
      await sync.makeLive(a);
      say('Posts now go to ${a.name}');
    } catch (error) {
      oops(error);
    }
    if (mounted) setState(() => busy = '');
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: store,
    builder: (context, _) {
      final n = store.mineAccounts.length;
      return PhonePage(
        title: 'Accounts',
        children: [
          Box(
            padding: const EdgeInsets.all(14),
            child: Row(
              spacing: 13,
              children: [
                BrandMark(store.brand, size: 44),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(store.brand.name, style: text(16, weight: FontWeight.w600)),
                      Text(
                        n == 0 ? 'Uses no account yet' : 'Uses $n account${n == 1 ? '' : 's'}',
                        style: text(14.5, color: C.soft),
                      ),
                    ],
                  ),
                ),
                if (store.brands.length > 1) Btn('Switch', onTap: () => open(const Brands())),
              ],
            ),
          ),
          for (final net in networks) _group(net),
          const SizedBox(height: 14),
          Text(
            'To connect a new account, open Marketplace on the web for now. It shows here right after.',
            textAlign: TextAlign.center,
            style: text(14.5, color: C.soft),
          ),
        ],
      );
    },
  );

  Widget _group(String net) {
    final list = store.accounts.where((a) => a.net == net).toList();
    return Padding(
      padding: const EdgeInsets.only(top: 14),
      child: Box(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
        child: Column(
          children: [
            SizedBox(
              height: 58,
              child: Row(
                spacing: 12,
                children: [
                  NetIcon(net, size: 36),
                  Expanded(
                    child: Text(networkName[net]!, style: text(17, weight: FontWeight.w600)),
                  ),
                  if (list.isEmpty) Text('Not connected', style: text(14.5, color: C.soft)),
                ],
              ),
            ),
            for (final a in list)
              Container(
                padding: const EdgeInsets.symmetric(vertical: 10),
                decoration: const BoxDecoration(
                  border: Border(top: BorderSide(color: C.mist)),
                ),
                child: Row(
                  spacing: 12,
                  children: [
                    CircleAvatar(
                      radius: 21,
                      backgroundColor: C.mist,
                      child: Text(
                        initials(a.name.replaceFirst('@', '')),
                        style: text(15, color: C.deep, weight: FontWeight.w700),
                      ),
                    ),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        spacing: 4,
                        children: [
                          Text(
                            a.name,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: text(16, weight: FontWeight.w600, height: 1.3),
                          ),
                          if (a.live)
                            const Tag('Posts go here', icon: 'check', back: C.doneBack, ink: C.doneInk)
                          else if (a.real)
                            Btn('Send posts here', look: Look.quiet, busy: busy == a.id, onTap: () => _live(a))
                          else
                            Tag('Sample', back: Tint.yellow.back, ink: Tint.yellow.ink),
                        ],
                      ),
                    ),
                    Toggle(
                      label: 'Use ${a.name} for ${store.brand.name}',
                      on: a.serves(store.brand.id),
                      onChange: (to) => _turn(a, to),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}
