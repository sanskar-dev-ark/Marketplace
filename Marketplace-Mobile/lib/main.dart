import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'data/store.dart';
import 'data/sync.dart';
import 'design/draw.dart';
import 'nav.dart';
import 'parts/panel.dart';
import 'parts/tab_bar.dart';
import 'screens/calendar.dart';
import 'screens/create.dart';
import 'screens/home.dart';
import 'screens/insights.dart';
import 'screens/profile.dart';
import 'screens/welcome.dart';
import 'theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  await loadArtwork();
  await store.start();
  runApp(const App());
}

class App extends StatelessWidget {
  const App({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Marketplace',
    debugShowCheckedModeBanner: false,
    theme: theme(),
    navigatorKey: root,
    // Very large letters would break the pages; up to this size they fit.
    builder: (context, child) => MediaQuery.withClampedTextScaling(
      maxScaleFactor: 1.35,
      child: Stack(
        children: [
          child!,
          ValueListenableBuilder(
            valueListenable: barHidden,
            builder: (context, hidden, _) => Positioned(
              left: 0,
              right: 0,
              bottom: MediaQuery.viewInsetsOf(context).bottom + MediaQuery.paddingOf(context).bottom + 92,
              child: const Center(
                child: Material(type: MaterialType.transparency, child: Toasts()),
              ),
            ),
          ),
        ],
      ),
    ),
    home: ListenableBuilder(listenable: store, builder: (_, _) => store.signedIn ? const Shell() : const Welcome()),
  );
}

/// The app itself: the tabs side by side, the pages over them, and the bar at the bottom.
class Shell extends StatefulWidget {
  const Shell({super.key});
  @override
  State<Shell> createState() => _ShellState();
}

class _ShellState extends State<Shell> with WidgetsBindingObserver {
  final _pages = PageController(), _heroes = HeroController(), _watch = BarWatch();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    // After this frame: the pages that listen are still being built.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      tab.value = home;
      barHidden.value = false;
    });
    wish.addListener(_go);
    sync.look();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    wish.removeListener(_go);
    sync.rest();
    _pages.dispose();
    _heroes.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) sync.look();
    if (state == AppLifecycleState.paused) {
      sync.rest();
      store.keep();
    }
  }

  /// The bar is carrying the page past other tabs: it stays on the one that was pressed.
  bool _carried = false;

  Future<void> _go() async {
    final to = wish.value.to;
    if (to == tab.value || !_pages.hasClients) return;
    FocusManager.instance.primaryFocus?.unfocus();
    tab.value = to;
    if (Motion.calm(context)) return _pages.jumpToPage(to);
    _carried = true;
    await _pages.animateToPage(to, duration: const Duration(milliseconds: 380), curve: Motion.page);
    _carried = false;
  }

  @override
  Widget build(BuildContext context) => Material(
    color: C.ice,
    child: Stack(
      children: [
        // The phone's own way back closes the page on top before it leaves the app.
        NavigatorPopHandler(
          onPopWithResult: (_) => nav.currentState?.maybePop(),
          child: HeroControllerScope(
            controller: _heroes,
            child: Navigator(
              key: nav,
              observers: [_watch],
              onGenerateRoute: (_) => MaterialPageRoute(
                settings: const RouteSettings(name: 'page'),
                builder: (_) => _tabs(),
              ),
            ),
          ),
        ),
        ValueListenableBuilder(
          valueListenable: barHidden,
          builder: (context, hidden, _) {
            final off = hidden || MediaQuery.viewInsetsOf(context).bottom > 0;
            return AnimatedPositioned(
              duration: Duration(milliseconds: Motion.calm(context) ? 0 : 300),
              curve: Motion.page,
              left: 12,
              right: 12,
              bottom: off ? -140 : (MediaQuery.paddingOf(context).bottom > 20 ? 24 : 12),
              child: ExcludeSemantics(excluding: off, child: const TabBar2()),
            );
          },
        ),
      ],
    ),
  );

  Widget _tabs() => PageView(
    controller: _pages,
    onPageChanged: (to) {
      if (!_carried) tab.value = to;
      FocusManager.instance.primaryFocus?.unfocus();
    },
    children: [
      for (final (i, page) in const [Home(), CalendarPage(), CreatePage(), InsightsPage(), ProfilePage()].indexed)
        _Kept(i, page),
    ],
  );
}

/// A tab that stays as it was left, and rests while another one is in view.
class _Kept extends StatefulWidget {
  const _Kept(this.at, this.page);
  final int at;
  final Widget page;
  @override
  State<_Kept> createState() => _KeptState();
}

class _KeptState extends State<_Kept> with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;
  @override
  Widget build(BuildContext context) {
    super.build(context);
    return ValueListenableBuilder(
      valueListenable: tab,
      builder: (_, now, child) => TickerMode(enabled: now == widget.at, child: child!),
      child: widget.page,
    );
  }
}
