import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/update_service.dart';
import '../theme/desa_theme.dart';

class UpdateDialog extends StatefulWidget {
  final InstalledAppInfo installed;
  final AppReleaseInfo latest;

  const UpdateDialog({
    super.key,
    required this.installed,
    required this.latest,
  });

  /// Auto-check once on app open (silent if up to date) or manually from Settings.
  static Future<void> checkAndPrompt(
    BuildContext context, {
    bool silentIfUpToDate = true,
    bool markStartupChecked = false,
  }) async {
    final res = await UpdateService.checkForUpdate(
      markStartupChecked: markStartupChecked,
    );
    if (!context.mounted) return;

    if (res.hasUpdate && res.latest != null) {
      await show(
        context,
        installed: res.installed,
        latest: res.latest!,
      );
      return;
    }

    if (!silentIfUpToDate) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            res.error ??
                'Aplikasi sudah menggunakan versi terbaru (v${res.installed.version}).',
          ),
          backgroundColor: res.error != null ? DesaColors.terracotta : DesaColors.forest,
        ),
      );
    }
  }

  static Future<void> show(
    BuildContext context, {
    required InstalledAppInfo installed,
    required AppReleaseInfo latest,
  }) {
    return showDialog<void>(
      context: context,
      barrierDismissible: !latest.forceUpdate,
      builder: (_) => UpdateDialog(installed: installed, latest: latest),
    );
  }

  @override
  State<UpdateDialog> createState() => _UpdateDialogState();
}

class _UpdateDialogState extends State<UpdateDialog> {
  bool _downloading = false;
  double? _progress;
  int _receivedBytes = 0;
  int _totalBytes = 0;
  String? _statusMessage;
  bool _hasError = false;

  String _formatMb(int bytes) {
    final mb = bytes / (1024 * 1024);
    return '${mb.toStringAsFixed(1)} MB';
  }

  Future<void> _startDownload() async {
    setState(() {
      _downloading = true;
      _progress = 0;
      _receivedBytes = 0;
      _totalBytes = 0;
      _statusMessage = 'Menghubungkan ke server pembaruan...';
      _hasError = false;
    });

    final result = await UpdateService.downloadAndInstallApk(
      apkUrl: widget.latest.apkUrl,
      onProgress: (progress, received, total) {
        if (!mounted) return;
        setState(() {
          _progress = progress;
          _receivedBytes = received;
          _totalBytes = total;
          _statusMessage = 'Mengunduh paket pembaruan Smart Desa...';
        });
      },
    );

    if (!mounted) return;
    setState(() {
      _downloading = false;
      _hasError = !result.ok;
      _statusMessage = result.message;
      if (result.ok) {
        _progress = 1.0;
      }
    });
  }

  Future<void> _openBrowserFallback() async {
    try {
      final launched = await launchUrl(
        Uri.parse(widget.latest.apkUrl),
        mode: LaunchMode.externalApplication,
      );
      if (!launched && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Tidak dapat membuka browser untuk mengunduh APK.'),
            backgroundColor: DesaColors.terracotta,
          ),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Gagal membuka tautan unduhan APK.'),
            backgroundColor: DesaColors.terracotta,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final pct = _progress != null ? (_progress! * 100).round() : null;

    return PopScope(
      canPop: !_downloading && !widget.latest.forceUpdate,
      child: AlertDialog(
        backgroundColor: DesaColors.ivorySurface,
        insetPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(26)),
        titlePadding: const EdgeInsets.fromLTRB(20, 20, 20, 8),
        contentPadding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
        actionsPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
        actionsOverflowAlignment: OverflowBarAlignment.end,
        actionsOverflowButtonSpacing: 8,
        title: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(14),
              child: Image.asset(
                'assets/icon/app_icon.png',
                width: 48,
                height: 48,
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Pembaruan Tersedia!',
                    style: TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.w800,
                      color: DesaColors.ink,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: DesaColors.sage,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      'v${widget.installed.version} → v${widget.latest.latestVersion}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w800,
                        color: DesaColors.forest,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Pembaruan Terbaru (Apa yang Baru):',
                style: TextStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w800,
                  color: DesaColors.ink,
                ),
              ),
              const SizedBox(height: 8),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: DesaColors.creamBg,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: DesaColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: (widget.latest.changelog.isNotEmpty
                          ? widget.latest.changelog
                          : ['Peningkatan performa & fitur terbaru Smart Desa Kediren.'])
                      .map(
                        (item) => Padding(
                          padding: const EdgeInsets.only(bottom: 6),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Padding(
                                padding: EdgeInsets.only(top: 2),
                                child: Icon(
                                  Icons.check_circle_rounded,
                                  size: 14,
                                  color: DesaColors.leaf,
                                ),
                              ),
                              const SizedBox(width: 7),
                              Expanded(
                                child: Text(
                                  item,
                                  style: const TextStyle(
                                    fontSize: 12,
                                    color: DesaColors.ink,
                                    height: 1.35,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      )
                      .toList(),
                ),
              ),

              if (_downloading || _statusMessage != null) ...[
                const SizedBox(height: 14),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: _hasError ? DesaColors.terracottaSoft : DesaColors.sage,
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              _statusMessage ?? 'Mengunduh...',
                              style: TextStyle(
                                fontSize: 11.5,
                                fontWeight: FontWeight.w700,
                                color: _hasError ? DesaColors.terracotta : DesaColors.forest,
                              ),
                            ),
                          ),
                          if (pct != null && !_hasError)
                            Padding(
                              padding: const EdgeInsets.only(left: 8),
                              child: Text(
                                '$pct%',
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w900,
                                  color: DesaColors.forest,
                                ),
                              ),
                            ),
                        ],
                      ),
                      if (_downloading) ...[
                        const SizedBox(height: 8),
                        ClipRRect(
                          borderRadius: BorderRadius.circular(8),
                          child: LinearProgressIndicator(
                            value: _progress,
                            minHeight: 8,
                            backgroundColor: Colors.white,
                            color: DesaColors.forest,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          _totalBytes > 0
                              ? '${_formatMb(_receivedBytes)} / ${_formatMb(_totalBytes)}'
                              : '${_formatMb(_receivedBytes)} diunduh...',
                          style: const TextStyle(
                            fontSize: 11,
                            color: DesaColors.mutedInk,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                      if (_hasError) ...[
                        const SizedBox(height: 8),
                        TextButton.icon(
                          onPressed: _openBrowserFallback,
                          style: TextButton.styleFrom(
                            padding: EdgeInsets.zero,
                            foregroundColor: DesaColors.forest,
                          ),
                          icon: const Icon(Icons.open_in_browser_rounded, size: 16),
                          label: const Text(
                            'Unduh APK lewat Browser',
                            style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            ],
          ),
        ),
        actions: [
          if (!_downloading && !widget.latest.forceUpdate)
            TextButton(
              onPressed: () => Navigator.of(context).pop(),
              child: const Text(
                'Nanti',
                style: TextStyle(
                  color: DesaColors.mutedInk,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ElevatedButton.icon(
            onPressed: _downloading ? null : _startDownload,
            style: ElevatedButton.styleFrom(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            ),
            icon: _downloading
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                  )
                : const Icon(Icons.system_update_rounded, size: 18),
            label: Text(
              _downloading
                  ? 'Mengunduh...'
                  : _hasError
                      ? 'Coba Lagi'
                      : 'Perbarui',
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ),
        ],
      ),
    );
  }
}
