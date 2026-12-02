import 'package:flutter/material.dart';
import 'services/api_service.dart';
import 'theme/desa_theme.dart';
import 'screens/login_screen.dart';
import 'screens/warga_home_screen.dart';
import 'screens/pengurus_home_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await ThemeController.init();
  runApp(const SmartDesaApp());
}

class SmartDesaApp extends StatelessWidget {
  const SmartDesaApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<ThemeMode>(
      valueListenable: ThemeController.mode,
      builder: (_, themeMode, __) {
        return MaterialApp(
          title: 'Smart Desa Kediren',
          debugShowCheckedModeBanner: false,
          theme: DesaTheme.light(),
          darkTheme: DesaTheme.dark(),
          themeMode: themeMode,
          home: const _AuthGate(),
        );
      },
    );
  }
}

class _AuthGate extends StatefulWidget {
  const _AuthGate();

  @override
  State<_AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<_AuthGate> {
  late Future<MobileUser?> _sessionFuture;

  @override
  void initState() {
    super.initState();
    _sessionFuture = _resolveSession();
  }

  Future<MobileUser?> _resolveSession() async {
    final token = await ApiService.getToken();
    if (token == null || token.isEmpty) return null;
    return ApiService.getSavedUser();
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<MobileUser?>(
      future: _sessionFuture,
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return Scaffold(
            backgroundColor: DesaColors.goGreenDeep,
            body: Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [DesaColors.goGreenDeep, DesaColors.goGreen],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              child: Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(6),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(28),
                        border: Border.all(color: const Color(0xFFE8B85C), width: 2),
                      ),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(22),
                        child: Image.asset(
                          'assets/icon/app_icon.png',
                          width: 92,
                          height: 92,
                          fit: BoxFit.cover,
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),
                    const Text(
                      'Smart Desa Kediren',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 19,
                        fontWeight: FontWeight.w900,
                        letterSpacing: -0.2,
                      ),
                    ),
                    const SizedBox(height: 16),
                    const SizedBox(
                      width: 24,
                      height: 24,
                      child: CircularProgressIndicator(
                        strokeWidth: 2.6,
                        color: Color(0xFFE8B85C),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        }

        final user = snapshot.data;
        if (user == null) {
          return const LoginScreen();
        }
        return user.loginType == 'warga'
            ? WargaHomeScreen(user: user)
            : PengurusHomeScreen(user: user);
      },
    );
  }
}
