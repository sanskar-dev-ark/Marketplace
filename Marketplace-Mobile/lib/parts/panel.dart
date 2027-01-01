import 'dart:async';

import 'package:flutter/material.dart';

import '../theme.dart';
import 'icons.dart';
import 'pieces.dart';

final root = GlobalKey<NavigatorState>();

/// A panel that comes up from the bottom, and can be pulled down again.
Future<T?> panel<T>({required String title, required Widget Function(BuildContext) builder}) => showModalBottomSheet<T>(
  context: root.currentContext!,
  isScrollControlled: true,
  backgroundColor: Colors.transparent,
  barrierColor: const Color(0x73101114),
  sheetAnimationStyle: const AnimationStyle(
    duration: Duration(milliseconds: 420),
    curve: Motion.page,
    reverseDuration: Duration(milliseconds: 240),
  ),
  builder: (context) => Container(
    constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * .88),
    padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
    decoration: const BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.vertical(top: Radius.circular(26)),
    ),
    child: SingleChildScrollView(
      padding: EdgeInsets.fromLTRB(20, 10, 20, 20 + MediaQuery.paddingOf(context).bottom),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Center(
            child: Container(
              width: 44,
              height: 5,
              decoration: BoxDecoration(color: const Color(0xFFC3CEEE), borderRadius: BorderRadius.circular(9)),
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: Text(title, style: display(20, color: C.ink)),
              ),
              Btn.icon('Close', icon: 'close', look: Look.quiet, onTap: () => Navigator.pop(context)),
            ],
          ),
          const SizedBox(height: 10),
          builder(context),
        ],
      ),
    ),
  ),
);

/// Asks before something that matters. Gives true only for a clear yes.
Future<bool> sure({
  required String title,
  required Widget body,
  required String yes,
  String? icon,
  bool bad = false,
}) async =>
    await panel<bool>(
      title: title,
      builder: (context) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          body,
          const SizedBox(height: 20),
          Btn(
            yes,
            icon: icon,
            look: bad ? Look.danger : Look.main,
            wide: true,
            tall: 50,
            onTap: () => Navigator.pop(context, true),
          ),
          const SizedBox(height: 8),
          Btn('Cancel', wide: true, look: Look.quiet, onTap: () => Navigator.pop(context, false)),
        ],
      ),
    ) ??
    false;

/* ---------- short messages ---------- */
typedef Toast = ({String text, bool bad, String? action, VoidCallback? go});
final _toast = ValueNotifier<Toast?>(null);
Timer? _timer;

/// A short message at the bottom, with at most one thing to press.
void say(String text, {bool bad = false, String? action, VoidCallback? go}) {
  _timer?.cancel();
  _toast.value = (text: text, bad: bad, action: action, go: go);
  _timer = Timer(Duration(milliseconds: action != null || bad ? 7000 : 3500), () => _toast.value = null);
}

class Toasts extends StatelessWidget {
  const Toasts({super.key});
  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: _toast,
    builder: (context, now, _) => AnimatedSwitcher(
      duration: const Duration(milliseconds: 220),
      transitionBuilder: (child, t) => FadeTransition(
        opacity: t,
        child: SlideTransition(
          position: Tween(begin: const Offset(0, .3), end: Offset.zero).animate(t),
          child: child,
        ),
      ),
      child: now == null
          ? const SizedBox.shrink()
          : Semantics(
              key: ValueKey(now),
              liveRegion: true,
              child: Container(
                constraints: const BoxConstraints(minHeight: 50, maxWidth: 560),
                margin: const EdgeInsets.symmetric(horizontal: 16),
                padding: const EdgeInsets.fromLTRB(16, 4, 4, 4),
                decoration: BoxDecoration(
                  color: now.bad ? const Color(0xFFC2280F) : C.good,
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: const [
                    BoxShadow(color: Color(0x80101114), offset: Offset(0, 12), blurRadius: 28, spreadRadius: -10),
                  ],
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  spacing: 10,
                  children: [
                    Ic(now.bad ? 'warn' : 'check', size: 19, bold: true, color: Colors.white),
                    Flexible(
                      child: Text(
                        now.text,
                        style: text(15, color: Colors.white, weight: FontWeight.w500, height: 1.3),
                      ),
                    ),
                    if (now.action != null)
                      Press(
                        onTap: () {
                          _toast.value = null;
                          now.go?.call();
                        },
                        child: Container(
                          constraints: const BoxConstraints(minHeight: 44),
                          padding: const EdgeInsets.symmetric(horizontal: 12),
                          alignment: Alignment.center,
                          child: Text(
                            now.action!,
                            style: text(
                              15,
                              color: Colors.white,
                              weight: FontWeight.w600,
                            ).copyWith(decoration: TextDecoration.underline, decorationColor: Colors.white),
                          ),
                        ),
                      )
                    else
                      const SizedBox(width: 4),
                  ],
                ),
              ),
            ),
    ),
  );
}
