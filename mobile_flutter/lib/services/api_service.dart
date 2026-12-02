import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class MobileUser {
  final String name;
  final String role;
  final String loginType; // 'warga' | 'pengurus'
  final String? nik;
  final String? noKk;
  final String? username;
  final String? dusun;
  final String? rt;

  MobileUser({
    required this.name,
    required this.role,
    required this.loginType,
    this.nik,
    this.noKk,
    this.username,
    this.dusun,
    this.rt,
  });

  factory MobileUser.fromJson(Map<String, dynamic> json) {
    return MobileUser(
      name: (json['name'] ?? 'Pengguna').toString(),
      role: (json['role'] ?? 'Warga').toString(),
      loginType: (json['loginType'] ?? 'warga').toString(),
      nik: json['nik']?.toString(),
      noKk: json['noKk']?.toString(),
      username: json['username']?.toString(),
      dusun: json['dusun']?.toString(),
      rt: json['rt']?.toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'name': name,
        'role': role,
        'loginType': loginType,
        'nik': nik,
        'noKk': noKk,
        'username': username,
        'dusun': dusun,
        'rt': rt,
      };
}

class ApiService {
  static const String defaultBaseUrl = 'https://desa-kediren.vercel.app';
  static const String _tokenKey = 'sid_mobile_token';
  static const String _userKey = 'sid_mobile_user';
  static const String _baseUrlKey = 'sid_mobile_base_url';
  static const String _chatSessionKey = 'sid_mobile_chat_session';
  static const String _readNotifKey = 'sid_mobile_read_notif_ids';

  static Future<String> getBaseUrl() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_baseUrlKey) ?? defaultBaseUrl;
  }

  static Future<void> setBaseUrl(String url) async {
    final prefs = await SharedPreferences.getInstance();
    final clean = url.trim().replaceAll(RegExp(r'/+$'), '');
    await prefs.setString(_baseUrlKey, clean.isEmpty ? defaultBaseUrl : clean);
  }

  static Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_tokenKey);
  }

  static Future<MobileUser?> getSavedUser() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_userKey);
    if (raw == null || raw.isEmpty) return null;
    try {
      return MobileUser.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  static Future<String> getOrCreateChatSessionCode() async {
    final prefs = await SharedPreferences.getInstance();
    var code = prefs.getString(_chatSessionKey);
    if (code == null || code.isEmpty) {
      code = 'AND-${DateTime.now().millisecondsSinceEpoch}';
      await prefs.setString(_chatSessionKey, code);
    }
    return code;
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    await prefs.remove(_userKey);
    await prefs.remove(_chatSessionKey);
    await prefs.remove(_readNotifKey);
  }

  static Future<Map<String, String>> _authHeaders() async {
    final token = await getToken();
    return {
      'Content-Type': 'application/json',
      if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
    };
  }

  static Map<String, dynamic> _parseResponse(http.Response res) {
    try {
      final decoded = jsonDecode(res.body);
      if (decoded is Map<String, dynamic>) {
        if (res.statusCode >= 400 && decoded['success'] == null) {
          return {
            ...decoded,
            'success': false,
            'error': decoded['error'] ?? 'Server merespons HTTP ${res.statusCode}.',
          };
        }
        return decoded;
      }
    } catch (_) {}
    return {
      'success': false,
      'error': 'Server merespons tidak valid (HTTP ${res.statusCode}).',
    };
  }

  static Future<({bool ok, String? error, MobileUser? user})> loginWarga({
    required String nik,
    required String pin,
  }) async {
    try {
      final baseUrl = await getBaseUrl();
      final res = await http
          .post(
            Uri.parse('$baseUrl/api/mobile/auth/login'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'mode': 'warga', 'nik': nik.trim(), 'pin': pin.trim()}),
          )
          .timeout(const Duration(seconds: 20));

      final data = _parseResponse(res);
      if (res.statusCode == 200 && data['success'] == true && data['user'] is Map) {
        final prefs = await SharedPreferences.getInstance();
        final user = MobileUser.fromJson(Map<String, dynamic>.from(data['user'] as Map));
        await prefs.setString(_tokenKey, data['token'].toString());
        await prefs.setString(_userKey, jsonEncode(user.toJson()));
        return (ok: true, error: null, user: user);
      }
      return (
        ok: false,
        error: (data['error'] ?? 'Login warga gagal.').toString(),
        user: null,
      );
    } catch (e) {
      return (ok: false, error: 'Koneksi ke server desa gagal: $e', user: null);
    }
  }

  static Future<({bool ok, String? error, MobileUser? user})> loginPengurus({
    required String username,
    required String password,
  }) async {
    try {
      final baseUrl = await getBaseUrl();
      final res = await http
          .post(
            Uri.parse('$baseUrl/api/mobile/auth/login'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'mode': 'pengurus',
              'username': username.trim(),
              'password': password,
            }),
          )
          .timeout(const Duration(seconds: 20));

      final data = _parseResponse(res);
      if (res.statusCode == 200 && data['success'] == true && data['user'] is Map) {
        final prefs = await SharedPreferences.getInstance();
        final user = MobileUser.fromJson(Map<String, dynamic>.from(data['user'] as Map));
        await prefs.setString(_tokenKey, data['token'].toString());
        await prefs.setString(_userKey, jsonEncode(user.toJson()));
        return (ok: true, error: null, user: user);
      }
      return (
        ok: false,
        error: (data['error'] ?? 'Login pengurus gagal.').toString(),
        user: null,
      );
    } catch (e) {
      return (ok: false, error: 'Koneksi ke server desa gagal: $e', user: null);
    }
  }

  static Future<Map<String, dynamic>> fetchDashboard() async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .get(Uri.parse('$baseUrl/api/mobile/dashboard'), headers: await _authHeaders())
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> fetchSurat() async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .get(Uri.parse('$baseUrl/api/mobile/surat'), headers: await _authHeaders())
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> submitSurat({
    required int masterSuratId,
    required String keperluan,
  }) async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .post(
          Uri.parse('$baseUrl/api/mobile/surat'),
          headers: await _authHeaders(),
          body: jsonEncode({
            'masterSuratId': masterSuratId,
            'keperluan': keperluan.trim(),
          }),
        )
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> fetchLapor() async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .get(Uri.parse('$baseUrl/api/mobile/lapor'), headers: await _authHeaders())
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> submitLapor({
    required String kategori,
    required String judul,
    required String isiLaporan,
    String? lokasi,
    String? pelaporHp,
  }) async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .post(
          Uri.parse('$baseUrl/api/mobile/lapor'),
          headers: await _authHeaders(),
          body: jsonEncode({
            'kategori': kategori,
            'judul': judul.trim(),
            'isiLaporan': isiLaporan.trim(),
            'lokasi': lokasi?.trim(),
            'pelaporHp': pelaporHp?.trim(),
          }),
        )
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> fetchKeuangan() async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .get(Uri.parse('$baseUrl/api/mobile/keuangan'), headers: await _authHeaders())
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> submitKeuangan({
    required String unitKas,
    required String jenis,
    required String kategori,
    required String uraian,
    required double nominal,
    String? wilayahLabel,
    String? kodeRekening,
  }) async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .post(
          Uri.parse('$baseUrl/api/mobile/keuangan'),
          headers: await _authHeaders(),
          body: jsonEncode({
            'unitKas': unitKas,
            'jenis': jenis,
            'kategori': kategori.trim(),
            'uraian': uraian.trim(),
            'nominal': nominal,
            'wilayahLabel': wilayahLabel?.trim(),
            'kodeRekening': kodeRekening?.trim(),
          }),
        )
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> fetchChatHistory(String sessionCode) async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .get(
          Uri.parse('$baseUrl/api/chat-ai?sessionCode=${Uri.encodeComponent(sessionCode)}'),
        )
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> fetchNotifications(int buildNumber) async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .get(
          Uri.parse('$baseUrl/api/mobile/notifications?buildNumber=$buildNumber'),
          headers: await _authHeaders(),
        )
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> sendChatAi({
    required String sessionCode,
    String message = '',
    bool escalate = false,
    String pengirimNama = 'Warga Android',
    String? pengirimNik,
    String pengirimRole = 'Warga',
  }) async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .post(
          Uri.parse('$baseUrl/api/chat-ai'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({
            'sessionCode': sessionCode,
            'message': message,
            'escalate': escalate,
            'pengirimNama': pengirimNama,
            'pengirimNik': pengirimNik,
            'pengirimRole': pengirimRole,
            'channel': 'ANDROID',
          }),
        )
        .timeout(const Duration(seconds: 25));
    return _parseResponse(res);
  }
}
