import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../data/models.dart';
import '../data/store.dart';
import '../design/draw.dart';
import '../design/images.dart';
import '../design/svg.dart';
import '../theme.dart';
import 'icons.dart';

/// Something to press: it gives way under the finger and springs back.
class Press extends StatefulWidget {
  const Press({super.key, required this.child, this.onTap, this.label, this.scale = .965, this.selected});
  final Widget child;
  final VoidCallback? onTap;

  /// What a screen reader says, where the words inside do not say it.
  final String? label;
  final double scale;
  final bool? selected;
  @override
  State<Press> createState() => _PressState();
}

class _PressState extends State<Press> {
  bool down = false;
  void _set(bool to) => setState(() => down = to);
  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    enabled: widget.onTap != null,
    label: widget.label,
    selected: widget.selected,
    excludeSemantics: widget.label != null,
    onTap: widget.label != null ? widget.onTap : null,
    child: GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: widget.onTap,
      onTapDown: widget.onTap == null ? null : (_) => _set(true),
      onTapUp: widget.onTap == null ? null : (_) => _set(false),
      onTapCancel: widget.onTap == null ? null : () => _set(false),
      child: AnimatedScale(
        scale: down && !Motion.calm(context) ? widget.scale : 1,
        duration: Duration(milliseconds: down ? 90 : 260),
        curve: down ? Curves.easeOut : Motion.spring,
        child: widget.child,
      ),
    ),
  );
}

enum Look { plain, main, white, glass, dark, quiet, quietOnSky, danger }

class Btn extends StatelessWidget {
  const Btn(
    this.text, {
    super.key,
    this.icon,
    this.onTap,
    this.look = Look.plain,
    this.wide = false,
    this.busy = false,
    this.tall = 46,
  });

  /// A square button with an icon only; `text` is for screen readers.
  const Btn.icon(this.text, {super.key, required this.icon, this.onTap, this.look = Look.plain})
    : wide = null,
      busy = false,
      tall = 44;
  final String text;
  final String? icon;
  final VoidCallback? onTap;
  final Look look;
  final bool? wide;
  final bool busy;
  final double tall;

  @override
  Widget build(BuildContext context) {
    final ink = switch (look) {
      Look.main || Look.dark || Look.glass || Look.quietOnSky => Colors.white,
      Look.white => C.blue,
      Look.quiet => C.link,
      Look.danger => C.bad,
      Look.plain => C.ink,
    };
    final only = wide == null, on = onTap != null && !busy;
    return Press(
      onTap: on ? onTap : null,
      label: text,
      child: AnimatedOpacity(
        duration: const Duration(milliseconds: 150),
        opacity: on ? 1 : .5,
        child: Container(
          constraints: BoxConstraints(minHeight: tall, minWidth: 44),
          width: only ? 44 : (wide! ? double.infinity : null),
          padding: EdgeInsets.symmetric(horizontal: only ? 0 : (look == Look.quiet ? 6 : 16)),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            color: switch (look) {
              Look.plain || Look.white || Look.danger => Colors.white,
              Look.dark => C.night,
              Look.glass => Colors.white.withValues(alpha: .16),
              _ => null,
            },
            gradient: look == Look.main
                ? const LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [Color(0xFF3A69FF), C.blue],
                  )
                : null,
            border: look == Look.plain || look == Look.danger ? Border.all(color: C.line) : null,
            boxShadow: look == Look.main && on
                ? const [BoxShadow(color: Color(0x802152F3), offset: Offset(0, 8), blurRadius: 16, spreadRadius: -7)]
                : null,
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            spacing: 7,
            children: [
              if (busy)
                SizedBox.square(dimension: 17, child: CircularProgressIndicator(strokeWidth: 2.2, color: ink))
              else if (icon != null)
                Ic(icon!, size: only ? 21 : 18, bold: only || look == Look.main, color: ink),
              if (!only)
                Flexible(
                  child: Text(
                    text,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontWeight: FontWeight.w600, fontSize: 15.5, height: 1.2, color: ink),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// A white card. With `onTap` the whole card can be pressed.
class Box extends StatelessWidget {
  const Box({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.onTap,
    this.radius = 22,
    this.label,
  });
  final Widget child;
  final EdgeInsets padding;
  final VoidCallback? onTap;
  final double radius;
  final String? label;
  @override
  Widget build(BuildContext context) {
    final box = Container(
      width: double.infinity,
      padding: padding,
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(radius), boxShadow: lift),
      child: child,
    );
    return onTap == null ? box : Press(onTap: onTap, label: label, child: box);
  }
}

/// A heading with, at most, one thing to press beside it.
class Head extends StatelessWidget {
  const Head(this.title, {super.key, this.note, this.action, this.onTap, this.top = 24});
  final String title;
  final String? note, action;
  final VoidCallback? onTap;
  final double top;
  @override
  Widget build(BuildContext context) => Padding(
    padding: EdgeInsets.only(top: top, bottom: 4),
    child: ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 44),
      child: Row(
        spacing: 12,
        children: [
          Expanded(
            child: Wrap(
              spacing: 8,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                Semantics(
                  header: true,
                  child: Text(title, style: display(20, color: C.ink)),
                ),
                if (note != null) Text(note!, style: text(14, color: C.soft)),
              ],
            ),
          ),
          if (action != null)
            Press(
              onTap: onTap,
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 11),
                child: Text(
                  action!,
                  style: text(15, color: C.link, weight: FontWeight.w500),
                ),
              ),
            ),
        ],
      ),
    ),
  );
}

/// The square behind an icon.
class Tile extends StatelessWidget {
  const Tile(this.icon, this.tint, {super.key, this.size = 42});
  final String icon;
  final Tint tint;
  final double size;
  @override
  Widget build(BuildContext context) => Container(
    width: size,
    height: size,
    alignment: Alignment.center,
    decoration: BoxDecoration(color: tint.back, borderRadius: BorderRadius.circular(size * .36)),
    child: Ic(icon, size: size > 50 ? 25 : 21, color: tint.ink),
  );
}

/// One choice out of a few: the white piece slides to what is pressed. `onSky` is for the blue at the top of a page.
class Seg<T> extends StatelessWidget {
  const Seg({super.key, required this.value, required this.options, required this.onChange, this.onSky = false});
  final T value;
  final List<(T, String)> options;
  final ValueChanged<T> onChange;
  final bool onSky;
  @override
  Widget build(BuildContext context) {
    final at = options.indexWhere((o) => o.$1 == value).clamp(0, options.length - 1);
    return Container(
      height: 50,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: onSky ? const Color(0x61091E78) : C.mist,
        borderRadius: BorderRadius.circular(17),
      ),
      child: Stack(
        children: [
          AnimatedAlign(
            duration: Motion.calm(context) ? Duration.zero : const Duration(milliseconds: 380),
            curve: Motion.spring,
            alignment: Alignment(options.length < 2 ? 0 : at / (options.length - 1) * 2 - 1, 0),
            child: FractionallySizedBox(
              widthFactor: 1 / options.length,
              heightFactor: 1,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(13),
                  boxShadow: const [
                    BoxShadow(color: Color(0x401237C4), offset: Offset(0, 4), blurRadius: 10, spreadRadius: -4),
                  ],
                ),
              ),
            ),
          ),
          Row(
            children: [
              for (final (v, name) in options)
                Expanded(
                  child: Semantics(
                    button: true,
                    selected: v == value,
                    child: GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: () {
                        if (v == value) return;
                        HapticFeedback.selectionClick();
                        onChange(v);
                      },
                      child: Center(
                        child: AnimatedDefaultTextStyle(
                          duration: const Duration(milliseconds: 200),
                          style: TextStyle(
                            fontFamily: 'Geist',
                            fontSize: 14.5,
                            fontWeight: FontWeight.w600,
                            color: v == value ? C.blue : (onSky ? Colors.white : const Color(0xFF43507A)),
                          ),
                          child: Text(name, maxLines: 1),
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }
}

/// Choices of different widths, in a row that scrolls sideways.
class Chips<T> extends StatelessWidget {
  const Chips({super.key, required this.value, required this.options, required this.onChange, this.inset = 20});
  final T value;
  final List<(T, String)> options;
  final ValueChanged<T> onChange;
  final double inset;
  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    scrollDirection: Axis.horizontal,
    clipBehavior: Clip.none,
    padding: EdgeInsets.symmetric(horizontal: inset),
    child: Row(
      spacing: 8,
      children: [
        for (final (v, name) in options)
          Press(
            selected: v == value,
            onTap: () => onChange(v),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              constraints: const BoxConstraints(minHeight: 44),
              padding: const EdgeInsets.symmetric(horizontal: 16),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: v == value ? C.blue : Colors.white,
                borderRadius: BorderRadius.circular(99),
                boxShadow: lift,
              ),
              child: Text(
                name,
                style: text(14.5, weight: FontWeight.w600, color: v == value ? Colors.white : C.ink),
              ),
            ),
          ),
      ],
    ),
  );
}

class Toggle extends StatelessWidget {
  const Toggle({super.key, required this.on, required this.onChange, required this.label});
  final bool on;
  final ValueChanged<bool>? onChange;
  final String label;
  @override
  Widget build(BuildContext context) => Semantics(
    toggled: on,
    label: label,
    child: GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onChange == null
          ? null
          : () {
              HapticFeedback.selectionClick();
              onChange!(!on);
            },
      child: SizedBox(
        height: 44,
        width: 52,
        child: Center(
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            width: 50,
            height: 30,
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: on ? C.blue : const Color(0xFF7A849F),
              borderRadius: BorderRadius.circular(99),
            ),
            child: AnimatedAlign(
              duration: const Duration(milliseconds: 300),
              curve: Motion.spring,
              alignment: on ? Alignment.centerRight : Alignment.centerLeft,
              child: const DecoratedBox(
                decoration: BoxDecoration(color: Colors.white, shape: BoxShape.circle),
                child: SizedBox.square(dimension: 22),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

class Tag extends StatelessWidget {
  const Tag(this.words, {super.key, this.icon, this.back = C.mist, this.ink = C.link});
  Tag.status(Status s, {super.key})
    : words = s.label,
      icon = switch (s) {
        Status.sched => 'clock',
        Status.now => 'send',
        Status.draft => 'pen',
        Status.err => 'close',
        Status.done => 'check',
      },
      back = s == Status.done
          ? C.doneBack
          : s == Status.err
          ? C.badBack
          : C.mist,
      ink = s == Status.done
          ? C.doneInk
          : s == Status.err
          ? C.bad
          : C.link;
  final String words;
  final String? icon;
  final Color back, ink;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.fromLTRB(9, 4, 11, 4),
    decoration: BoxDecoration(color: back, borderRadius: BorderRadius.circular(99)),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      spacing: 5,
      children: [
        if (icon != null) Ic(icon!, size: 13, bold: true, color: ink),
        Flexible(
          child: Text(
            words,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: text(13, color: ink, weight: FontWeight.w500, height: 1.3),
          ),
        ),
      ],
    ),
  );
}

/// A brand's logo, or its first letters on its main colour until there is one.
class BrandMark extends StatelessWidget {
  const BrandMark(this.brand, {super.key, this.size = 40, this.ring = false});
  final Brand brand;
  final double size;
  final bool ring;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: pictures,
    builder: (_, _) {
      final logo = pictures.now(brand.logo);
      return Container(
        width: size,
        height: size,
        alignment: Alignment.center,
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          color: logo != null ? Colors.white : colorOf(brand.colors[0]),
          borderRadius: BorderRadius.circular(size * .24),
          border: ring
              ? Border.all(
                  color: Colors.white.withValues(alpha: .75),
                  width: 2,
                  strokeAlign: BorderSide.strokeAlignOutside,
                )
              : null,
        ),
        child: logo != null
            ? RawImage(image: logo, fit: BoxFit.contain)
            : Text(
                initials(brand.name),
                style: TextStyle(
                  fontFamily: brand.font == 'serif' ? 'Instrument Serif' : 'Geist',
                  fontSize: size * .53,
                  height: 1.1,
                  color: colorOf(inkOn(brand.colors[0])),
                ),
              ),
      );
    },
  );
}

class Field extends StatelessWidget {
  const Field({
    super.key,
    required this.controller,
    this.label,
    this.hint,
    this.lines = 1,
    this.keyboard,
    this.onChanged,
    this.max,
    this.onDone,
    this.spaced = false,
  });
  final TextEditingController controller;
  final String? label, hint;
  final int lines;
  final int? max;
  final TextInputType? keyboard;
  final ValueChanged<String>? onChanged;
  final VoidCallback? onDone;
  final bool spaced;
  @override
  Widget build(BuildContext context) {
    OutlineInputBorder edge(Color color, double width) => OutlineInputBorder(
      borderRadius: BorderRadius.circular(16),
      borderSide: BorderSide(color: color, width: width),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (label != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: ExcludeSemantics(
              child: Text(label!, style: text(16, weight: FontWeight.w600)),
            ),
          ),
        Semantics(
          label: label,
          child: TextField(
            controller: controller,
            minLines: lines,
            maxLines: lines == 1 ? 1 : lines + 3,
            keyboardType: keyboard,
            onChanged: onChanged,
            onSubmitted: onDone == null ? null : (_) => onDone!(),
            inputFormatters: [if (max != null) LengthLimitingTextInputFormatter(max)],
            style: TextStyle(fontSize: 16, height: 1.4, color: C.ink, letterSpacing: spaced ? 5 : null),
            decoration: InputDecoration(
              hintText: hint,
              hintStyle: const TextStyle(color: Color(0xFF626B85), letterSpacing: 0),
              isDense: true,
              filled: true,
              fillColor: Colors.white,
              contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
              enabledBorder: edge(C.field, 1.5),
              focusedBorder: edge(C.blue, 2),
            ),
          ),
        ),
      ],
    );
  }
}

/// A thin line that fills up to a part of its width when it first shows.
class Track extends StatelessWidget {
  const Track(this.part, {super.key, this.height = 6});
  final double part, height;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder(
    tween: Tween<double>(begin: Motion.calm(context) ? part : 0, end: part.clamp(0, 1)),
    duration: const Duration(milliseconds: 900),
    curve: Motion.glide,
    builder: (_, now, _) => Container(
      height: height,
      alignment: Alignment.centerLeft,
      decoration: BoxDecoration(color: C.mist, borderRadius: BorderRadius.circular(9)),
      child: FractionallySizedBox(
        widthFactor: now,
        heightFactor: 1,
        child: DecoratedBox(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(9),
            gradient: const LinearGradient(colors: [C.sky, C.blue]),
          ),
        ),
      ),
    ),
  );
}

/// Nothing to show here, in words.
class None extends StatelessWidget {
  const None(this.words, {super.key, this.icon});
  final String words;
  final String? icon;
  @override
  Widget build(BuildContext context) => Box(
    padding: const EdgeInsets.symmetric(vertical: 34, horizontal: 24),
    child: Column(
      spacing: 8,
      children: [
        if (icon != null) Ic(icon!, size: 34, bold: true, color: C.blue),
        Text(
          words,
          textAlign: TextAlign.center,
          style: text(16, color: C.soft),
        ),
      ],
    ),
  );
}
