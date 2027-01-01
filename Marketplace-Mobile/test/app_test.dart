import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:marketplace_mobile/data/actions.dart';
import 'package:marketplace_mobile/data/create.dart';
import 'package:marketplace_mobile/data/days.dart';
import 'package:marketplace_mobile/data/insights.dart';
import 'package:marketplace_mobile/data/models.dart';
import 'package:marketplace_mobile/data/store.dart';
import 'package:marketplace_mobile/design/draw.dart';
import 'package:marketplace_mobile/design/svg.dart';
import 'package:marketplace_mobile/main.dart';
import 'package:marketplace_mobile/nav.dart';
import 'package:marketplace_mobile/screens/calendar.dart';
import 'package:marketplace_mobile/screens/comments.dart';
import 'package:marketplace_mobile/screens/composer.dart';
import 'package:marketplace_mobile/screens/post.dart';
import 'package:marketplace_mobile/screens/profile.dart';
import 'package:marketplace_mobile/screens/publish.dart';

Future<void> _fonts() async {
  final yaml = File('pubspec.yaml').readAsStringSync();
  for (final part in yaml.split('- family: ').skip(1)) {
    final loader = FontLoader(part.split('\n').first.trim());
    for (final m in RegExp(r'asset: (\S+)').allMatches(part)) {
      loader.addFont(rootBundle.load(m[1]!));
    }
    await loader.load();
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    await _fonts();
    await loadArtwork();
  });
  setUp(() => store.startOver());

  test('a description becomes a headline and a second line', () {
    final a = wordsOf('An open mic night this Friday from 7, with a big headline');
    expect((a.h, a.sub, a.pic), ('Open mic night', 'This Friday from 7', 'mic'));
    expect(wordsOf('We are hiring. Join our team').h, 'We are hiring');
    expect(wordsOf('').h, 'New this week');
  });

  test('every template and layout can be drawn, for every brand', () {
    for (final b in store.brands) {
      for (final t in templates) {
        for (final ra in ['1:1', '4:5']) {
          final (:w, :h, :svg) = draw(t.design().copyWith(ra: ra, br: true, sk: 1), b);
          expect(w > 0 && h > 0, true);
          expect(() => record(svg), returnsNormally, reason: t.key);
        }
      }
      for (final ly in ['classic', 'stack', 'band', 'side', 'full']) {
        for (final (size, _, _, _) in sizes) {
          final d = designsFor(
            'Bring a friend',
            size: size,
          ).first.copyWith(ly: ly, h: 'A headline that is rather long & <odd>');
          expect(() => record(draw(d, b).svg), returnsNormally, reason: '$ly $size');
        }
      }
    }
  });

  test('what is kept comes back the same', () {
    for (final p in store.posts) {
      expect(Post.fromJson(p.toJson()).toJson().toString(), p.toJson().toString());
    }
  });

  test('a post in the past, without words or accounts does not go out', () {
    final d = Draft(design: templates.first.design(), caption: 'Hello')
      ..to = ['fb:s0']
      ..day = addDays(today, -1)
      ..time = '09:00';
    expect(problem(d), isNotEmpty);
    d.day = addDays(today, 1);
    expect(problem(d), '');
    d.to = [];
    expect(problem(d), 'Choose where to post');
  });

  test('insights add up', () {
    expect(line(5).fold(0.0, (a, b) => a + b), closeTo(total(5).value, .01));
    expect(total(5, 'fb').value + total(5, 'ig').value + total(5, 'li').value, closeTo(total(5).value, .01));
    printOnFailure('$measures');
  });

  for (final (w, h, scale) in [(393.0, 852.0, 1.0), (320.0, 568.0, 1.0), (375.0, 812.0, 1.35)]) {
    testWidgets('every page fits at ${w.round()} wide, letters x$scale', (tester) async {
      tester.view
        ..physicalSize = Size(w, h) * 2
        ..devicePixelRatio = 2;
      tester.platformDispatcher.textScaleFactorTestValue = scale;
      tester.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(
        disableAnimations: true,
      );
      addTearDown(tester.view.reset);
      addTearDown(tester.platformDispatcher.clearAllTestValues);
      Future<void> look([String? name]) async {
        await tester.pump();
        for (var i = 0; i < 6; i++) {
          await tester.pump(const Duration(milliseconds: 200));
        }
        final error = tester.takeException();
        expect(error, isNull, reason: name);
      }

      store.signedIn = false;
      await tester.pumpWidget(const App());
      await look('welcome');
      await tester.tap(find.text('Log in'));
      await look('login');
      await tester.tap(find.text('Continue'));
      await look('code');
      await tester.enterText(find.byType(TextField), '123456');
      await tester.testTextInput.receiveAction(TextInputAction.done);
      await look('home');
      expect(find.text('Northside Club'), findsWidgets);
      for (final t in [1, 2, 3, 4, 0]) {
        goTab(t);
        await look('tab $t');
        expect(tab.value, t);
      }
      final done = store.posted.firstWhere((p) => p.stats != null && p.nets.length > 2), next = store.nextUp.first;
      for (final (name, page) in [
        ('day', DayPage(today)),
        ('free day', DayPage(addDays(today, 40))),
        ('drafts', const Drafts()),
        ('posted', PostPage(done.id)),
        ('scheduled', PostPage(next.id)),
        ('comments', const Comments()),
        ('brands', const Brands()),
        ('accounts', const Accounts()),
      ]) {
        open(page);
        await look(name);
        back();
        await look('$name closed');
      }
      newPost(templates.first.design());
      await look('composer');
      expect(find.byType(Composer), findsOneWidget);
      for (final t in ['Colours', 'Layout', 'Picture', 'Words']) {
        await Scrollable.ensureVisible(tester.element(find.text(t).first), alignment: .5);
        await tester.pump();
        await tester.tap(find.text(t).first);
        await look(t);
      }
      await tester.tap(find.text('Next'));
      await look('publish');
      expect(find.byType(Publish), findsOneWidget);
      nav.currentState!.popUntil((r) => r.isFirst);
      newPost(designsFor('Bring a friend').first);
      await look('own design');
      await Scrollable.ensureVisible(tester.element(find.text('Layout').first), alignment: .5);
      await tester.pump();
      await tester.tap(find.text('Layout'));
      await look('own layout');
      await tester.tap(find.text('Picture').first);
      await look('own picture');
      await tester.pumpWidget(const SizedBox());
      await tester.pump(const Duration(seconds: 70));
    });
  }
}
