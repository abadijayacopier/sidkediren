import 'package:flutter/material.dart';
import '../../config/app_version.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';
import '../penduduk/penduduk_hub_screen.dart';

// ── 1. Akun & Keamanan (Ubah PIN Warga / Ganti Password Pengurus) ───────────

class AccountSecurityScreen extends StatefulWidget {
  final MobileUser user;

  const AccountSecurityScreen({super.key, required this.user});

  @override
  State<AccountSecurityScreen> createState() => _AccountSecurityScreenState();
}

class _AccountSecurityScreenState extends State<AccountSecurityScreen> {
  final _oldCtrl = TextEditingController();
  final _newCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();
  bool _saving = false;

  @override
  void dispose() {
    _oldCtrl.dispose();
    _newCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final isWarga = widget.user.isWarga;
    if (_oldCtrl.text.trim().isEmpty || _newCtrl.text.trim().isEmpty) {
      showDesaSnack(context, 'Semua kolom wajib diisi.', isError: true);
      return;
    }
    if (_newCtrl.text.trim() != _confirmCtrl.text.trim()) {
      showDesaSnack(context, 'Konfirmasi tidak cocok.', isError: true);
      return;
    }
    setState(() => _saving = true);
    final res = isWarga
        ? await ApiService.postJson('/api/mobile/auth/change-pin', {
            'oldPin': _oldCtrl.text.trim(),
            'newPin': _newCtrl.text.trim(),
          })
        : await ApiService.postJson('/api/mobile/auth/change-password', {
            'oldPassword': _oldCtrl.text,
            'newPassword': _newCtrl.text,
          });
    if (!mounted) return;
    setState(() => _saving = false);
    if (res['success'] == true) {
      _oldCtrl.clear();
      _newCtrl.clear();
      _confirmCtrl.clear();
      showDesaSnack(
        context,
        isWarga ? 'PIN Akses Warga berhasil diperbarui!' : 'Password Pengurus berhasil diperbarui!',
      );
    } else {
      showDesaSnack(context, (res['error'] ?? 'Gagal memperbarui keamanan akun.').toString(), isError: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isWarga = widget.user.isWarga;
    return Scaffold(
      appBar: AppBar(title: Text(isWarga ? 'Keamanan & PIN Warga' : 'Keamanan Akun Pengurus')),
      body: ListView(
        primary: false,
        padding: const EdgeInsets.all(16),
        children: [
          DesaCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(widget.user.name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                const SizedBox(height: 4),
                Text(
                  isWarga
                      ? 'NIK: ${widget.user.nik ?? '-'} • KK: ${widget.user.noKk ?? '-'}'
                      : 'Username: ${widget.user.username ?? '-'} • Peran: ${widget.user.role}',
                  style: const TextStyle(fontSize: 12.5, color: DesaColors.mutedInk),
                ),
                if (isWarga) ...[
                  const SizedBox(height: 12),
                  OutlinedButton.icon(
                    onPressed: () => Navigator.push(
                      context,
                      MaterialPageRoute(builder: (_) => PendudukHubScreen(user: widget.user)),
                    ),
                    icon: const Icon(Icons.family_restroom_rounded, size: 18),
                    label: const Text('Lihat Kartu Keluarga Saya'),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 14),
          DesaCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  isWarga ? 'Ubah PIN Login (6 Karakter)' : 'Ganti Password Akun',
                  style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _oldCtrl,
                  obscureText: true,
                  decoration: InputDecoration(labelText: isWarga ? 'PIN Lama *' : 'Password Lama *'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _newCtrl,
                  obscureText: true,
                  decoration: InputDecoration(labelText: isWarga ? 'PIN Baru (6 karakter) *' : 'Password Baru (min 6 karakter) *'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _confirmCtrl,
                  obscureText: true,
                  decoration: InputDecoration(labelText: isWarga ? 'Ulangi PIN Baru *' : 'Ulangi Password Baru *'),
                ),
                const SizedBox(height: 16),
                ElevatedButton.icon(
                  onPressed: _saving ? null : _submit,
                  icon: const Icon(Icons.lock_reset_rounded, size: 18),
                  label: Text(_saving ? 'Menyimpan...' : 'Simpan Perubahan'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// ── 2. Profil Desa & Kop Surat ──────────────────────────────────────────────

class ProfilKopSettingsScreen extends StatefulWidget {
  final MobileUser user;

  const ProfilKopSettingsScreen({super.key, required this.user});

  @override
  State<ProfilKopSettingsScreen> createState() => _ProfilKopSettingsScreenState();
}

class _ProfilKopSettingsScreenState extends State<ProfilKopSettingsScreen> {
  bool _loading = true;
  bool _saving = false;
  final _namaCtrl = TextEditingController();
  final _kodeCtrl = TextEditingController();
  final _kadesCtrl = TextEditingController();
  final _nipCtrl = TextEditingController();
  final _alamatCtrl = TextEditingController();
  final _telpCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _visiCtrl = TextEditingController();
  final _misiCtrl = TextEditingController();
  final _runningCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _namaCtrl.dispose();
    _kodeCtrl.dispose();
    _kadesCtrl.dispose();
    _nipCtrl.dispose();
    _alamatCtrl.dispose();
    _telpCtrl.dispose();
    _emailCtrl.dispose();
    _visiCtrl.dispose();
    _misiCtrl.dispose();
    _runningCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    final res = await ApiService.getJson('/api/mobile/settings/profil');
    if (!mounted) return;
    final p = Map<String, dynamic>.from((res['profil'] as Map?) ?? {});
    _namaCtrl.text = (p['namaDesa'] ?? 'Kediren').toString();
    _kodeCtrl.text = (p['kodeDesa'] ?? '').toString();
    _kadesCtrl.text = (p['namaKepalaDesa'] ?? '').toString();
    _nipCtrl.text = (p['nipKepalaDesa'] ?? '').toString();
    _alamatCtrl.text = (p['alamat'] ?? '').toString();
    _telpCtrl.text = (p['telepon'] ?? '').toString();
    _emailCtrl.text = (p['email'] ?? '').toString();
    _visiCtrl.text = (p['visi'] ?? '').toString();
    _misiCtrl.text = (p['misi'] ?? '').toString();
    _runningCtrl.text = (p['runningText'] ?? '').toString();
    setState(() => _loading = false);
  }

  Future<void> _save() async {
    setState(() => _saving = true);
    final res = await ApiService.putJson('/api/mobile/settings/profil', {
      'namaDesa': _namaCtrl.text.trim(),
      'kodeDesa': _kodeCtrl.text.trim(),
      'namaKepalaDesa': _kadesCtrl.text.trim(),
      'nipKepalaDesa': _nipCtrl.text.trim(),
      'alamat': _alamatCtrl.text.trim(),
      'telepon': _telpCtrl.text.trim(),
      'email': _emailCtrl.text.trim(),
      'visi': _visiCtrl.text.trim(),
      'misi': _misiCtrl.text.trim(),
      'runningText': _runningCtrl.text.trim(),
    });
    if (!mounted) return;
    setState(() => _saving = false);
    if (res['success'] == true) {
      showDesaSnack(context, 'Profil & Kop Surat Desa berhasil disimpan!');
    } else {
      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Identitas & Kop Surat Desa')),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
          : ListView(
              primary: false,
              padding: const EdgeInsets.all(16),
              children: [
                TextField(controller: _namaCtrl, decoration: const InputDecoration(labelText: 'Nama Desa *')),
                const SizedBox(height: 10),
                TextField(controller: _kodeCtrl, decoration: const InputDecoration(labelText: 'Kode Wilayah Desa (Kemendagri)')),
                const SizedBox(height: 10),
                TextField(controller: _kadesCtrl, decoration: const InputDecoration(labelText: 'Nama Kepala Desa')),
                const SizedBox(height: 10),
                TextField(controller: _nipCtrl, decoration: const InputDecoration(labelText: 'NIP / NIAP Kepala Desa')),
                const SizedBox(height: 10),
                TextField(controller: _alamatCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Alamat Kantor Desa')),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(child: TextField(controller: _telpCtrl, decoration: const InputDecoration(labelText: 'Telepon / WA'))),
                    const SizedBox(width: 8),
                    Expanded(child: TextField(controller: _emailCtrl, decoration: const InputDecoration(labelText: 'Email Desa'))),
                  ],
                ),
                const SizedBox(height: 10),
                TextField(controller: _visiCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Visi Desa')),
                const SizedBox(height: 10),
                TextField(controller: _misiCtrl, maxLines: 3, decoration: const InputDecoration(labelText: 'Misi Desa')),
                const SizedBox(height: 10),
                TextField(controller: _runningCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Running Text Pengumuman')),
                const SizedBox(height: 18),
                ElevatedButton.icon(
                  onPressed: _saving ? null : _save,
                  icon: const Icon(Icons.save_rounded, size: 18),
                  label: Text(_saving ? 'Menyimpan...' : 'Simpan Profil Desa'),
                ),
              ],
            ),
    );
  }
}

// ── 3. Struktur Organisasi & Perangkat Desa ─────────────────────────────────

class StrukturSettingsScreen extends StatefulWidget {
  final MobileUser user;

  const StrukturSettingsScreen({super.key, required this.user});

  @override
  State<StrukturSettingsScreen> createState() => _StrukturSettingsScreenState();
}

class _StrukturSettingsScreenState extends State<StrukturSettingsScreen> {
  bool _loading = true;
  List<dynamic> _items = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    final res = await ApiService.getJson('/api/mobile/settings/profil');
    if (!mounted) return;
    setState(() {
      _items = (res['struktur'] as List?) ?? [];
      _loading = false;
    });
  }

  void _openEditor({Map<String, dynamic>? existing}) {
    final jabCtrl = TextEditingController(text: (existing?['namaJabatan'] ?? '').toString());
    final namaCtrl = TextEditingController(text: (existing?['namaPejabat'] ?? '').toString());
    final nikCtrl = TextEditingController(text: (existing?['nikPejabat'] ?? '').toString());
    String kategori = (existing?['kategori'] ?? 'PEMERINTAH').toString();
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Tambah Jabatan Perangkat' : 'Edit Struktur Perangkat',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: jabCtrl, decoration: const InputDecoration(labelText: 'Nama Jabatan (cth: Sekretaris Desa) *')),
          const SizedBox(height: 10),
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Pejabat *')),
          const SizedBox(height: 10),
          TextField(controller: nikCtrl, keyboardType: TextInputType.number, maxLength: 16, decoration: const InputDecoration(labelText: 'NIK Pejabat (opsional)', counterText: '')),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: ['PEMERINTAH', 'BPD', 'LPMD', 'PKK', 'KARANG_TARUNA'].contains(kategori) ? kategori : 'PEMERINTAH',
            decoration: const InputDecoration(labelText: 'Kategori Lembaga'),
            items: const ['PEMERINTAH', 'BPD', 'LPMD', 'PKK', 'KARANG_TARUNA']
                .map((k) => DropdownMenuItem(value: k, child: Text(k)))
                .toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => kategori = v);
            },
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (jabCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final res = await ApiService.putJson('/api/mobile/settings/profil', {
                      'entity': 'struktur',
                      if (existing != null) 'jabatanId': existing['id'],
                      if (existing?['perangkatId'] != null) 'perangkatId': existing!['perangkatId'],
                      'namaJabatan': jabCtrl.text.trim(),
                      'namaPejabat': namaCtrl.text.trim(),
                      'nikPejabat': nikCtrl.text.trim(),
                      'kategori': kategori,
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Struktur perangkat disimpan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Struktur'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Struktur Perangkat Desa')),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
          : ListView(
              primary: false,
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
              children: _items.map((raw) {
                final item = Map<String, dynamic>.from(raw as Map);
                return Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: DesaCard(
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text((item['namaJabatan'] ?? '-').toString(), style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                              Text('${item['namaPejabat'] ?? '-'} • ${item['kategori'] ?? 'PEMERINTAH'}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                            ],
                          ),
                        ),
                        IconButton(icon: const Icon(Icons.edit_outlined, color: DesaColors.goTealDark), onPressed: () => _openEditor(existing: item)),
                        IconButton(
                          icon: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed),
                          onPressed: () async {
                            final ok = await confirmDesaDelete(context, title: 'Hapus Jabatan?', message: '${item['namaJabatan']} akan dihapus.');
                            if (!ok) return;
                            final res = await ApiService.deleteJson('/api/mobile/settings/profil?jabatanId=${item['id']}');
                            if (!mounted) return;
                            if (res['success'] == true) _load();
                          },
                        ),
                      ],
                    ),
                  ),
                );
              }).toList(),
            ),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: DesaColors.goGreen,
        foregroundColor: Colors.white,
        onPressed: () => _openEditor(),
        icon: const Icon(Icons.add_rounded),
        label: const Text('Jabatan', style: TextStyle(fontWeight: FontWeight.w800)),
      ),
    );
  }
}

// ── 4. Manajemen Pengguna & Hak Akses RBAC (12 Peran + 11 Modul) ────────────

class UsersRbacSettingsScreen extends StatefulWidget {
  final MobileUser user;

  const UsersRbacSettingsScreen({super.key, required this.user});

  @override
  State<UsersRbacSettingsScreen> createState() => _UsersRbacSettingsScreenState();
}

class _UsersRbacSettingsScreenState extends State<UsersRbacSettingsScreen> {
  static const List<String> _roles = [
    'Admin',
    'Kepala Desa',
    'Sekretaris Desa',
    'Kaur Keuangan',
    'Kaur Umum',
    'Kaur Perencanaan',
    'Kasi Pemerintahan',
    'Kasi Kesejahteraan',
    'Kasi Pelayanan',
    'Kepala Dusun',
    'Ketua RT',
    'Operator',
  ];

  static const List<String> _modules = [
    'penduduk',
    'surat',
    'keuangan',
    'transparansi',
    'lapor',
    'posyandu',
    'pkk',
    'potensi',
    'chat_ai',
    'gis',
    'pengaturan',
  ];

  bool _loading = true;
  String? _error;
  List<dynamic> _users = [];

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
    final res = await ApiService.getJson('/api/mobile/settings/users');
    if (!mounted) return;
    if (res['success'] == false) {
      setState(() {
        _error = (res['error'] ?? 'Gagal memuat daftar pengguna.').toString();
        _loading = false;
      });
      return;
    }
    setState(() {
      _users = (res['data'] as List?) ?? [];
      _loading = false;
    });
  }

  void _openUserSheet({Map<String, dynamic>? existing}) {
    final userCtrl = TextEditingController(text: (existing?['username'] ?? '').toString());
    final namaCtrl = TextEditingController(text: (existing?['namaPetugas'] ?? '').toString());
    final passCtrl = TextEditingController();
    String peran = (existing?['peran'] ?? 'Kaur Umum').toString();
    if (!_roles.contains(peran)) peran = 'Kaur Umum';
    bool isActive = existing == null ? true : existing['isActive'] != false;
    final selectedMods = Set<String>.from(
      ((existing?['aksesModul'] as List?) ?? ['surat', 'lapor']).map((e) => e.toString()),
    );
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Buat Akun Pengurus / RT' : 'Edit Hak Akses Pengguna',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: userCtrl, enabled: existing == null, decoration: const InputDecoration(labelText: 'Username Login *')),
          const SizedBox(height: 10),
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Petugas *')),
          const SizedBox(height: 10),
          TextField(
            controller: passCtrl,
            obscureText: true,
            decoration: InputDecoration(
              labelText: existing == null ? 'Password (min 6 karakter) *' : 'Password Baru (kosongkan jika tetap)',
            ),
          ),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: peran,
            isExpanded: true,
            decoration: const InputDecoration(labelText: 'Peran / Jabatan RBAC'),
            items: _roles.map((r) => DropdownMenuItem(value: r, child: Text(r))).toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => peran = v);
            },
          ),
          const SizedBox(height: 8),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Status Akun Aktif', style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700)),
            value: isActive,
            activeThumbColor: DesaColors.goGreen,
            onChanged: (v) => setModalState(() => isActive = v),
          ),
          const Text('Izin Akses Modul (11 Modul):', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800)),
          const SizedBox(height: 6),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: _modules.map((m) {
              final on = selectedMods.contains(m);
              return FilterChip(
                label: Text(m, style: TextStyle(fontSize: 11.5, color: on ? Colors.white : DesaColors.ink)),
                selected: on,
                selectedColor: DesaColors.goGreen,
                checkmarkColor: Colors.white,
                onSelected: (v) => setModalState(() {
                  if (v) selectedMods.add(m);
                  else selectedMods.remove(m);
                }),
              );
            }).toList(),
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    setModalState(() => saving = true);
                    final body = {
                      if (existing != null) 'id': existing['id'],
                      'username': userCtrl.text.trim(),
                      'namaPetugas': namaCtrl.text.trim(),
                      if (passCtrl.text.trim().isNotEmpty) 'password': passCtrl.text.trim(),
                      'peran': peran,
                      'isActive': isActive,
                      'aksesModul': selectedMods.toList(),
                    };
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/settings/users', body)
                        : await ApiService.putJson('/api/mobile/settings/users', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Akun pengurus disimpan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Akun'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Pengguna & Hak Akses RBAC')),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
          : _error != null
              ? DesaErrorState(message: _error!, onRetry: _load)
              : ListView(
                  primary: false,
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                  children: _users.map((raw) {
                    final u = Map<String, dynamic>.from(raw as Map);
                    final mods = (u['aksesModul'] as List?) ?? [];
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: DesaCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Text('${u['namaPetugas']} (@${u['username']})', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                                ),
                                DesaStatusBadge.fromStatus(u['isActive'] == true ? 'Aktif' : 'Nonaktif'),
                              ],
                            ),
                            const SizedBox(height: 4),
                            Text('Peran: ${u['peran']} • ${mods.length} modul', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 8,
                              children: [
                                OutlinedButton.icon(
                                  style: OutlinedButton.styleFrom(minimumSize: const Size(0, 32), padding: const EdgeInsets.symmetric(horizontal: 10)),
                                  onPressed: () => _openUserSheet(existing: u),
                                  icon: const Icon(Icons.edit_rounded, size: 14),
                                  label: const Text('Edit RBAC', style: TextStyle(fontSize: 11.5)),
                                ),
                                if (widget.user.isStrictAdmin)
                                  TextButton.icon(
                                    style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 32)),
                                    onPressed: () async {
                                      final ok = await confirmDesaDelete(context, title: 'Hapus Akun?', message: 'Akun @${u['username']} akan dihapus.');
                                      if (!ok) return;
                                      final res = await ApiService.deleteJson('/api/mobile/settings/users?id=${u['id']}');
                                      if (!mounted) return;
                                      if (res['success'] == true) _load();
                                      else showDesaSnack(context, (res['error'] ?? 'Gagal menghapus').toString(), isError: true);
                                    },
                                    icon: const Icon(Icons.delete_outline_rounded, size: 14),
                                    label: const Text('Hapus', style: TextStyle(fontSize: 11.5)),
                                  ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  }).toList(),
                ),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: DesaColors.goGreen,
        foregroundColor: Colors.white,
        onPressed: () => _openUserSheet(),
        icon: const Icon(Icons.person_add_rounded),
        label: const Text('Akun Baru', style: TextStyle(fontWeight: FontWeight.w800)),
      ),
    );
  }
}

// ── 5. Integrasi Cloud, AI, WA, Telegram & Google Sheets ────────────────────

class IntegrationsSettingsScreen extends StatefulWidget {
  final MobileUser user;

  const IntegrationsSettingsScreen({super.key, required this.user});

  @override
  State<IntegrationsSettingsScreen> createState() => _IntegrationsSettingsScreenState();
}

class _IntegrationsSettingsScreenState extends State<IntegrationsSettingsScreen> {
  bool _loading = true;
  bool _saving = false;
  final _geminiCtrl = TextEditingController();
  final _waCtrl = TextEditingController();
  final _tgTokenCtrl = TextEditingController();
  final _tgChatCtrl = TextEditingController();
  final _sheetsWebAppCtrl = TextEditingController();
  final _sheetsUrlCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _geminiCtrl.dispose();
    _waCtrl.dispose();
    _tgTokenCtrl.dispose();
    _tgChatCtrl.dispose();
    _sheetsWebAppCtrl.dispose();
    _sheetsUrlCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    final res = await ApiService.getJson('/api/mobile/settings/system?section=integrations');
    if (!mounted) return;
    final s = Map<String, dynamic>.from((res['settings'] as Map?) ?? {});
    final sh = Map<String, dynamic>.from((res['sheets'] as Map?) ?? {});
    _geminiCtrl.text = (s['ai_gemini'] is Map ? s['ai_gemini']['apiKey'] : s['gemini_api_key'] ?? '').toString();
    _waCtrl.text = (s['whatsapp_admin'] is Map ? s['whatsapp_admin']['number'] : s['whatsapp_number'] ?? '').toString();
    _tgTokenCtrl.text = (s['telegram'] is Map ? s['telegram']['botToken'] : '').toString();
    _tgChatCtrl.text = (s['telegram'] is Map ? s['telegram']['chatId'] : '').toString();
    _sheetsWebAppCtrl.text = (sh['webAppUrl'] ?? '').toString();
    _sheetsUrlCtrl.text = (sh['spreadsheetUrl'] ?? '').toString();
    setState(() => _loading = false);
  }

  Future<void> _saveAll() async {
    setState(() => _saving = true);
    await Future.wait([
      ApiService.putJson('/api/mobile/settings/system', {
        'key': 'ai_gemini',
        'value': {'apiKey': _geminiCtrl.text.trim()},
      }),
      ApiService.putJson('/api/mobile/settings/system', {
        'key': 'whatsapp_admin',
        'value': {'number': _waCtrl.text.trim()},
      }),
      ApiService.putJson('/api/mobile/settings/system', {
        'key': 'telegram',
        'value': {'botToken': _tgTokenCtrl.text.trim(), 'chatId': _tgChatCtrl.text.trim()},
      }),
      ApiService.putJson('/api/mobile/settings/system', {
        'key': 'google_sheets',
        'value': {
          'webAppUrl': _sheetsWebAppCtrl.text.trim(),
          'spreadsheetUrl': _sheetsUrlCtrl.text.trim(),
        },
      }),
    ]);
    if (!mounted) return;
    setState(() => _saving = false);
    showDesaSnack(context, 'Semua konfigurasi integrasi Cloud berhasil disimpan!');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Integrasi Cloud, AI & Sheets')),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
          : ListView(
              primary: false,
              padding: const EdgeInsets.all(16),
              children: [
                DesaCard(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Asisten AI & Notifikasi', style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800)),
                      const SizedBox(height: 10),
                      TextField(controller: _geminiCtrl, decoration: const InputDecoration(labelText: 'Gemini AI API Key')),
                      const SizedBox(height: 10),
                      TextField(controller: _waCtrl, decoration: const InputDecoration(labelText: 'WhatsApp Admin Desa (628xxx)')),
                      const SizedBox(height: 10),
                      TextField(controller: _tgTokenCtrl, decoration: const InputDecoration(labelText: 'Telegram Bot Token')),
                      const SizedBox(height: 10),
                      TextField(controller: _tgChatCtrl, decoration: const InputDecoration(labelText: 'Telegram Chat ID')),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                DesaCard(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Sinkronisasi Google Sheets', style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800)),
                      const SizedBox(height: 10),
                      TextField(controller: _sheetsWebAppCtrl, decoration: const InputDecoration(labelText: 'Google Apps Script WebApp URL')),
                      const SizedBox(height: 10),
                      TextField(controller: _sheetsUrlCtrl, decoration: const InputDecoration(labelText: 'Link Google Spreadsheet')),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                ElevatedButton.icon(
                  onPressed: _saving ? null : _saveAll,
                  icon: const Icon(Icons.cloud_done_rounded, size: 18),
                  label: Text(_saving ? 'Menyimpan...' : 'Simpan Semua Integrasi'),
                ),
              ],
            ),
    );
  }
}

// ── 6. Log Aktivitas, Kesehatan Neon DB & Rekap Laporan ─────────────────────

class AuditLogsLaporanScreen extends StatefulWidget {
  final MobileUser user;
  final int initialTab;

  const AuditLogsLaporanScreen({super.key, required this.user, this.initialTab = 0});

  @override
  State<AuditLogsLaporanScreen> createState() => _AuditLogsLaporanScreenState();
}

class _AuditLogsLaporanScreenState extends State<AuditLogsLaporanScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabCtrl;
  bool _loading = true;
  List<dynamic> _logs = [];
  Map<String, dynamic> _health = {};
  Map<String, dynamic> _rekap = {};

  @override
  void initState() {
    super.initState();
    _tabCtrl = TabController(length: 2, vsync: this, initialIndex: widget.initialTab.clamp(0, 1));
    _load();
  }

  @override
  void dispose() {
    _tabCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    final res = await Future.wait([
      ApiService.getJson('/api/mobile/settings/system?section=logs'),
      ApiService.getJson('/api/mobile/settings/system?section=overview'),
      ApiService.getJson('/api/mobile/settings/system?section=laporan'),
    ]);
    if (!mounted) return;
    setState(() {
      _logs = (res[0]['data'] as List?) ?? [];
      _health = Map<String, dynamic>.from((res[1]['health'] as Map?) ?? {});
      _rekap = Map<String, dynamic>.from((res[2]['rekap'] as Map?) ?? {});
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Log Aktivitas & Rekap Sistem'),
        actions: [IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _load)],
        bottom: TabBar(
          controller: _tabCtrl,
          labelColor: Colors.white,
          unselectedLabelColor: const Color(0xFFD8F3DC),
          indicatorColor: Colors.white,
          tabs: [
            Tab(text: 'Log Aktivitas (${_logs.length})'),
            const Tab(text: 'Kesehatan & Rekap'),
          ],
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
          : TabBarView(
              controller: _tabCtrl,
              children: [
                ListView(
                  primary: false,
                  padding: const EdgeInsets.all(16),
                  children: [
                    if (widget.user.isStrictAdmin && _logs.isNotEmpty) ...[
                      OutlinedButton.icon(
                        style: OutlinedButton.styleFrom(foregroundColor: DesaColors.goRed, side: const BorderSide(color: DesaColors.goRed)),
                        onPressed: () async {
                          final ok = await confirmDesaDelete(context, title: 'Bersihkan Semua Log?', message: 'Seluruh riwayat log aktivitas akan dikosongkan.', confirmLabel: 'Bersihkan');
                          if (!ok) return;
                          final res = await ApiService.deleteJson('/api/mobile/settings/system');
                          if (!mounted) return;
                          if (res['success'] == true) {
                            showDesaSnack(context, 'Log aktivitas dibersihkan.');
                            _load();
                          }
                        },
                        icon: const Icon(Icons.cleaning_services_rounded, size: 16),
                        label: const Text('Bersihkan Log Aktivitas'),
                      ),
                      const SizedBox(height: 12),
                    ],
                    ..._logs.map((raw) {
                      final l = Map<String, dynamic>.from(raw as Map);
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: DesaCard(
                          padding: const EdgeInsets.all(12),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  DesaStatusBadge(label: (l['module'] ?? 'SISTEM').toString(), color: DesaColors.goTealDark, bgColor: DesaColors.goTealSoft),
                                  const SizedBox(width: 6),
                                  DesaStatusBadge.fromStatus((l['action'] ?? 'INFO').toString()),
                                  const Spacer(),
                                  Text(formatShortDate(l['createdAt']), style: const TextStyle(fontSize: 10.5, color: DesaColors.mutedInk)),
                                ],
                              ),
                              const SizedBox(height: 6),
                              Text((l['summary'] ?? '-').toString(), style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
                              Text('Oleh: ${l['actor'] ?? '-'} (${l['role'] ?? '-'})', style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk)),
                            ],
                          ),
                        ),
                      );
                    }),
                  ],
                ),
                ListView(
                  primary: false,
                  padding: const EdgeInsets.all(16),
                  children: [
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(color: DesaColors.goGreen, borderRadius: BorderRadius.circular(20)),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('STATUS CLOUD DATABASE', style: TextStyle(color: Color(0xFFD8F3DC), fontSize: 11, fontWeight: FontWeight.w800)),
                          const SizedBox(height: 4),
                          Text('${_health['status'] ?? 'TERHUBUNG'} • ${_health['database'] ?? 'Neon PostgreSQL'}', style: const TextStyle(color: Colors.white, fontSize: 15.5, fontWeight: FontWeight.w900)),
                          Text('Latensi: ${_health['latencyMs'] ?? 0} ms • Versi Server: v${_health['appVersion'] ?? AppVersionConfig.version}', style: const TextStyle(color: Color(0xFFD8F3DC), fontSize: 12)),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),
                    const Text('Rekapitulasi Database SID Desa Kediren', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
                    const SizedBox(height: 10),
                    DesaCard(
                      child: Column(
                        children: [
                          _rekapRow('Penduduk Aktif', '${_rekap['penduduk'] ?? 0} Jiwa'),
                          _rekapRow('Kartu Keluarga', '${_rekap['keluarga'] ?? 0} KK'),
                          _rekapRow('Catatan Mutasi LAMPID', '${_rekap['mutasi'] ?? 0}'),
                          _rekapRow('Arsip Surat Keluar', '${_rekap['suratKeluar'] ?? 0}'),
                          _rekapRow('Antrean Permohonan Surat', '${_rekap['permohonan'] ?? 0}'),
                          _rekapRow('Laporan Warga', '${_rekap['lapor'] ?? 0}'),
                          _rekapRow('Transaksi Buku Kas', '${_rekap['kasCount'] ?? 0}'),
                          _rekapRow('Pos Anggaran APBDes', '${_rekap['apbdesCount'] ?? 0}'),
                          _rekapRow('Berita Smart Desa', '${_rekap['beritaCount'] ?? 0}'),
                          _rekapRow('Balita e-KMS Posyandu', '${_rekap['posyanduCount'] ?? 0}'),
                          _rekapRow('Kegiatan PKK', '${_rekap['pkkCount'] ?? 0}'),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
    );
  }

  Widget _rekapRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Expanded(child: Text(label, style: const TextStyle(fontSize: 13, color: DesaColors.mutedInk))),
          Text(value, style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: DesaColors.ink)),
        ],
      ),
    );
  }
}

// ── 7. Kontrol Rilis & Auto-Update APK Android ──────────────────────────────

class AndroidReleaseSettingsScreen extends StatefulWidget {
  final MobileUser user;

  const AndroidReleaseSettingsScreen({super.key, required this.user});

  @override
  State<AndroidReleaseSettingsScreen> createState() => _AndroidReleaseSettingsScreenState();
}

class _AndroidReleaseSettingsScreenState extends State<AndroidReleaseSettingsScreen> {
  bool _loading = true;
  bool _saving = false;
  final _verCtrl = TextEditingController();
  final _buildCtrl = TextEditingController();
  final _titleCtrl = TextEditingController();
  final _urlCtrl = TextEditingController();
  final _logCtrl = TextEditingController();
  bool _force = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _verCtrl.dispose();
    _buildCtrl.dispose();
    _titleCtrl.dispose();
    _urlCtrl.dispose();
    _logCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    final res = await ApiService.getJson('/api/mobile/app-update');
    if (!mounted) return;
    _verCtrl.text = (res['latestVersion'] ?? AppVersionConfig.version).toString();
    _buildCtrl.text = '${res['buildNumber'] ?? AppVersionConfig.buildNumber}';
    _titleCtrl.text = (res['releaseTitle'] ?? AppVersionConfig.releaseTitle).toString();
    _urlCtrl.text = (res['apkUrl'] ?? '').toString();
    final logs = (res['changelog'] as List?)?.map((e) => e.toString()).join('\n') ?? '';
    _logCtrl.text = logs;
    _force = res['forceUpdate'] == true;
    setState(() => _loading = false);
  }

  Future<void> _save() async {
    setState(() => _saving = true);
    final res = await ApiService.putJson('/api/mobile/app-update', {
      'latestVersion': _verCtrl.text.trim(),
      'buildNumber': int.tryParse(_buildCtrl.text.trim()) ?? AppVersionConfig.buildNumber,
      'releaseTitle': _titleCtrl.text.trim(),
      'apkUrl': _urlCtrl.text.trim(),
      'forceUpdate': _force,
      'changelog': _logCtrl.text.split('\n').map((s) => s.trim()).where((s) => s.isNotEmpty).toList(),
    });
    if (!mounted) return;
    setState(() => _saving = false);
    if (res['success'] == true) {
      showDesaSnack(context, 'Metadata rilis Auto-Update Android diperbarui!');
    } else {
      showDesaSnack(context, (res['error'] ?? 'Gagal memperbarui').toString(), isError: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Kontrol Rilis Update APK')),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
          : ListView(
              primary: false,
              padding: const EdgeInsets.all(16),
              children: [
                Row(
                  children: [
                    Expanded(child: TextField(controller: _verCtrl, decoration: const InputDecoration(labelText: 'Versi (cth: 4.0.0)'))),
                    const SizedBox(width: 10),
                    Expanded(child: TextField(controller: _buildCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Build Number'))),
                  ],
                ),
                const SizedBox(height: 10),
                TextField(controller: _titleCtrl, decoration: const InputDecoration(labelText: 'Judul Rilis')),
                const SizedBox(height: 10),
                TextField(controller: _urlCtrl, decoration: const InputDecoration(labelText: 'URL Unduh APK')),
                const SizedBox(height: 10),
                TextField(controller: _logCtrl, maxLines: 5, decoration: const InputDecoration(labelText: 'Catatan Pembaruan (1 baris per poin)')),
                const SizedBox(height: 8),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Wajibkan Pembaruan (Force Update)', style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700)),
                  value: _force,
                  activeThumbColor: DesaColors.goRed,
                  onChanged: (v) => setState(() => _force = v),
                ),
                const SizedBox(height: 16),
                ElevatedButton.icon(
                  onPressed: _saving ? null : _save,
                  icon: const Icon(Icons.publish_rounded, size: 18),
                  label: Text(_saving ? 'Menyimpan...' : 'Publikasikan Info Update'),
                ),
              ],
            ),
    );
  }
}
