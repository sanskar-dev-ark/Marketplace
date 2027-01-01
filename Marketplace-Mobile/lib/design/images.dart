import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';

/// The photos and covers that designs are drawn with. A picture is known by its address: `file:<name>` for one kept on this
/// phone, or a web address. Whoever draws asks with [now]; once a picture has arrived, everything is told to draw again.
final pictures = Pictures();

class Pictures extends ChangeNotifier {
  final _ready = <String, ui.Image>{}, _asked = <String>{};
  Directory? _home;

  Future<File> fileOf(String src) async {
    _home ??= await Directory('${(await getApplicationDocumentsDirectory()).path}/pictures').create(recursive: true);
    return File('${_home!.path}/${src.substring(5).replaceAll('/', '')}');
  }

  ui.Image? now(String src) {
    final image = _ready[src];
    if (image == null && src.isNotEmpty && _asked.add(src)) _load(src);
    return image;
  }

  /// Waits for a picture, for a design that is about to be sent.
  Future<void> sure(String src) async {
    if (src.isNotEmpty && !_ready.containsKey(src)) await _load(src);
  }

  Future<void> _load(String src) async {
    try {
      final bytes = src.startsWith('file:') ? await (await fileOf(src)).readAsBytes() : await fetch(src);
      final codec = await ui.instantiateImageCodec(bytes, targetWidth: 1080, allowUpscaling: false);
      _ready[src] = (await codec.getNextFrame()).image;
      notifyListeners();
    } catch (_) {
      // It stays a grey box. Asked again the next time the app is opened.
    }
  }

  Future<Uint8List> fetch(String url) async {
    final answer = await http.get(Uri.parse(url)).timeout(const Duration(seconds: 30));
    if (answer.statusCode != 200) throw const HttpException('The picture could not be loaded.');
    return answer.bodyBytes;
  }

  /// Keeps a picture on this phone and gives its address.
  Future<String> keep(Uint8List bytes, String name) async {
    final src = 'file:$name';
    await (await fileOf(src)).writeAsBytes(bytes);
    return src;
  }
}
