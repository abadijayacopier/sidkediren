import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';

class ChatAdminScreen extends StatefulWidget {
  final MobileUser user;

  const ChatAdminScreen({super.key, required this.user});

  @override
  State<ChatAdminScreen> createState() => _ChatAdminScreenState();
}

class _ChatAdminScreenState extends State<ChatAdminScreen> {
  bool _loading = true;
  String? _error;
  List<dynamic> _sessions = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    final res = await ApiService.getJson('/api/mobile/chat-admin');
    if (!mounted) return;
    if (res['success'] == false) {
      setState(() {
        _error = (res['error'] ?? 'Gagal memuat kotak masuk Chat AI.').toString();
        _loading = false;
      });
      return;
    }
    setState(() {
      _sessions = (res['data'] as List?) ?? [];
      _loading = false;
    });
  }

  void _openSessionSheet(Map<String, dynamic> session) {
    final replyCtrl = TextEditingController();
    final msgs = (session['messages'] as List?) ?? [];
    bool sending = false;

    showDesaFormSheet<void>(
      context,
      title: (session['pengirimNama'] ?? 'Warga').toString(),
      subtitle: '${session['sessionCode']} • ${session['channel'] ?? 'ANDROID'}',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            constraints: const BoxConstraints(maxHeight: 280),
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: DesaColors.canvasGrey,
              borderRadius: BorderRadius.circular(16),
            ),
            child: msgs.isEmpty
                ? const Center(child: Text('Belum ada pesan.', style: TextStyle(fontSize: 12, color: DesaColors.mutedInk)))
                : ListView.builder(
                    shrinkWrap: true,
                    itemCount: msgs.length,
                    itemBuilder: (_, i) {
                      final m = Map<String, dynamic>.from(msgs[i] as Map);
                      final sender = (m['sender'] ?? 'USER').toString();
                      final isAdmin = sender == 'ADMIN' || sender == 'AI';
                      return Align(
                        alignment: isAdmin ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 8),
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                          decoration: BoxDecoration(
                            color: sender == 'ADMIN'
                                ? DesaColors.goGreen
                                : sender == 'AI'
                                    ? DesaColors.goTealSoft
                                    : DesaColors.surfaceWhite,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                sender,
                                style: TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w800,
                                  color: sender == 'ADMIN' ? const Color(0xFFD8F3DC) : DesaColors.mutedInk,
                                ),
                              ),
                              Text(
                                (m['content'] ?? '').toString(),
                                style: TextStyle(
                                  fontSize: 12.5,
                                  color: sender == 'ADMIN' ? Colors.white : DesaColors.ink,
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: replyCtrl,
            maxLines: 2,
            decoration: const InputDecoration(labelText: 'Balasan Admin Desa'),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: sending
                      ? null
                      : () async {
                          setModalState(() => sending = true);
                          final res = await ApiService.postJson('/api/mobile/chat-admin', {
                            'sessionId': session['id'],
                            'status': 'Selesai',
                          });
                          if (!ctx.mounted) return;
                          if (res['success'] == true) {
                            Navigator.pop(ctx);
                            showDesaSnack(context, 'Sesi ditandai selesai.');
                            _load();
                          } else {
                            setModalState(() => sending = false);
                          }
                        },
                  child: const Text('Tandai Selesai'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: sending
                      ? null
                      : () async {
                          if (replyCtrl.text.trim().isEmpty) return;
                          setModalState(() => sending = true);
                          final res = await ApiService.postJson('/api/mobile/chat-admin', {
                            'sessionId': session['id'],
                            'reply': replyCtrl.text.trim(),
                          });
                          if (!ctx.mounted) return;
                          if (res['success'] == true) {
                            Navigator.pop(ctx);
                            showDesaSnack(context, 'Balasan Admin terkirim ke Warga.');
                            _load();
                          } else {
                            setModalState(() => sending = false);
                            showDesaSnack(context, (res['error'] ?? 'Gagal mengirim').toString(), isError: true);
                          }
                        },
                  icon: const Icon(Icons.send_rounded, size: 16),
                  label: const Text('Kirim'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Inbox Eskalasi Chat AI'),
        actions: [IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _load)],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
          : _error != null
              ? DesaErrorState(message: _error!, onRetry: _load)
              : RefreshIndicator(
                  color: DesaColors.goGreen,
                  onRefresh: _load,
                  child: ListView(
                    primary: false,
                    padding: const EdgeInsets.all(16),
                    children: _sessions.isEmpty
                        ? [
                            const DesaEmptyState(
                              icon: Icons.support_agent_rounded,
                              title: 'Belum Ada Sesi Chat',
                              subtitle: 'Percakapan warga yang meminta bantuan langsung Admin Desa akan tampil di sini.',
                            ),
                          ]
                        : _sessions.map((raw) {
                            final s = Map<String, dynamic>.from(raw as Map);
                            final isEsc = s['eskalasiAdmin'] == true;
                            final msgs = (s['messages'] as List?) ?? [];
                            final lastMsg = msgs.isNotEmpty ? (msgs.last['content'] ?? '').toString() : 'Belum ada pesan';
                            return Padding(
                              padding: const EdgeInsets.only(bottom: 10),
                              child: DesaCard(
                                borderColor: isEsc ? DesaColors.goOrange : null,
                                onTap: () => _openSessionSheet(s),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      children: [
                                        Expanded(child: Text((s['pengirimNama'] ?? 'Warga').toString(), style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800))),
                                        DesaStatusBadge.fromStatus(isEsc ? 'Eskalasi' : (s['status'] ?? 'Aktif').toString()),
                                      ],
                                    ),
                                    const SizedBox(height: 4),
                                    Text(lastMsg, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12.5, color: DesaColors.mutedInk)),
                                    const SizedBox(height: 4),
                                    Text('${s['channel'] ?? 'ANDROID'} • ${msgs.length} pesan • ${formatShortDate(s['updatedAt'])}', style: const TextStyle(fontSize: 11, color: DesaColors.mutedInk)),
                                  ],
                                ),
                              ),
                            );
                          }).toList(),
                  ),
                ),
    );
  }
}
