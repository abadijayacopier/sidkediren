import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';

class ChatAiScreen extends StatefulWidget {
  final MobileUser user;

  const ChatAiScreen({super.key, required this.user});

  @override
  State<ChatAiScreen> createState() => _ChatAiScreenState();
}

class _ChatAiScreenState extends State<ChatAiScreen> {
  final _msgCtrl = TextEditingController();
  final _scrollCtrl = ScrollController();
  String _sessionCode = '';
  bool _sending = false;
  bool _escalated = false;

  final List<Map<String, String>> _messages = [
    {
      'sender': 'AI',
      'content':
          'Sugeng rawuh! Saya Asisten AI Smart Desa Kediren. Silakan tanyakan syarat surat, Lapor Warga, jadwal Posyandu, atau info APBDes.',
    }
  ];

  static const List<String> _quickPrompts = [
    'Syarat buat surat SKTM / Domisili',
    'Cara kirim Lapor Warga',
    'Info Transparansi APBDes',
    'Jam layanan Balai Desa',
  ];

  @override
  void initState() {
    super.initState();
    _initSession();
  }

  @override
  void dispose() {
    _msgCtrl.dispose();
    _scrollCtrl.dispose();
    super.dispose();
  }

  Future<void> _initSession() async {
    final code = await ApiService.getOrCreateChatSessionCode();
    _sessionCode = code;
    await _syncHistory();
  }

  Future<void> _syncHistory() async {
    if (_sessionCode.isEmpty) return;
    try {
      final data = await ApiService.fetchChatHistory(_sessionCode);
      final list = (data['messages'] as List<dynamic>?) ?? [];
      if (list.isNotEmpty && mounted) {
        setState(() {
          _messages
            ..clear()
            ..addAll(list.map((e) => {
                  'sender': (e['sender'] ?? 'AI').toString(),
                  'content': (e['content'] ?? '').toString(),
                }));
          _escalated = data['eskalasiAdmin'] == true;
        });
        _scrollToBottom();
      }
    } catch (_) {}
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollCtrl.hasClients) {
        _scrollCtrl.animateTo(
          _scrollCtrl.position.maxScrollExtent,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<String> _ensureSessionCode() async {
    if (_sessionCode.isEmpty) {
      _sessionCode = await ApiService.getOrCreateChatSessionCode();
    }
    return _sessionCode;
  }

  Future<void> _send(String text) async {
    final clean = text.trim();
    if (clean.isEmpty || _sending) return;

    setState(() {
      _messages.add({'sender': 'USER', 'content': clean});
      _msgCtrl.clear();
      _sending = true;
    });
    _scrollToBottom();

    try {
      final sessionCode = await _ensureSessionCode();
      final res = await ApiService.sendChatAi(
        sessionCode: sessionCode,
        message: clean,
        pengirimNama: widget.user.name,
        pengirimNik: widget.user.nik,
        pengirimRole: widget.user.role,
      );
      if (mounted) {
        setState(() {
          _messages.add({
            'sender': 'AI',
            'content': (res['reply'] ?? res['error'] ?? 'Maaf, coba beberapa saat lagi.').toString(),
          });
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _messages.add({
            'sender': 'AI',
            'content': 'Gagal terhubung ke server AI Desa. Periksa koneksi internet Anda.',
          });
        });
      }
    } finally {
      if (mounted) {
        setState(() => _sending = false);
        _scrollToBottom();
      }
    }
  }

  Future<void> _escalateToAdmin() async {
    if (_sending) return;
    setState(() => _sending = true);
    try {
      final sessionCode = await _ensureSessionCode();
      final res = await ApiService.sendChatAi(
        sessionCode: sessionCode,
        escalate: true,
        pengirimNama: widget.user.name,
        pengirimNik: widget.user.nik,
        pengirimRole: widget.user.role,
      );
      if (mounted) {
        setState(() {
          _escalated = true;
          if (res['reply'] != null) {
            _messages.add({'sender': 'AI', 'content': res['reply'].toString()});
          }
        });
        _scrollToBottom();
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Gagal menghubungkan ke Admin Desa. Periksa koneksi internet Anda.'),
            backgroundColor: DesaColors.terracotta,
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  Future<void> _openWa() async {
    try {
      final ok = await launchUrl(
        Uri.parse('https://wa.me/6285655620979'),
        mode: LaunchMode.externalApplication,
      );
      if (!ok && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Tidak dapat membuka WhatsApp.'),
            backgroundColor: DesaColors.terracotta,
          ),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Gagal membuka WhatsApp.'),
            backgroundColor: DesaColors.terracotta,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final keyboardOpen = MediaQuery.viewInsetsOf(context).bottom > 0;

    return Column(
      children: [
        // Top Action Strip
        Container(
          color: DesaColors.ivorySurface,
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          child: Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: _sending ? null : _escalateToAdmin,
                  style: OutlinedButton.styleFrom(
                    foregroundColor: DesaColors.harvestGold,
                    side: const BorderSide(color: DesaColors.harvestGold),
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  icon: const Icon(Icons.support_agent_rounded, size: 17),
                  label: Text(
                    _escalated ? 'Menunggu Admin Desa' : 'Hubungkan Admin Desa',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filledTonal(
                onPressed: _syncHistory,
                tooltip: 'Muat balasan terbaru',
                icon: const Icon(Icons.refresh_rounded, color: DesaColors.forest),
              ),
              const SizedBox(width: 4),
              IconButton.filled(
                onPressed: _openWa,
                style: IconButton.styleFrom(backgroundColor: DesaColors.forest),
                tooltip: 'WhatsApp Admin',
                icon: const Icon(Icons.chat_rounded, color: Colors.white, size: 18),
              ),
            ],
          ),
        ),

        // Message List
        Expanded(
          child: ListView.builder(
            controller: _scrollCtrl,
            padding: const EdgeInsets.all(14),
            itemCount: _messages.length + (_sending ? 1 : 0),
            itemBuilder: (_, idx) {
              if (_sending && idx == _messages.length) {
                return const Align(
                  alignment: Alignment.centerLeft,
                  child: Padding(
                    padding: EdgeInsets.all(8),
                    child: Text(
                      'Asisten AI sedang mengetik...',
                      style: TextStyle(fontSize: 12, color: DesaColors.mutedInk),
                    ),
                  ),
                );
              }
              final msg = _messages[idx];
              final isUser = msg['sender'] == 'USER';
              final isAdmin = msg['sender'] == 'ADMIN';
              final cleanText = (msg['content'] ?? '').replaceAll('**', '');

              return Align(
                alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                child: Container(
                  margin: const EdgeInsets.only(bottom: 10),
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  constraints: BoxConstraints(
                    maxWidth: MediaQuery.sizeOf(context).width * 0.8,
                  ),
                  decoration: BoxDecoration(
                    color: isUser
                        ? DesaColors.forest
                        : isAdmin
                            ? DesaColors.harvestSoft
                            : DesaColors.ivorySurface,
                    borderRadius: BorderRadius.circular(18),
                    border: isUser ? null : Border.all(color: DesaColors.border),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (isAdmin)
                        const Padding(
                          padding: EdgeInsets.only(bottom: 4),
                          child: Text(
                            'ADMIN DESA KEDIREN',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w800,
                              color: DesaColors.harvestGold,
                            ),
                          ),
                        ),
                      Text(
                        cleanText,
                        style: TextStyle(
                          fontSize: 13,
                          height: 1.4,
                          color: isUser ? Colors.white : DesaColors.ink,
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),

        // Quick Prompts (dynamic height — safe at 1.3x+ text scale)
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.fromLTRB(12, 4, 12, 6),
          child: Row(
            children: List.generate(_quickPrompts.length, (idx) {
              return Padding(
                padding: EdgeInsets.only(right: idx == _quickPrompts.length - 1 ? 0 : 6),
                child: ActionChip(
                  backgroundColor: DesaColors.ivorySurface,
                  side: const BorderSide(color: DesaColors.border),
                  label: Text(
                    _quickPrompts[idx],
                    style: const TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: DesaColors.forest,
                    ),
                  ),
                  onPressed: _sending ? null : () => _send(_quickPrompts[idx]),
                ),
              );
            }),
          ),
        ),

        // Input Composer
        SafeArea(
          top: false,
          bottom: keyboardOpen,
          child: Container(
            padding: const EdgeInsets.fromLTRB(12, 8, 12, 10),
            color: DesaColors.ivorySurface,
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _msgCtrl,
                    textInputAction: TextInputAction.send,
                    onSubmitted: _send,
                    decoration: const InputDecoration(
                      hintText: 'Tulis pertanyaan ke Asisten AI Desa...',
                      isDense: true,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  onPressed: _sending ? null : () => _send(_msgCtrl.text),
                  tooltip: 'Kirim pesan',
                  style: IconButton.styleFrom(
                    backgroundColor: DesaColors.forest,
                    minimumSize: const Size(48, 48),
                  ),
                  icon: const Icon(Icons.send_rounded, color: Colors.white),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
