import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:smart_desa_kediren/screens/chat_ai_screen.dart';
import 'package:smart_desa_kediren/screens/lapor_screen.dart';
import 'package:smart_desa_kediren/screens/login_screen.dart';
import 'package:smart_desa_kediren/screens/pengurus_home_screen.dart';
import 'package:smart_desa_kediren/screens/tentang_screen.dart';
import 'package:smart_desa_kediren/screens/warga_home_screen.dart';
import 'package:smart_desa_kediren/services/api_service.dart';
import 'package:smart_desa_kediren/services/update_service.dart';
import 'package:smart_desa_kediren/theme/desa_theme.dart';
import 'package:smart_desa_kediren/widgets/gojek_widgets.dart';
import 'package:smart_desa_kediren/widgets/update_dialog.dart';

Widget _wrapTestApp(
  Widget child, {
  double textScale = 1.0,
  double keyboardBottom = 0.0,
}) {
  return MaterialApp(
    theme: DesaTheme.light(),
    home: Builder(
      builder: (context) {
        final base = MediaQuery.of(context);
        return MediaQuery(
          data: base.copyWith(
            textScaler: TextScaler.linear(textScale),
            viewInsets: EdgeInsets.only(bottom: keyboardBottom),
          ),
          child: child,
        );
      },
    ),
  );
}

void _setSurfaceSize(WidgetTester tester, Size size) {
  tester.view.physicalSize = size;
  tester.view.devicePixelRatio = 1.0;
  addTearDown(() {
    tester.view.resetPhysicalSize();
    tester.view.resetDevicePixelRatio();
  });
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  final sampleWarga = MobileUser(
    name: 'Budi Santoso Kediren Panjang Sekali',
    role: 'Warga',
    loginType: 'warga',
    nik: '3520011203900001',
    dusun: 'Krajan',
    rt: '02',
  );

  final samplePengurus = MobileUser(
    name: 'Supriyanto Ketua RT 02 Dusun Krajan',
    role: 'Ketua RT',
    loginType: 'pengurus',
    username: 'rt02',
    dusun: 'Krajan',
    rt: 'RT 02',
  );

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  group('Zero-Purple Material 3 Theme', () {
    test('ColorScheme defines explicit non-purple green/teal containers in Light & Dark mode', () {
      final light = DesaTheme.light().colorScheme;
      expect(light.primary, DesaColors.goGreen);
      expect(light.primaryContainer, DesaColors.goGreenSoft);
      expect(light.secondaryContainer, DesaColors.goGreenSoft);
      expect(light.tertiaryContainer, DesaColors.goTealSoft);

      final dark = DesaTheme.dark().colorScheme;
      expect(dark.brightness, Brightness.dark);
      expect(dark.primary, DesaColors.darkPrimary);
      expect(dark.primaryContainer, DesaColors.darkPrimarySoft);
      expect(dark.surface, DesaColors.darkSurface);
    });
  });

  group('Responsive 320x568 + 1.3x TextScale Stress Tests (Zero Overflow)', () {
    testWidgets('Gojek core widgets render cleanly at 320px width & 1.3x scale',
        (tester) async {
      _setSurfaceSize(tester, const Size(320, 640));

      await tester.pumpWidget(
        _wrapTestApp(
          Scaffold(
            body: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                GoSummaryBarCard(
                  title: 'Kas Terpadu',
                  primaryValue: 'Rp 125.750.000',
                  subtitle: '148 transaksi tercatat',
                  badgeIcon: Icons.account_balance_wallet_rounded,
                  actions: [
                    GoQuickAction(
                      label: 'Catat Kas',
                      icon: Icons.add_card_rounded,
                      onTap: () {},
                    ),
                    GoQuickAction(
                      label: 'Lapor',
                      icon: Icons.campaign_rounded,
                      onTap: () {},
                    ),
                    GoQuickAction(
                      label: 'Tanya AI',
                      icon: Icons.auto_awesome_rounded,
                      onTap: () {},
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                GoServiceGrid(
                  items: List.generate(
                    8,
                    (i) => GoServiceItem(
                      label: i == 7 ? 'Pengaturan' : 'Layanan $i',
                      icon: Icons.star_rounded,
                      color: DesaColors.goGreen,
                      softBg: DesaColors.goGreenSoft,
                      badge: i == 0 ? '14' : null,
                      onTap: () {},
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                GoBannerCarousel(
                  banners: [
                    GoBannerItem(
                      tag: 'LAYANAN SURAT',
                      title: '14 Surat Standar Nasional',
                      subtitle:
                          'Urus SKTM, Domisili, SKU & Pengantar langsung dari rumah.',
                      cta: 'Buat Surat',
                      startColor: DesaColors.goGreen,
                      endColor: DesaColors.goGreenBright,
                      icon: Icons.description_rounded,
                      onTap: () {},
                    ),
                  ],
                ),
              ],
            ),
            bottomNavigationBar: GoFloatingBottomBar(
              currentIndex: 4,
              onTap: (_) {},
              items: const [
                (label: 'Beranda', icon: Icons.home_outlined, activeIcon: Icons.home_rounded),
                (label: 'Surat', icon: Icons.description_outlined, activeIcon: Icons.description_rounded),
                (label: 'Lapor', icon: Icons.campaign_outlined, activeIcon: Icons.campaign_rounded),
                (label: 'AI Desa', icon: Icons.smart_toy_outlined, activeIcon: Icons.smart_toy_rounded),
                (label: 'Pengaturan', icon: Icons.settings_outlined, activeIcon: Icons.settings_rounded),
              ],
            ),
          ),
          textScale: 1.3,
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      expect(tester.takeException(), isNull);
    });

    testWidgets('LoginScreen validates empty fields and renders cleanly on 320x568 @ 1.3x',
        (tester) async {
      _setSurfaceSize(tester, const Size(320, 568));

      await tester.pumpWidget(_wrapTestApp(const LoginScreen(), textScale: 1.3));
      await tester.pump(const Duration(milliseconds: 100));

      expect(find.text('SMART DIGITAL'), findsOneWidget);
      expect(find.text('DESA KEDIREN'), findsOneWidget);

      // Tap submit with empty fields -> displays validation message cleanly
      final submitBtn = find.text('Masuk sebagai Warga');
      await tester.ensureVisible(submitBtn);
      await tester.tap(submitBtn);
      await tester.pump();
      expect(find.textContaining('Masukkan 16 digit NIK'), findsOneWidget);

      // Switch to Pengurus mode
      await tester.ensureVisible(find.text('Pengurus / RT'));
      await tester.tap(find.text('Pengurus / RT'));
      await tester.pump(const Duration(milliseconds: 200));
      expect(find.text('Masuk sebagai Pengurus / RT'), findsOneWidget);

      expect(tester.takeException(), isNull);
    });

    testWidgets('WargaHomeScreen renders without overflow at 320x568 @ 1.3x and hides bottom bar on keyboard',
        (tester) async {
      _setSurfaceSize(tester, const Size(320, 568));

      await tester.pumpWidget(
        _wrapTestApp(WargaHomeScreen(user: sampleWarga), textScale: 1.3),
      );
      await tester.pump(const Duration(milliseconds: 250));

      expect(find.byType(GoFloatingBottomBar), findsOneWidget);
      expect(tester.takeException(), isNull);

      // Simulate soft keyboard open -> bottom bar hides cleanly
      await tester.pumpWidget(
        _wrapTestApp(
          WargaHomeScreen(user: sampleWarga),
          textScale: 1.3,
          keyboardBottom: 280,
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      expect(find.byType(GoFloatingBottomBar), findsNothing);
      expect(tester.takeException(), isNull);
    });

    testWidgets('PengurusHomeScreen renders cleanly at 360x640 @ 1.3x and opens Catat Kas sheet cleanly',
        (tester) async {
      _setSurfaceSize(tester, const Size(360, 640));

      await tester.pumpWidget(
        _wrapTestApp(PengurusHomeScreen(user: samplePengurus), textScale: 1.3),
      );
      await tester.pump(const Duration(milliseconds: 250));

      expect(find.text('Kas Terpadu'), findsOneWidget);
      expect(tester.takeException(), isNull);

      // Open Catat Kas sheet via quick action
      await tester.tap(find.text('Catat Kas').first);
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.text('Catat Transaksi Kas Unit'), findsOneWidget);
      expect(find.text('Masuk (+)'), findsOneWidget);
      expect(find.text('Keluar (-)'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('TentangScreen, ChatAiScreen, LaporScreen & UpdateDialog render with 0 overflows at 320x568 @ 1.3x',
        (tester) async {
      _setSurfaceSize(tester, const Size(320, 568));

      // TentangScreen standalone (Pengurus & Warga Pengaturan Hub)
      await tester.pumpWidget(
        _wrapTestApp(
          TentangScreen(user: sampleWarga, isStandalone: true),
          textScale: 1.3,
        ),
      );
      await tester.pump(const Duration(milliseconds: 150));
      expect(find.text('Tampilan & Tema Aplikasi'), findsOneWidget);

      await tester.scrollUntilVisible(
        find.textContaining('Ubah PIN'),
        160,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.pump();
      expect(find.textContaining('Ubah PIN'), findsOneWidget);

      await tester.scrollUntilVisible(
        find.text('Pembaruan Smart Desa'),
        180,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.pump();
      expect(find.text('Pembaruan Smart Desa'), findsOneWidget);

      await tester.scrollUntilVisible(
        find.textContaining('Supriyanto'),
        180,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.pump();
      expect(find.textContaining('Supriyanto'), findsOneWidget);
      expect(find.text('WhatsApp'), findsOneWidget);
      expect(find.text('Telepon'), findsOneWidget);
      expect(tester.takeException(), isNull);

      // Pengurus Pengaturan Hub shows Web-parity admin settings sections
      await tester.pumpWidget(
        _wrapTestApp(
          TentangScreen(
            key: const ValueKey('pengurus-pengaturan'),
            user: samplePengurus,
            isStandalone: true,
          ),
          textScale: 1.3,
        ),
      );
      await tester.pump(const Duration(milliseconds: 150));
      await tester.scrollUntilVisible(
        find.text('Identitas, Profil & Kop Surat Desa'),
        160,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.pump();
      expect(find.text('Identitas, Profil & Kop Surat Desa'), findsOneWidget);
      await tester.scrollUntilVisible(
        find.text('Struktur Organisasi & Perangkat Desa'),
        160,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.pump();
      expect(find.text('Struktur Organisasi & Perangkat Desa'), findsOneWidget);
      expect(tester.takeException(), isNull);

      // ChatAiScreen
      await tester.pumpWidget(
        _wrapTestApp(
          Scaffold(body: ChatAiScreen(user: sampleWarga)),
          textScale: 1.3,
        ),
      );
      await tester.pump(const Duration(milliseconds: 150));
      expect(find.text('Hubungkan Admin Desa'), findsOneWidget);
      expect(tester.takeException(), isNull);

      // LaporScreen (no nested Scaffold)
      await tester.pumpWidget(
        _wrapTestApp(
          Scaffold(body: LaporScreen(user: sampleWarga)),
          textScale: 1.3,
        ),
      );
      await tester.pump(const Duration(milliseconds: 150));
      expect(tester.takeException(), isNull);

      // UpdateDialog
      await tester.pumpWidget(
        _wrapTestApp(
          const Scaffold(
            body: UpdateDialog(
              installed: InstalledAppInfo(version: '3.2.1', buildNumber: 4),
              latest: AppReleaseInfo(
                latestVersion: '4.0.0',
                buildNumber: 5,
                forceUpdate: false,
                releaseTitle: 'Smart Desa Kediren v4.0.0',
                apkUrl: 'https://desa-kediren.vercel.app/api/mobile/download-apk',
                releaseDate: '2026-12-02',
                changelog: [
                  'Semua layanan desa 100% Native CRUD tanpa lempar ke web',
                  'Pusat Pengaturan setara Web Admin',
                ],
              ),
            ),
          ),
          textScale: 1.3,
        ),
      );
      await tester.pump(const Duration(milliseconds: 150));
      expect(find.text('Pembaruan Tersedia!'), findsOneWidget);
      expect(find.text('Nanti'), findsOneWidget);
      expect(find.text('Perbarui'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  });
}
