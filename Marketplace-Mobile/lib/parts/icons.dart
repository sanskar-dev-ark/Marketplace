import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../data/models.dart';
import '../design/svg.dart';

final _kept = <String, ui.Picture>{};

class _Painter extends CustomPainter {
  _Painter(this.picture, this.box);
  final ui.Picture picture;
  final double box;
  @override
  void paint(Canvas canvas, Size size) => canvas
    ..scale(size.width / box)
    ..drawPicture(picture);
  @override
  bool shouldRepaint(_Painter old) => old.picture != picture;
}

/// One of the app's line icons. It takes the colour of the text around it unless one is given.
class Ic extends StatelessWidget {
  const Ic(this.name, {super.key, this.size = 20, this.bold = false, this.color});
  final String name;
  final double size;
  final bool bold;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final color = this.color ?? DefaultTextStyle.of(context).style.color ?? Colors.black,
        small = name == 'up' || name == 'down';
    final picture = _kept.putIfAbsent(
      '$name $bold ${color.toARGB32()}',
      () => record(
        '<g fill="none" stroke="currentColor" stroke-width="${bold ? 2.2 : 1.8}" stroke-linecap="round" stroke-linejoin="round">${_icons[name]}</g>',
        current: color,
      ),
    );
    return ExcludeSemantics(
      child: CustomPaint(size: Size.square(size), painter: _Painter(picture, small ? 12 : 24)),
    );
  }
}

/// The sign of a social network.
class NetIcon extends StatelessWidget {
  const NetIcon(this.net, {super.key, this.size = 22});
  final String net;
  final double size;
  @override
  Widget build(BuildContext context) => Semantics(
    label: networkName[net],
    child: CustomPaint(
      size: Size.square(size),
      painter: _Painter(_kept.putIfAbsent('net $net', () => record(_nets[net]!)), 24),
    ),
  );
}

class Nets extends StatelessWidget {
  const Nets(this.nets, {super.key, this.size = 22});
  final List<String> nets;
  final double size;
  @override
  Widget build(BuildContext context) =>
      Wrap(spacing: 4, runSpacing: 4, children: [for (final n in nets) NetIcon(n, size: size)]);
}

const _nets = {
  'fb': '<rect width="24" height="24" rx="7" fill="#1877F2"/><path d="M13.2 20v-7h2.5l.4-3h-2.900V8.200c0-.9.3-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff"/>',
  'ig': '<rect width="24" height="24" rx="7" fill="#D62976"/><g fill="none" stroke="#fff" stroke-width="1.8"><rect x="5.5" y="5.5" width="13" height="13" rx="4"/><circle cx="12" cy="12" r="3"/><circle cx="15.7" cy="8.3" r="1" fill="#fff" stroke="none"/></g>',
  'li': '<rect width="24" height="24" rx="7" fill="#0A66C2"/><text x="12" y="17" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Geist">in</text>',
  'g': '<rect x=".5" y=".5" width="23" height="23" rx="6.5" fill="#fff" stroke="#DADCE0"/><g transform="translate(4 4) scale(.6667)"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></g>',
};

const _icons = {
  'home': '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  'calendar': '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  'comments': '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  'results': '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  'accounts': '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4"/>',
  'profile': '<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.400 3.700-7 8-7s7.400 2.600 8 7"/>',
  'team': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>',
  'brands': '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>',
  'templates': '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  'settings': '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  'plus': '<path d="M12 5v14M5 12h14"/>',
  'out': '<path d="M14 4H6v16h8M11 12h9M17 8.500l3.500 3.500-3.500 3.500"/>',
  'updown': '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>',
  'bell': '<path d="M10 20.500a2.200 2.200 0 0 0 4 0M12 3v1.500M5.500 17.500h13c-1.300-1.500-1.700-3-1.700-6.200C16.800 7.300 15 4.500 12 4.500s-4.800 2.800-4.800 6.800c0 3.200-.4 4.700-1.700 6.200z"/>',
  'back': '<path d="m15 5-7 7 7 7"/>',
  'next': '<path d="m9 5 7 7-7 7"/>',
  'upload': '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  'lock': '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  'pen': '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
  'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  'close': '<path d="M6 6l12 12M18 6 6 18"/>',
  'warn': '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.1"/>',
  'star': '<path d="M12 4l2.5 5.2 5.5.8-4 4 1 5.700-5-2.700-5 2.700 1-5.700-4-4 5.500-.8z"/>',
  'send': '<path d="M21 3 3 10.500l7 3.500 3.500 7zM21 3 10 14"/>',
  'music': '<path d="M9 18V6l11-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
  'wand': '<path d="M4 20 15 9M14 4v3M12.500 5.500h3M19 9v3M17.500 10.500h3M19 3v2M18 4h2"/>',
  'image': '<rect x="3" y="4" width="18" height="16" rx="2.500"/><circle cx="9" cy="10" r="1.800"/><path d="M4 18l5-4 3 2 4-4 5 4"/>',
  'trash': '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  'left': '<path d="M4 6h16M4 12h10M4 18h13"/>',
  'middle': '<path d="M4 6h16M7 12h10M5.500 18h13"/>',
  'right': '<path d="M4 6h16M10 12h10M7 18h13"/>',
  'undo': '<path d="M4 9h11a5 5 0 0 1 0 10h-4M8 5 4 9l4 4"/>',
  'redo': '<path d="M20 9H9a5 5 0 0 0 0 10h4M16 5l4 4-4 4"/>',
  'up': '<path d="M3 9l6-6M4 3h5v5"/>',
  'down': '<path d="M3 3l6 6M9 4v5H4"/>',
  'heart': '<path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z"/>',
  'film': '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>',
  'mic': '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  'info': '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.01"/>',
  'turn': '<path d="M19 12a7 7 0 1 1-2.2-5.100M19 4v4h-4"/>',
  'parts': '<rect x="4" y="4" width="7" height="7" rx="1.500"/><circle cx="16.500" cy="16.500" r="3.500"/><path d="M14 7.500h6M7.500 14v6"/>',
  'crop': '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 10h16M12 10v10"/>',
  'type': '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
  'drop': '<path d="M12 3.500c3.500 4 6 7 6 10.200a6 6 0 0 1-12 0C6 10.500 8.500 7.500 12 3.500z"/>',
  'tag': '<path d="M4 4h8l8 8-8 8-8-8zM8.500 8.500v.1"/>',
  'play': '<path d="M8 5l11 7-11 7z"/>',
  'pause': '<path d="M8 5v14M16 5v14"/>',
  'more': '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
  'eye': '<path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  'layers': '<path d="m12 4 9 5-9 5-9-5zM3.500 14l8.500 4.700 8.500-4.700"/>',
  'copy': '<rect x="9" y="9" width="11" height="11" rx="2.500"/><path d="M15 9V6.500A2.500 2.500 0 0 0 12.500 4h-6A2.500 2.500 0 0 0 4 6.500v6A2.500 2.500 0 0 0 6.500 15H9"/>',
  'search': '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  'check': '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
};
