import 'package:flutter/material.dart';
import 'services/api_service.dart';
import 'theme/desa_theme.dart';
import 'screens/login_screen.dart';
import 'screens/warga_home_screen.dart';
import 'screens/pengurus_home_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const SmartDesaApp());
}

class SmartDesaApp extends StatelessWidget {
  const SmartDesaApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Smart Desa Kediren',
      debugShowCheckedModeBanner: false,
      theme: DesaTheme.light(),
      home: const _AuthGate(),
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
          return const Scaffold(
            backgroundColor: DesaColors.forest,
            body: Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(24),
                    child: Image.asset(
                      'assets/icon/app_icon.png',
                      width: 96,
                      height: 96,
                      fit: BoxFit.cover,
                    ),
                  ),
                  const SizedBox(height: 18),
                  const CircularProgressIndicator(color: Color(0xFFE8B85C)),
                ],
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
