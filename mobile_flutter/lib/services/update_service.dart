import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import 'package:open_filex/open_filex.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:path_provider/path_provider.dart';
import '../config/app_version.dart';
import 'api_service.dart';

class InstalledAppInfo {
  final String version;
  final int buildNumber;

  const InstalledAppInfo({
    required this.version,
    required this.buildNumber,
  });
}

class AppReleaseInfo {
  final String latestVersion;
  final int buildNumber;
  final bool forceUpdate;
  final String releaseTitle;
  final String apkUrl;
  final String releaseDate;
  final List<String> changelog;

  const AppReleaseInfo({
    required this.latestVersion,
    required this.buildNumber,
    required this.forceUpdate,
    required this.releaseTitle,
    required this.apkUrl,
    required this.releaseDate,
    required this.changelog,
  });

  factory AppReleaseInfo.fromJson(Map<String, dynamic> json) {
    final rawLog = json['changelog'];
    final logList = rawLog is List
        ? rawLog.map((e) => e.toString()).where((s) => s.trim().isNotEmpty).toList()
        : <String>[];

    return AppReleaseInfo(
      latestVersion: (json['latestVersion'] ?? AppVersionConfig.version).toString(),
      buildNumber: (json['buildNumber'] is num)
          ? (json['buildNumber'] as num).toInt()
          : int.tryParse(json['buildNumber']?.toString() ?? '${AppVersionConfig.buildNumber}') ??
              AppVersionConfig.buildNumber,
      forceUpdate: json['forceUpdate'] == true,
      releaseTitle: (json['releaseTitle'] ?? AppVersionConfig.releaseTitle).toString(),
      apkUrl: (json['apkUrl'] ??
              'https://github.com/abadijayacopier/sidkediren/releases/latest/download/SID-Kediren-SmartDesa.apk')
          .toString(),
      releaseDate: (json['releaseDate'] ?? AppVersionConfig.releaseDate).toString(),
      changelog: logList,
    );
  }
}

class UpdateCheckResult {
  final bool hasUpdate;
  final InstalledAppInfo installed;
  final AppReleaseInfo? latest;
  final String? error;

  const UpdateCheckResult({
    required this.hasUpdate,
    required this.installed,
    this.latest,
    this.error,
  });
}

class UpdateService {
  static bool _checkedThisLaunch = false;

  static Future<InstalledAppInfo> getInstalledInfo() async {
    try {
      final info = await PackageInfo.fromPlatform();
      return InstalledAppInfo(
        version: info.version.isNotEmpty ? info.version : AppVersionConfig.version,
        buildNumber: int.tryParse(info.buildNumber) ?? AppVersionConfig.buildNumber,
      );
    } catch (_) {
      return const InstalledAppInfo(
        version: AppVersionConfig.version,
        buildNumber: AppVersionConfig.buildNumber,
      );
    }
  }

  static int _compareSemver(String a, String b) {
    final pa = a.split('.').map((e) => int.tryParse(e.replaceAll(RegExp(r'[^0-9]'), '')) ?? 0).toList();
    final pb = b.split('.').map((e) => int.tryParse(e.replaceAll(RegExp(r'[^0-9]'), '')) ?? 0).toList();
    final maxLen = pa.length > pb.length ? pa.length : pb.length;
    for (var i = 0; i < maxLen; i++) {
      final va = i < pa.length ? pa[i] : 0;
      final vb = i < pb.length ? pb[i] : 0;
      if (va != vb) return va.compareTo(vb);
    }
    return 0;
  }

  static Future<UpdateCheckResult> checkForUpdate({bool markStartupChecked = false}) async {
    final installed = await getInstalledInfo();
    if (markStartupChecked) {
      if (_checkedThisLaunch) {
        return UpdateCheckResult(hasUpdate: false, installed: installed);
      }
      _checkedThisLaunch = true;
    }

    try {
      final baseUrl = await ApiService.getBaseUrl();
      final res = await http
          .get(Uri.parse('$baseUrl/api/mobile/app-update'))
          .timeout(const Duration(seconds: 15));

      if (res.statusCode != 200) {
        return UpdateCheckResult(
          hasUpdate: false,
          installed: installed,
          error: 'Server pembaruan merespons HTTP ${res.statusCode}.',
        );
      }

      final json = jsonDecode(res.body) as Map<String, dynamic>;
      final latest = AppReleaseInfo.fromJson(json);

      final isNewerBuild = latest.buildNumber > installed.buildNumber;
      final isNewerSemver = _compareSemver(latest.latestVersion, installed.version) > 0;

      return UpdateCheckResult(
        hasUpdate: isNewerBuild || isNewerSemver,
        installed: installed,
        latest: latest,
      );
    } catch (e) {
      return UpdateCheckResult(
        hasUpdate: false,
        installed: installed,
        error: 'Gagal memeriksa pembaruan: $e',
      );
    }
  }

  static Future<({bool ok, String message})> downloadAndInstallApk({
    required String apkUrl,
    required void Function(double? progress, int receivedBytes, int totalBytes) onProgress,
  }) async {
    final client = http.Client();
    IOSink? sink;
    try {
      final request = http.Request('GET', Uri.parse(apkUrl));
      request.followRedirects = true;
      request.maxRedirects = 8;

      final response = await client.send(request).timeout(const Duration(seconds: 40));
      if (response.statusCode < 200 || response.statusCode >= 400) {
        return (
          ok: false,
          message: 'File APK belum tersedia di server (HTTP ${response.statusCode}).',
        );
      }

      final totalBytes = response.contentLength ?? 0;
      final tempDir = await getTemporaryDirectory();
      final apkFile = File('${tempDir.path}/smart_desa_kediren_update.apk');
      if (await apkFile.exists()) {
        await apkFile.delete();
      }

      sink = apkFile.openWrite();
      var receivedBytes = 0;
      var lastEmitTime = DateTime.fromMillisecondsSinceEpoch(0);
      var lastEmitPct = -1;

      await for (final chunk in response.stream.timeout(const Duration(seconds: 30))) {
        sink.add(chunk);
        receivedBytes += chunk.length;
        final progress = totalBytes > 0 ? (receivedBytes / totalBytes).clamp(0.0, 1.0) : null;
        final now = DateTime.now();
        final currentPct = progress != null ? (progress * 100).floor() : -1;
        final shouldEmit = now.difference(lastEmitTime).inMilliseconds >= 100 ||
            (currentPct >= 0 && currentPct != lastEmitPct) ||
            (totalBytes > 0 && receivedBytes >= totalBytes);
        if (shouldEmit) {
          lastEmitTime = now;
          lastEmitPct = currentPct;
          onProgress(progress, receivedBytes, totalBytes);
        }
      }

      await sink.flush();
      await sink.close();
      sink = null;

      final openResult = await OpenFilex.open(
        apkFile.path,
        type: 'application/vnd.android.package-archive',
      );

      if (openResult.type == ResultType.done) {
        return (ok: true, message: 'Membuka pemasang pembaruan Android...');
      }

      return (
        ok: false,
        message: openResult.message.isNotEmpty
            ? 'Unduhan selesai, namun gagal membuka installer otomatis: ${openResult.message}. Izinkan "Pasang aplikasi tidak dikenal" atau unduh lewat browser.'
            : 'Unduhan selesai. Izinkan instalasi APK di pengaturan HP Anda.',
      );
    } catch (e) {
      return (ok: false, message: 'Gagal mengunduh pembaruan: $e');
    } finally {
      try {
        await sink?.close();
      } catch (_) {}
      client.close();
    }
  }
}
