import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class MobileUser {
  final int? id;
  final String name;
  final String role;
  final String loginType; // 'warga' | 'pengurus'
  final String? nik;
  final String? noKk;
  final String? username;
  final String? dusun;
  final String? rt;
  final String? rw;
  final int? dusunAksesId;
  final int? rtAksesId;
  final List<String> aksesModul;

  MobileUser({
    this.id,
    required this.name,
    required this.role,
    required this.loginType,
    this.nik,
    this.noKk,
    this.username,
    this.dusun,
    this.rt,
    this.rw,
    this.dusunAksesId,
    this.rtAksesId,
    this.aksesModul = const [],
  });

  bool get isPengurus => loginType == 'pengurus';
  bool get isWarga => loginType != 'pengurus';

  String get _normRole => role.trim().toLowerCase();

  bool get isSuperAdmin =>
      isPengurus &&
      (_normRole == 'admin' ||
          _normRole == 'superadmin' ||
          _normRole == 'super admin' ||
          _normRole.contains('sekretaris') ||
          _normRole.contains('kepala desa') ||
          _normRole.contains('operator'));

  bool get isStrictAdmin =>
      isPengurus &&
      (_normRole == 'admin' ||
          _normRole == 'superadmin' ||
          _normRole == 'super admin' ||
          _normRole.contains('sekretaris') ||
          _normRole.contains('kepala desa'));

  bool get isRtOrKadus =>
      isPengurus &&
      (_normRole.contains('rt') ||
          _normRole.contains('rw') ||
          _normRole.contains('kasun') ||
          _normRole.contains('kadus') ||
          _normRole.contains('dusun'));

  bool hasModule(String mod) {
    if (!isPengurus) return false;
    if (isSuperAdmin) return true;
    if (aksesModul.isEmpty) return true;
    return aksesModul.any((m) => m.toLowerCase() == mod.toLowerCase());
  }

  factory MobileUser.fromJson(Map<String, dynamic> json) {
    List<String> parseModules(dynamic raw) {
      if (raw is List) {
        return raw.map((e) => e.toString().trim()).where((s) => s.isNotEmpty).toList();
      }
      if (raw is String && raw.trim().isNotEmpty) {
        try {
          final dec = jsonDecode(raw);
          if (dec is List) {
            return dec.map((e) => e.toString().trim()).where((s) => s.isNotEmpty).toList();
          }
        } catch (_) {}
        return raw.split(',').map((e) => e.trim()).where((s) => s.isNotEmpty).toList();
      }
      return const [];
    }

    int? parseInt(dynamic v) {
      if (v is int) return v;
      if (v is num) return v.toInt();
      if (v is String) return int.tryParse(v);
      return null;
    }

    return MobileUser(
      id: parseInt(json['id']),
      name: (json['name'] ?? 'Pengguna').toString(),
      role: (json['role'] ?? 'Warga').toString(),
      loginType: (json['loginType'] ?? 'warga').toString(),
      nik: json['nik']?.toString(),
      noKk: json['noKk']?.toString(),
      username: json['username']?.toString(),
      dusun: json['dusun']?.toString(),
      rt: json['rt']?.toString(),
      rw: json['rw']?.toString(),
      dusunAksesId: parseInt(json['dusunAksesId']),
      rtAksesId: parseInt(json['rtAksesId']),
      aksesModul: parseModules(json['aksesModul']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'role': role,
        'loginType': loginType,
        'nik': nik,
        'noKk': noKk,
        'username': username,
        'dusun': dusun,
        'rt': rt,
        'rw': rw,
        'dusunAksesId': dusunAksesId,
        'rtAksesId': rtAksesId,
        'aksesModul': aksesModul,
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

  static Future<void> saveUser(MobileUser user) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_userKey, jsonEncode(user.toJson()));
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
      if (decoded is List) {
        return {'success': res.statusCode < 400, 'data': decoded};
      }
    } catch (_) {}
    return {
      'success': false,
      'error': 'Server merespons tidak valid (HTTP ${res.statusCode}).',
    };
  }

  // ── Generic Authenticated CRUD HTTP Helpers ─────────────────────────────

  static Future<Map<String, dynamic>> getJson(String path) async {
    try {
      final baseUrl = await getBaseUrl();
      final res = await http
          .get(Uri.parse('$baseUrl$path'), headers: await _authHeaders())
          .timeout(const Duration(seconds: 25));
      return _parseResponse(res);
    } catch (e) {
      return {'success': false, 'error': 'Koneksi gagal: $e'};
    }
  }

  static Future<Map<String, dynamic>> postJson(
    String path,
    Map<String, dynamic> body,
  ) async {
    try {
      final baseUrl = await getBaseUrl();
      final res = await http
          .post(
            Uri.parse('$baseUrl$path'),
            headers: await _authHeaders(),
            body: jsonEncode(body),
          )
          .timeout(const Duration(seconds: 25));
      return _parseResponse(res);
    } catch (e) {
      return {'success': false, 'error': 'Koneksi gagal: $e'};
    }
  }

  static Future<Map<String, dynamic>> putJson(
    String path,
    Map<String, dynamic> body,
  ) async {
    try {
      final baseUrl = await getBaseUrl();
      final res = await http
          .put(
            Uri.parse('$baseUrl$path'),
            headers: await _authHeaders(),
            body: jsonEncode(body),
          )
          .timeout(const Duration(seconds: 25));
      return _parseResponse(res);
    } catch (e) {
      return {'success': false, 'error': 'Koneksi gagal: $e'};
    }
  }

  static Future<Map<String, dynamic>> patchJson(
    String path,
    Map<String, dynamic> body,
  ) async {
    try {
      final baseUrl = await getBaseUrl();
      final res = await http
          .patch(
            Uri.parse('$baseUrl$path'),
            headers: await _authHeaders(),
            body: jsonEncode(body),
          )
          .timeout(const Duration(seconds: 25));
      return _parseResponse(res);
    } catch (e) {
      return {'success': false, 'error': 'Koneksi gagal: $e'};
    }
  }

  static Future<Map<String, dynamic>> deleteJson(String path) async {
    try {
      final baseUrl = await getBaseUrl();
      final res = await http
          .delete(Uri.parse('$baseUrl$path'), headers: await _authHeaders())
          .timeout(const Duration(seconds: 25));
      return _parseResponse(res);
    } catch (e) {
      return {'success': false, 'error': 'Koneksi gagal: $e'};
    }
  }

  static Future<MobileUser?> refreshSession() async {
    final res = await getJson('/api/mobile/auth/me');
    if (res['success'] == true && res['user'] is Map) {
      final user = MobileUser.fromJson(Map<String, dynamic>.from(res['user'] as Map));
      await saveUser(user);
      return user;
    }
    return null;
  }

  // ── Authentication ──────────────────────────────────────────────────────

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

  // ── Existing Domain Helpers (preserved for backward compatibility) ──────

  static Future<Map<String, dynamic>> fetchDashboard() =>
      getJson('/api/mobile/dashboard');

  static Future<Map<String, dynamic>> fetchSurat() =>
      getJson('/api/mobile/surat');

  static Future<Map<String, dynamic>> submitSurat({
    required int masterSuratId,
    required String keperluan,
    Map<String, dynamic>? metaData,
    String? pemohonNik,
  }) =>
      postJson('/api/mobile/surat', {
        'masterSuratId': masterSuratId,
        'keperluan': keperluan.trim(),
        if (metaData != null) 'metaData': metaData,
        if (pemohonNik != null && pemohonNik.trim().isNotEmpty)
          'pemohonNik': pemohonNik.trim(),
      });

  static Future<Map<String, dynamic>> fetchLapor({
    String? q,
    String? status,
  }) {
    final params = <String>[];
    if (q != null && q.trim().isNotEmpty) {
      params.add('q=${Uri.encodeQueryComponent(q.trim())}');
    }
    if (status != null && status.isNotEmpty && status != 'Semua') {
      params.add('status=${Uri.encodeQueryComponent(status)}');
    }
    final qs = params.isEmpty ? '' : '?${params.join('&')}';
    return getJson('/api/mobile/lapor$qs');
  }

  static Future<Map<String, dynamic>> submitLapor({
    required String kategori,
    required String judul,
    required String isiLaporan,
    String? lokasi,
    String? pelaporHp,
    String? fotoBukti,
    double? latitude,
    double? longitude,
  }) =>
      postJson('/api/mobile/lapor', {
        'kategori': kategori,
        'judul': judul.trim(),
        'isiLaporan': isiLaporan.trim(),
        'lokasi': lokasi?.trim(),
        'pelaporHp': pelaporHp?.trim(),
        if (fotoBukti != null && fotoBukti.isNotEmpty) 'fotoBukti': fotoBukti,
        if (latitude != null) 'latitude': latitude,
        if (longitude != null) 'longitude': longitude,
      });

  static Future<Map<String, dynamic>> fetchKeuangan({
    String? unitKas,
    String? jenis,
  }) {
    final params = <String>[];
    if (unitKas != null && unitKas.isNotEmpty && unitKas != 'SEMUA') {
      params.add('unitKas=${Uri.encodeQueryComponent(unitKas)}');
    }
    if (jenis != null && jenis.isNotEmpty && jenis != 'SEMUA') {
      params.add('jenis=${Uri.encodeQueryComponent(jenis)}');
    }
    final qs = params.isEmpty ? '' : '?${params.join('&')}';
    return getJson('/api/mobile/keuangan$qs');
  }

  static Future<Map<String, dynamic>> submitKeuangan({
    required String unitKas,
    required String jenis,
    required String kategori,
    required String uraian,
    required double nominal,
    String? wilayahLabel,
    String? kodeRekening,
  }) =>
      postJson('/api/mobile/keuangan', {
        'unitKas': unitKas,
        'jenis': jenis,
        'kategori': kategori.trim(),
        'uraian': uraian.trim(),
        'nominal': nominal,
        'wilayahLabel': wilayahLabel?.trim(),
        'kodeRekening': kodeRekening?.trim(),
      });

  static Future<Map<String, dynamic>> fetchChatHistory(String sessionCode) async {
    final baseUrl = await getBaseUrl();
    final res = await http
        .get(
          Uri.parse('$baseUrl/api/chat-ai?sessionCode=${Uri.encodeComponent(sessionCode)}'),
        )
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<Map<String, dynamic>> fetchNotifications(int buildNumber) =>
      getJson('/api/mobile/notifications?buildNumber=$buildNumber');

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
