import 'package:flutter/material.dart';

/// Going from page to page. The five tabs lie side by side; other pages come in over them, under the bar at the bottom.
/// Pages with buttons of their own at the bottom (`foot`) take the place of the bar.
final nav = GlobalKey<NavigatorState>();
final tab = ValueNotifier(0);
final barHidden = ValueNotifier(false);
const home = 0, calendar = 1, create = 2, insights = 3, profile = 4;

/// Where the bar should go to: a number that is new with every press, so the same tab can be pressed again.
final wish = ValueNotifier<({int to, int n})>((to: 0, n: 0));

Future<T?> open<T>(Widget page, {bool foot = false}) => nav.currentState!.push<T>(
  MaterialPageRoute(
    settings: RouteSettings(name: foot ? 'foot' : 'page'),
    builder: (_) => page,
  ),
);
void back() => nav.currentState!.maybePop();

void goTab(int to) {
  nav.currentState?.popUntil((route) => route.isFirst);
  wish.value = (to: to, n: wish.value.n + 1);
}

class BarWatch extends NavigatorObserver {
  void _now(Route<dynamic>? top) =>
      WidgetsBinding.instance.addPostFrameCallback((_) => barHidden.value = top?.settings.name == 'foot');
  @override
  void didPush(Route<dynamic> route, Route<dynamic>? previousRoute) => _now(route);
  @override
  void didPop(Route<dynamic> route, Route<dynamic>? previousRoute) => _now(previousRoute);
  @override
  void didRemove(Route<dynamic> route, Route<dynamic>? previousRoute) => _now(previousRoute);
  @override
  void didReplace({Route<dynamic>? newRoute, Route<dynamic>? oldRoute}) => _now(newRoute);
}

/// The picture of a post grows into the page about it: only the one that was pressed, as the same post is in several places.
final pressedArt = ValueNotifier('');

class Art extends StatelessWidget {
  const Art({super.key, required this.place, required this.child});
  final String place;
  final Widget child;
  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: pressedArt,
    builder: (_, pressed, _) =>
        pressed == place ? Hero(tag: 'art', transitionOnUserGestures: true, child: child) : child,
  );
}
