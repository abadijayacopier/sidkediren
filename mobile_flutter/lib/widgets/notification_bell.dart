import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';
import '../services/update_service.dart';
import '../theme/desa_theme.dart';
import 'update_dialog.dart';

class NotificationBell extends StatefulWidget {
  final void Function(String notifType)? onTapNotification;

  const NotificationBell({super.key, this.onTapNotification});

  @override
  State<NotificationBell> createState() => _NotificationBellState();
}

class _NotificationBellState extends State<NotificationBell> {
  static const String _readKey = 'sid_mobile_read_notif_ids';

  List<Map<String, dynamic>> _items = [];
  Set<String> _readIds = {};
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  Future<void> _loadNotifications() async {
    if (_loading) return;
    setState(() => _loading = true);
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedRead = prefs.getStringList(_readKey) ?? [];
      final installed = await UpdateService.getInstalledInfo();
      final res = await ApiService.fetchNotifications(installed.buildNumber);
      final rawItems = (res['items'] as List<dynamic>?) ?? [];

      if (mounted) {
        setState(() {
          _readIds = savedRead.toSet();
          _items = rawItems.map((e) => Map<String, dynamic>.from(e as Map)).toList();
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  int get _unreadCount =>
      _items.where((item) => !_readIds.contains((item['id'] ?? '').toString())).length;

  Future<void> _markAllRead() async {
    final allIds = _items.map((e) => (e['id'] ?? '').toString()).toSet();
    final merged = {..._readIds, ...allIds};
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_readKey, merged.take(150).toList());
    if (mounted) {
      setState(() => _readIds = merged);
    }
  }

  Future<void> _markOneRead(String id) async {
    if (_readIds.contains(id)) return;
    final updated = {..._readIds, id};
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_readKey, updated.take(150).toList());
    if (mounted) {
      setState(() => _readIds = updated);
    }
  }

  IconData _iconFor(String type) {
    switch (type) {
      case 'UPDATE':
        return Icons.system_update_rounded;
      case 'SURAT':
        return Icons.description_rounded;
      case 'LAPOR':
        return Icons.campaign_rounded;
      default:
        return Icons.newspaper_rounded;
    }
  }

  Color _bgFor(String type) {
    switch (type) {
      case 'UPDATE':
        return DesaColors.harvestSoft;
      case 'SURAT':
        return DesaColors.sage;
      case 'LAPOR':
        return DesaColors.terracottaSoft;
      default:
        return DesaColors.creamBg;
    }
  }

  Color _fgFor(String type) {
    switch (type) {
      case 'UPDATE':
        return DesaColors.harvestGold;
      case 'SURAT':
        return DesaColors.forest;
      case 'LAPOR':
        return DesaColors.terracotta;
      default:
        return DesaColors.leaf;
    }
  }

  void _openSheet() {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: DesaColors.ivorySurface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) {
        var initialRefreshTriggered = false;
        return StatefulBuilder(
          builder: (ctx, setSheetState) {
            if (!initialRefreshTriggered) {
              initialRefreshTriggered = true;
              _loadNotifications().then((_) {
                if (ctx.mounted) setSheetState(() {});
              });
            }
            return SafeArea(
              top: false,
              child: DraggableScrollableSheet(
                expand: false,
                initialChildSize: 0.72,
                minChildSize: 0.45,
                maxChildSize: 0.92,
                builder: (_, scrollCtrl) {
                  return Column(
                    children: [
                      const SizedBox(height: 10),
                      Container(
                        width: 42,
                        height: 4,
                        decoration: BoxDecoration(
                          color: DesaColors.border,
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                      Padding(
                        padding: const EdgeInsets.fromLTRB(16, 12, 8, 8),
                        child: Row(
                          children: [
                            const Icon(Icons.notifications_active_rounded,
                                color: DesaColors.forest, size: 22),
                            const SizedBox(width: 8),
                            const Expanded(
                              child: Text(
                                'Notifikasi Smart Desa',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w800,
                                  color: DesaColors.ink,
                                ),
                              ),
                            ),
                            if (_unreadCount > 0)
                              TextButton(
                                style: TextButton.styleFrom(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                                  minimumSize: const Size(0, 36),
                                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                ),
                                onPressed: () async {
                                  await _markAllRead();
                                  if (ctx.mounted) setSheetState(() {});
                                },
                                child: const Text(
                                  'Tandai Dibaca',
                                  maxLines: 1,
                                  style: TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w800,
                                    color: DesaColors.leaf,
                                  ),
                                ),
                              ),
                            IconButton(
                              tooltip: 'Muat ulang notifikasi',
                              onPressed: () async {
                                await _loadNotifications();
                                if (ctx.mounted) setSheetState(() {});
                              },
                              icon: const Icon(Icons.refresh_rounded, color: DesaColors.forest),
                            ),
                          ],
                        ),
                      ),
                      const Divider(height: 1, color: DesaColors.border),
                      Expanded(
                        child: _loading && _items.isEmpty
                            ? const Center(
                                child: CircularProgressIndicator(color: DesaColors.forest),
                              )
                            : _items.isEmpty
                                ? const Center(
                                    child: Padding(
                                      padding: EdgeInsets.all(24),
                                      child: Text(
                                        'Belum ada notifikasi terbaru dari Desa Kediren.',
                                        textAlign: TextAlign.center,
                                        style: TextStyle(
                                          fontSize: 13,
                                          color: DesaColors.mutedInk,
                                        ),
                                      ),
                                    ),
                                  )
                                : ListView.separated(
                                    controller: scrollCtrl,
                                    padding: const EdgeInsets.all(14),
                                    itemCount: _items.length,
                                    separatorBuilder: (_, __) => const SizedBox(height: 10),
                                    itemBuilder: (_, idx) {
                                      final item = _items[idx];
                                      final id = (item['id'] ?? '$idx').toString();
                                      final type = (item['type'] ?? 'BERITA').toString();
                                      final isUnread = !_readIds.contains(id);

                                    return InkWell(
                                      borderRadius: BorderRadius.circular(18),
                                      onTap: () async {
                                        await _markOneRead(id);
                                        if (!ctx.mounted) return;
                                        Navigator.pop(ctx);
                                        if (type == 'UPDATE') {
                                          if (mounted) {
                                            await UpdateDialog.checkAndPrompt(
                                              context,
                                              silentIfUpToDate: false,
                                            );
                                          }
                                        } else {
                                          widget.onTapNotification?.call(type);
                                        }
                                      },
                                      child: Container(
                                        padding: const EdgeInsets.all(14),
                                        decoration: BoxDecoration(
                                          color: isUnread
                                              ? DesaColors.sage.withAlpha(110)
                                              : DesaColors.creamBg,
                                          borderRadius: BorderRadius.circular(18),
                                          border: Border.all(
                                            color: isUnread
                                                ? DesaColors.leaf.withAlpha(120)
                                                : DesaColors.border,
                                          ),
                                        ),
                                        child: Row(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            CircleAvatar(
                                              radius: 20,
                                              backgroundColor: _bgFor(type),
                                              child: Icon(
                                                _iconFor(type),
                                                color: _fgFor(type),
                                                size: 20,
                                              ),
                                            ),
                                            const SizedBox(width: 12),
                                            Expanded(
                                              child: Column(
                                                crossAxisAlignment: CrossAxisAlignment.start,
                                                children: [
                                                  Row(
                                                    children: [
                                                      Expanded(
                                                        child: Text(
                                                          (item['title'] ?? '').toString(),
                                                          style: const TextStyle(
                                                            fontSize: 13,
                                                            fontWeight: FontWeight.w800,
                                                            color: DesaColors.ink,
                                                          ),
                                                        ),
                                                      ),
                                                      if (isUnread)
                                                        Container(
                                                          width: 8,
                                                          height: 8,
                                                          decoration: const BoxDecoration(
                                                            color: DesaColors.terracotta,
                                                            shape: BoxShape.circle,
                                                          ),
                                                        ),
                                                    ],
                                                  ),
                                                  const SizedBox(height: 4),
                                                  Text(
                                                    (item['body'] ?? '').toString(),
                                                    maxLines: 3,
                                                    overflow: TextOverflow.ellipsis,
                                                    style: const TextStyle(
                                                      fontSize: 12,
                                                      color: DesaColors.mutedInk,
                                                      height: 1.35,
                                                    ),
                                                  ),
                                                  const SizedBox(height: 6),
                                                  Container(
                                                    padding: const EdgeInsets.symmetric(
                                                      horizontal: 8,
                                                      vertical: 2.5,
                                                    ),
                                                    decoration: BoxDecoration(
                                                      color: _bgFor(type),
                                                      borderRadius: BorderRadius.circular(8),
                                                    ),
                                                    child: Text(
                                                      (item['badge'] ?? type).toString(),
                                                      style: TextStyle(
                                                        fontSize: 10,
                                                        fontWeight: FontWeight.w800,
                                                        color: _fgFor(type),
                                                      ),
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    );
                                  },
                                ),
                    ),
                  ],
                );
              },
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final unread = _unreadCount;
    return IconButton(
      onPressed: _openSheet,
      tooltip: 'Notifikasi Smart Desa',
      icon: Stack(
        clipBehavior: Clip.none,
        children: [
          const Icon(Icons.notifications_outlined, color: Colors.white, size: 25),
          if (unread > 0)
            Positioned(
              right: -4,
              top: -4,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1.5),
                decoration: BoxDecoration(
                  color: DesaColors.terracotta,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: DesaColors.forest, width: 1.5),
                ),
                constraints: const BoxConstraints(minWidth: 18, minHeight: 16),
                child: Text(
                  unread > 9 ? '9+' : '$unread',
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 9.5,
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
