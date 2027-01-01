import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

/// Where the app's server is. Another one is given when the app is built or run:
/// flutter run --dart-define=SERVER=https://app.example.com
const server = String.fromEnvironment('SERVER', defaultValue: 'http://localhost:3000');

/// An error whose message can be shown to people.
class ApiError implements Exception {
  const ApiError(this.message, [this.code = '']);
  final String message, code;
  @override
  String toString() => message;
}

/// Every call to the Marketplace API. The API key stays on the server, which swaps it for a token that lasts an hour;
/// it never belongs in this app.
class Api {
  Api([http.Client? client]) : _http = client ?? http.Client();
  final http.Client _http;
  Future<String>? _token;

  Future<String> _signIn() async {
    final http.Response answer;
    try {
      answer = await _http
          .post(
            Uri.parse('$server/token'),
            headers: {'Content-Type': 'application/json', 'Origin': server},
            body: '{"role":"user"}',
          )
          .timeout(const Duration(seconds: 20));
    } catch (_) {
      throw const ApiError('The server could not be reached. Your work is kept on this phone.', 'offline');
    }
    final body = _read(answer);
    if (answer.statusCode != 200) {
      throw ApiError(body is Map ? body['message'] ?? 'You could not be signed in.' : 'You could not be signed in.');
    }
    return body['token'];
  }

  dynamic _read(http.Response answer) {
    try {
      return jsonDecode(utf8.decode(answer.bodyBytes));
    } catch (_) {
      return null;
    }
  }

  Future<dynamic> _call(String method, String path, {Object? body, String type = 'application/json'}) async {
    for (var again = true; ; again = false) {
      final token = await (_token ??= _signIn().onError<Object>((error, _) {
        _token = null;
        throw error;
      }));
      final request = http.Request(method, Uri.parse('$server/v1$path'))..headers['Authorization'] = 'Bearer $token';
      if (body != null) {
        request.headers['Content-Type'] = type;
        body is List<int> ? request.bodyBytes = body : request.body = jsonEncode(body);
      }
      final http.Response answer;
      try {
        answer = await http.Response.fromStream(await _http.send(request).timeout(const Duration(seconds: 90)));
      } on TimeoutException {
        throw const ApiError('This took too long. Please try again.', 'offline');
      } catch (_) {
        throw const ApiError('The server could not be reached. Please try again.', 'offline');
      }
      if (answer.statusCode == 401 && again) {
        _token = null; // it lasts an hour: get a new one, once
        continue;
      }
      final read = _read(answer);
      if (answer.statusCode >= 400) {
        final error = read is Map ? read['error'] : null;
        throw ApiError(error?['message'] ?? 'Something went wrong. Please try again.', error?['code'] ?? '');
      }
      return read;
    }
  }

  Future<dynamic> get(String path) => _call('GET', path);
  Future<dynamic> post(String path, [Object? body]) => _call('POST', path, body: body);
  Future<dynamic> put(String path, Object body) => _call('PUT', path, body: body);
  Future<dynamic> patch(String path, Object body) => _call('PATCH', path, body: body);
  Future<dynamic> remove(String path) => _call('DELETE', path);
  Future<dynamic> upload(String path, List<int> bytes, String type) => _call('POST', path, body: bytes, type: type);

  /// Every page of a list.
  Future<List<dynamic>> all(String path) async {
    final items = <dynamic>[];
    for (var page = 1; ; page++) {
      final answer = await get('$path?pageSize=100&page=$page');
      items.addAll(answer['items']);
      if ((answer['items'] as List).isEmpty || items.length >= answer['total']) return items;
    }
  }
}
