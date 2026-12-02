import 'package:flutter/material.dart';
import 'theme/desa_theme.dart';
import 'screens/smart_farm_splash_screen.dart';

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
          home: const SmartFarmSplashScreen(),
        );
      },
    );
  }
}
