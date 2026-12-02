import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../config/app_version.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
import '../widgets/update_dialog.dart';
import 'warga_home_screen.dart';
import 'pengurus_home_screen.dart';
import 'tentang_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  // 0 = Warga Desa, 1 = Pengurus / RT / Kaur / Admin
  int _selectedMode = 0;
  bool _loading = false;
  bool _obscurePass = true;
  String? _error;

  final _nikCtrl = TextEditingController();
  final _pinCtrl = TextEditingController();
  final _usernameCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        UpdateDialog.checkAndPrompt(
          context,
          silentIfUpToDate: true,
          markStartupChecked: true,
        );
      }
    });
  }

  @override
  void dispose() {
    _nikCtrl.dispose();
    _pinCtrl.dispose();
    _usernameCtrl.dispose();
    _passwordCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_loading) return;
    FocusScope.of(context).unfocus();
    HapticFeedback.lightImpact();

    if (_selectedMode == 0) {
      if (_nikCtrl.text.trim().length < 16 || _pinCtrl.text.trim().isEmpty) {
        setState(() => _error = 'Masukkan 16 digit NIK dan PIN 6 karakter terlebih dahulu.');
        return;
      }
    } else {
      if (_usernameCtrl.text.trim().isEmpty || _passwordCtrl.text.isEmpty) {
        setState(() => _error = 'Masukkan Username dan Password pengurus terlebih dahulu.');
        return;
      }
    }

    setState(() {
      _loading = true;
      _error = null;
    });

    final result = _selectedMode == 0
        ? await ApiService.loginWarga(nik: _nikCtrl.text, pin: _pinCtrl.text)
        : await ApiService.loginPengurus(
            username: _usernameCtrl.text,
            password: _passwordCtrl.text,
          );

    if (!mounted) return;
    setState(() => _loading = false);

    if (!result.ok || result.user == null) {
      setState(() => _error = result.error ?? 'Gagal masuk ke sistem.');
      return;
    }

    final target = result.user!.loginType == 'warga'
        ? WargaHomeScreen(user: result.user!)
        : PengurusHomeScreen(user: result.user!);

    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => target),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final overlayStyle = SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: isDark ? Brightness.light : Brightness.dark,
      statusBarBrightness: isDark ? Brightness.dark : Brightness.light,
    );

    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: overlayStyle,
      child: Scaffold(
        backgroundColor: context.desaCanvas,
        body: SafeArea(
          child: LayoutBuilder(
            builder: (context, constraints) {
              return SingleChildScrollView(
                physics: const ClampingScrollPhysics(),
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                child: ConstrainedBox(
                  constraints: BoxConstraints(
                    minHeight: (constraints.maxHeight - 32).clamp(0.0, double.infinity),
                  ),
                  child: IntrinsicHeight(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const Spacer(flex: 1),

                        // Centered Clean Brand Block — Perisai "K" + Smart Digital / DESA KEDIREN
                        Column(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(3.5),
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(24),
                                border: Border.all(
                                  color: const Color(0xFFE8B85C).withValues(alpha: 0.78),
                                  width: 1.6,
                                ),
                                boxShadow: [
                                  BoxShadow(
                                    color: DesaColors.goGreenDeep.withValues(alpha: isDark ? 0.28 : 0.12),
                                    blurRadius: 18,
                                    offset: const Offset(0, 8),
                                  ),
                                ],
                              ),
                              child: ClipRRect(
                                borderRadius: BorderRadius.circular(20),
                                child: Image.asset(
                                  'assets/icon/app_icon.png',
                                  width: 68,
                                  height: 68,
                                  fit: BoxFit.cover,
                                ),
                              ),
                            ),
                            const SizedBox(height: 14),
                            Text(
                              'SMART DIGITAL',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: isDark ? const Color(0xFF5EEAD4) : DesaColors.goGreen,
                                fontSize: 12,
                                fontWeight: FontWeight.w800,
                                letterSpacing: 2.0,
                              ),
                            ),
                            const SizedBox(height: 3),
                            Text(
                              'DESA KEDIREN',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: context.desaInk,
                                fontSize: 24,
                                fontWeight: FontWeight.w900,
                                letterSpacing: -0.4,
                                height: 1.15,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Kec. Lembeyan · Kab. Magetan',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: context.desaMuted,
                                fontSize: 12.2,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ],
                        ),

                        const SizedBox(height: 24),

                        // Clean Minimalist Login Card
                        Container(
                          padding: const EdgeInsets.fromLTRB(18, 18, 18, 20),
                          decoration: BoxDecoration(
                            color: context.desaSurface,
                            borderRadius: BorderRadius.circular(26),
                            border: Border.all(color: context.desaBorder),
                            boxShadow: context.desaCardShadow,
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              // Sleek Role Segmented Control
                              Container(
                                padding: const EdgeInsets.all(4),
                                decoration: BoxDecoration(
                                  color: context.desaSurfaceAlt,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(color: context.desaBorder),
                                ),
                                child: Row(
                                  children: [
                                    _buildRoleTab(
                                      index: 0,
                                      label: 'Warga Desa',
                                      icon: Icons.person_rounded,
                                    ),
                                    const SizedBox(width: 4),
                                    _buildRoleTab(
                                      index: 1,
                                      label: 'Pengurus / RT',
                                      icon: Icons.admin_panel_settings_rounded,
                                    ),
                                  ],
                                ),
                              ),

                              const SizedBox(height: 18),

                              if (_error != null) ...[
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                                  decoration: BoxDecoration(
                                    color: DesaColors.goRed.withValues(alpha: 0.1),
                                    borderRadius: BorderRadius.circular(14),
                                    border: Border.all(color: DesaColors.goRed.withValues(alpha: 0.3)),
                                  ),
                                  child: Row(
                                    children: [
                                      const Icon(Icons.error_outline_rounded, color: DesaColors.goRed, size: 18),
                                      const SizedBox(width: 8),
                                      Expanded(
                                        child: Text(
                                          _error!,
                                          style: const TextStyle(
                                            color: DesaColors.goRed,
                                            fontSize: 12,
                                            fontWeight: FontWeight.w700,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const SizedBox(height: 14),
                              ],

                              if (_selectedMode == 0) ...[
                                _buildFieldLabel(context, 'NIK (16 Digit)'),
                                const SizedBox(height: 6),
                                TextField(
                                  controller: _nikCtrl,
                                  keyboardType: TextInputType.number,
                                  textInputAction: TextInputAction.next,
                                  maxLength: 16,
                                  decoration: _cleanInputDecoration(
                                    context,
                                    hintText: '3520XXXXXXXXXXXX',
                                    prefixIcon: Icons.credit_card_rounded,
                                  ),
                                ),
                                const SizedBox(height: 14),
                                _buildFieldLabel(context, 'PIN Akses (6 Karakter)'),
                                const SizedBox(height: 6),
                                TextField(
                                  controller: _pinCtrl,
                                  obscureText: _obscurePass,
                                  maxLength: 6,
                                  textInputAction: TextInputAction.done,
                                  onSubmitted: (_) => _submit(),
                                  textCapitalization: TextCapitalization.characters,
                                  decoration: _cleanInputDecoration(
                                    context,
                                    hintText: 'Masukkan 6 karakter PIN',
                                    prefixIcon: Icons.lock_outline_rounded,
                                    suffixIcon: IconButton(
                                      tooltip: _obscurePass ? 'Tampilkan PIN' : 'Sembunyikan PIN',
                                      icon: Icon(
                                        _obscurePass
                                            ? Icons.visibility_outlined
                                            : Icons.visibility_off_outlined,
                                        size: 20,
                                      ),
                                      onPressed: () => setState(() => _obscurePass = !_obscurePass),
                                    ),
                                  ),
                                ),
                              ] else ...[
                                _buildFieldLabel(context, 'Username Pengurus'),
                                const SizedBox(height: 6),
                                TextField(
                                  controller: _usernameCtrl,
                                  textInputAction: TextInputAction.next,
                                  decoration: _cleanInputDecoration(
                                    context,
                                    hintText: 'Contoh: admin atau rt01',
                                    prefixIcon: Icons.badge_outlined,
                                  ),
                                ),
                                const SizedBox(height: 14),
                                _buildFieldLabel(context, 'Password'),
                                const SizedBox(height: 6),
                                TextField(
                                  controller: _passwordCtrl,
                                  obscureText: _obscurePass,
                                  textInputAction: TextInputAction.done,
                                  onSubmitted: (_) => _submit(),
                                  decoration: _cleanInputDecoration(
                                    context,
                                    hintText: 'Masukkan password akun',
                                    prefixIcon: Icons.lock_outline_rounded,
                                    suffixIcon: IconButton(
                                      tooltip: _obscurePass ? 'Tampilkan Password' : 'Sembunyikan Password',
                                      icon: Icon(
                                        _obscurePass
                                            ? Icons.visibility_outlined
                                            : Icons.visibility_off_outlined,
                                        size: 20,
                                      ),
                                      onPressed: () => setState(() => _obscurePass = !_obscurePass),
                                    ),
                                  ),
                                ),
                              ],

                              const SizedBox(height: 20),

                              SizedBox(
                                height: 50,
                                child: ElevatedButton(
                                  onPressed: _loading ? null : _submit,
                                  style: ElevatedButton.styleFrom(
                                    shape: RoundedRectangleBorder(
                                      borderRadius: BorderRadius.circular(16),
                                    ),
                                  ),
                                  child: Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      if (_loading) ...[
                                        const SizedBox(
                                          width: 18,
                                          height: 18,
                                          child: CircularProgressIndicator(
                                            strokeWidth: 2,
                                            color: Colors.white,
                                          ),
                                        ),
                                        const SizedBox(width: 10),
                                      ],
                                      Flexible(
                                        child: Text(
                                          _loading
                                              ? 'Memverifikasi...'
                                              : _selectedMode == 0
                                                  ? 'Masuk sebagai Warga'
                                                  : 'Masuk sebagai Pengurus / RT',
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                      ),
                                      if (!_loading) ...[
                                        const SizedBox(width: 8),
                                        const Icon(Icons.arrow_forward_rounded, size: 18),
                                      ],
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),

                        const Spacer(flex: 2),
                        const SizedBox(height: 18),

                        // Compact Clean Footer
                        Center(
                          child: TextButton.icon(
                            onPressed: () {
                              Navigator.of(context).push(
                                MaterialPageRoute(
                                  builder: (_) => const TentangScreen(isStandalone: true),
                                ),
                              );
                            },
                            style: TextButton.styleFrom(
                              foregroundColor: isDark ? const Color(0xFF5EEAD4) : DesaColors.goGreen,
                              backgroundColor: (isDark ? const Color(0xFF5EEAD4) : DesaColors.goGreen)
                                  .withValues(alpha: 0.09),
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(99),
                              ),
                            ),
                            icon: const Icon(Icons.info_outline_rounded, size: 16),
                            label: const Text(
                              'Cek Pembaruan & Tentang · v${AppVersionConfig.version}',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                            ),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Developer: Supriyanto — Abadi Jaya (085655620979)',
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 11,
                            color: context.desaMuted,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _buildFieldLabel(BuildContext context, String label) {
    return Padding(
      padding: const EdgeInsets.only(left: 2),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 12.5,
          fontWeight: FontWeight.w700,
          color: context.desaInk.withValues(alpha: 0.82),
        ),
      ),
    );
  }

  InputDecoration _cleanInputDecoration(
    BuildContext context, {
    required String hintText,
    required IconData prefixIcon,
    Widget? suffixIcon,
  }) {
    return InputDecoration(
      hintText: hintText,
      counterText: '',
      prefixIcon: Icon(prefixIcon, size: 20, color: context.desaPrimary),
      suffixIcon: suffixIcon,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide(color: context.desaBorder),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide(color: context.desaBorder),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide(color: context.desaPrimary, width: 1.6),
      ),
    );
  }

  Widget _buildRoleTab({
    required int index,
    required String label,
    required IconData icon,
  }) {
    final active = _selectedMode == index;
    return Expanded(
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: () {
            HapticFeedback.selectionClick();
            setState(() {
              _selectedMode = index;
              _error = null;
            });
          },
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            curve: Curves.easeOutCubic,
            constraints: const BoxConstraints(minHeight: 42),
            padding: const EdgeInsets.symmetric(vertical: 9, horizontal: 8),
            decoration: BoxDecoration(
              color: active ? DesaColors.goGreen : Colors.transparent,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  icon,
                  size: 16,
                  color: active ? Colors.white : context.desaPrimary,
                ),
                const SizedBox(width: 6),
                Flexible(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w800,
                      color: active ? Colors.white : context.desaMuted,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
