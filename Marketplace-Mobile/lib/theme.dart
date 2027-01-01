import 'package:flutter/cupertino.dart' show CupertinoPageTransitionsBuilder;
import 'package:flutter/material.dart';

/// The app's colours, letters and movements, the same as in the phone view of the web app (src/phone.css).
abstract final class C {
  static const blue = Color(0xFF2152F3), deep = Color(0xFF1237C4), night = Color(0xFF0B1F6B);
  static const ice = Color(0xFFF1F5FF), mist = Color(0xFFE3EBFF), pale = Color(0xFFDCE6FF);
  static const sun = Color(0xFFFFD23F), ink = Color(0xFF0D1533), soft = Color(0xFF55607E);
  static const line = Color(0xFFD5DFFA), field = Color(0xFFB9C6EA), sky = Color(0xFF7FA6FF);
  static const bad = Color(0xFFB42318), badBack = Color(0xFFFEECEA), good = Color(0xFF067A52);
  static const doneBack = Color(0xFFDDF7E9), doneInk = Color(0xFF0B6B43), link = Color(0xFF1B43C9);
}

/// The tints behind the icons of shortcuts and menus: [back, icon].
enum Tint {
  blue(C.blue, Colors.white),
  mist(C.pale, C.deep),
  yellow(Color(0xFFFFE99A), Color(0xFF5C4300)),
  pink(Color(0xFFFFD9DF), Color(0xFF9C1238)),
  mint(Color(0xFFC9F2EA), Color(0xFF0A5A4C));

  const Tint(this.back, this.ink);
  final Color back, ink;
}

abstract final class Motion {
  static const spring = Cubic(.3, 1.45, .5, 1), glide = Cubic(.2, .85, .25, 1), page = Cubic(.2, .9, .25, 1);

  /// The person asked their phone for less movement.
  static bool calm(BuildContext context) => MediaQuery.disableAnimationsOf(context);
}

const lift = [
  BoxShadow(color: Color(0x0F1237C4), offset: Offset(0, 1), blurRadius: 2),
  BoxShadow(color: Color(0x2E1237C4), offset: Offset(0, 8), blurRadius: 20, spreadRadius: -9),
];

/// Headings and large numbers.
TextStyle display(double size, {Color? color, FontWeight weight = FontWeight.w700, double height = 1.2}) => TextStyle(
  fontFamily: 'Bricolage Grotesque',
  fontSize: size,
  fontWeight: weight,
  height: height,
  letterSpacing: size * -.028,
  color: color,
);
TextStyle text(double size, {Color? color, FontWeight weight = FontWeight.w400, double height = 1.4}) =>
    TextStyle(fontFamily: 'Geist', fontSize: size, fontWeight: weight, height: height, color: color);

ThemeData theme() => ThemeData(
  useMaterial3: true,
  fontFamily: 'Geist',
  colorScheme: ColorScheme.fromSeed(seedColor: C.blue, primary: C.blue, surface: C.ice, onSurface: C.ink),
  scaffoldBackgroundColor: C.ice,
  splashFactory: NoSplash.splashFactory,
  highlightColor: Colors.transparent,
  textTheme: const TextTheme(bodyMedium: TextStyle(fontSize: 16, height: 1.4, color: C.ink)).apply(fontFamily: 'Geist'),
  // A page opened from another comes in from the right on every phone, and a swipe from the edge takes it back.
  pageTransitionsTheme: const PageTransitionsTheme(
    builders: {
      TargetPlatform.android: CupertinoPageTransitionsBuilder(),
      TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
    },
  ),
  textSelectionTheme: const TextSelectionThemeData(cursorColor: C.blue, selectionHandleColor: C.blue),
);
