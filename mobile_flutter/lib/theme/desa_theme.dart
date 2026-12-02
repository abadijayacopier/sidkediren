import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Palet Modern Civic Emerald & Warm Ivory — Smart Desa Kediren
/// Hijau Zamrud Elegan (#0B6E4F) + Ivory Hangat (#F6F5F0) + Aksen Emas Desa (#C98A15).
/// Mendukung Mode Terang & Mode Gelap (mengikuti sistem HP) dengan kebijakan Zero-Purple.
class DesaColors {
  // Primary Civic Emerald Palette
  static const Color goGreen = Color(0xFF0B6E4F);
  static const Color goGreenBright = Color(0xFF109868);
  static const Color goGreenDeep = Color(0xFF074F38);
  static const Color goGreenSoft = Color(0xFFE7F5EF);

  // Dark Mode Emerald Accents
  static const Color darkPrimary = Color(0xFF2BC48A);
  static const Color darkPrimarySoft = Color(0xFF133326);
  static const Color darkCanvas = Color(0xFF0D1411);
  static const Color darkSurface = Color(0xFF141F1A);
  static const Color darkSurfaceElevated = Color(0xFF1B2A23);
  static const Color darkBorder = Color(0xFF263830);
  static const Color darkInk = Color(0xFFEEF4F0);
  static const Color darkMutedInk = Color(0xFF97A99F);

  // Civic Teal Accent
  static const Color goTeal = Color(0xFF0E90A8);
  static const Color goTealDark = Color(0xFF0B6E82);
  static const Color goTealDeep = Color(0xFF074E5E);
  static const Color goTealSoft = Color(0xFFE6F5F8);

  // Vibrant Service Accent Colors (Zero Purple)
  static const Color goRed = Color(0xFFD63031);
  static const Color goRedSoft = Color(0xFFFDECEC);
  static const Color goOrange = Color(0xFFE16419);
  static const Color goOrangeSoft = Color(0xFFFEF1E8);
  static const Color goGold = Color(0xFFC98A15);
  static const Color goGoldSoft = Color(0xFFFDF4E2);
  static const Color goCoral = Color(0xFFD94F45);
  static const Color goSlate = Color(0xFF2F5461);

  // Warm Ivory Light Surfaces & Crisp Typography
  static const Color surfaceWhite = Color(0xFFFFFFFF);
  static const Color canvasGrey = Color(0xFFF6F5F0);
  static const Color borderLight = Color(0xFFE6E3DA);
  static const Color ink = Color(0xFF171C19);
  static const Color mutedInk = Color(0xFF5D6862);

  // Semantic aliases
  static const Color forest = goGreen;
  static const Color leaf = goGreenBright;
  static const Color sage = goGreenSoft;
  static const Color creamBg = canvasGrey;
  static const Color ivorySurface = surfaceWhite;
  static const Color border = borderLight;
  static const Color harvestGold = goGold;
  static const Color harvestSoft = goGoldSoft;
  static const Color terracotta = goRed;
  static const Color terracottaSoft = goRedSoft;
}

/// Persistent ThemeMode controller — defaults to ThemeMode.system (mengikuti sistem HP).
class ThemeController {
  static const String _prefKey = 'sid_mobile_theme_mode';
  static final ValueNotifier<ThemeMode> mode = ValueNotifier<ThemeMode>(ThemeMode.system);

  static Future<void> init() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final saved = prefs.getString(_prefKey);
      if (saved == 'light') {
        mode.value = ThemeMode.light;
      } else if (saved == 'dark') {
        mode.value = ThemeMode.dark;
      } else {
        mode.value = ThemeMode.system;
      }
    } catch (_) {
      mode.value = ThemeMode.system;
    }
  }

  static Future<void> setMode(ThemeMode next) async {
    mode.value = next;
    try {
      final prefs = await SharedPreferences.getInstance();
      final val = next == ThemeMode.light
          ? 'light'
          : next == ThemeMode.dark
              ? 'dark'
              : 'system';
      await prefs.setString(_prefKey, val);
    } catch (_) {}
  }
}

/// Theme-aware semantic helpers so every screen looks crisp in both Light & Dark mode.
extension DesaThemeX on BuildContext {
  bool get isDark => Theme.of(this).brightness == Brightness.dark;
  Color get desaCanvas => isDark ? DesaColors.darkCanvas : DesaColors.canvasGrey;
  Color get desaSurface => isDark ? DesaColors.darkSurface : DesaColors.surfaceWhite;
  Color get desaSurfaceAlt => isDark ? DesaColors.darkSurfaceElevated : DesaColors.canvasGrey;
  Color get desaBorder => isDark ? DesaColors.darkBorder : DesaColors.borderLight;
  Color get desaInk => isDark ? DesaColors.darkInk : DesaColors.ink;
  Color get desaMuted => isDark ? DesaColors.darkMutedInk : DesaColors.mutedInk;
  Color get desaPrimary => isDark ? DesaColors.darkPrimary : DesaColors.goGreen;
  Color get desaPrimarySoft => isDark ? DesaColors.darkPrimarySoft : DesaColors.goGreenSoft;

  List<BoxShadow> get desaCardShadow => isDark
      ? const []
      : [
          BoxShadow(
            color: const Color(0xFF0B2E22).withValues(alpha: 0.05),
            blurRadius: 14,
            offset: const Offset(0, 4),
          ),
        ];
}

class DesaTheme {
  static const String fontFamily = 'PlusJakartaSans';

  /// SF Pro-inspired typography scale: tight display tracking, crisp weights, clean body spacing.
  static TextTheme _sfProTextTheme(Color ink, Color muted) {
    return TextTheme(
      displaySmall: TextStyle(fontFamily: fontFamily, fontSize: 28, fontWeight: FontWeight.w800, letterSpacing: -0.6, height: 1.18, color: ink),
      headlineMedium: TextStyle(fontFamily: fontFamily, fontSize: 22, fontWeight: FontWeight.w800, letterSpacing: -0.45, height: 1.22, color: ink),
      headlineSmall: TextStyle(fontFamily: fontFamily, fontSize: 19, fontWeight: FontWeight.w800, letterSpacing: -0.35, height: 1.25, color: ink),
      titleLarge: TextStyle(fontFamily: fontFamily, fontSize: 17, fontWeight: FontWeight.w700, letterSpacing: -0.25, height: 1.28, color: ink),
      titleMedium: TextStyle(fontFamily: fontFamily, fontSize: 15, fontWeight: FontWeight.w700, letterSpacing: -0.2, height: 1.3, color: ink),
      titleSmall: TextStyle(fontFamily: fontFamily, fontSize: 13.5, fontWeight: FontWeight.w700, letterSpacing: -0.1, height: 1.3, color: ink),
      bodyLarge: TextStyle(fontFamily: fontFamily, fontSize: 14.5, fontWeight: FontWeight.w500, letterSpacing: -0.1, height: 1.45, color: ink),
      bodyMedium: TextStyle(fontFamily: fontFamily, fontSize: 13.2, fontWeight: FontWeight.w500, letterSpacing: -0.05, height: 1.42, color: ink),
      bodySmall: TextStyle(fontFamily: fontFamily, fontSize: 11.8, fontWeight: FontWeight.w500, letterSpacing: 0.0, height: 1.38, color: muted),
      labelLarge: TextStyle(fontFamily: fontFamily, fontSize: 13.5, fontWeight: FontWeight.w700, letterSpacing: -0.1, color: ink),
      labelMedium: TextStyle(fontFamily: fontFamily, fontSize: 11.5, fontWeight: FontWeight.w700, letterSpacing: 0.0, color: muted),
      labelSmall: TextStyle(fontFamily: fontFamily, fontSize: 10.5, fontWeight: FontWeight.w700, letterSpacing: 0.2, color: muted),
    );
  }

  static ThemeData light() {
    const colorScheme = ColorScheme.light(
      primary: DesaColors.goGreen,
      onPrimary: Colors.white,
      primaryContainer: DesaColors.goGreenSoft,
      onPrimaryContainer: DesaColors.goGreenDeep,
      secondary: DesaColors.goTeal,
      onSecondary: Colors.white,
      secondaryContainer: DesaColors.goGreenSoft,
      onSecondaryContainer: DesaColors.goGreenDeep,
      tertiary: DesaColors.goGold,
      onTertiary: Colors.white,
      tertiaryContainer: DesaColors.goTealSoft,
      onTertiaryContainer: DesaColors.goTealDeep,
      surface: DesaColors.surfaceWhite,
      onSurface: DesaColors.ink,
      surfaceContainerHighest: DesaColors.canvasGrey,
      outline: DesaColors.borderLight,
      error: DesaColors.goRed,
      onError: Colors.white,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      fontFamily: fontFamily,
      textTheme: _sfProTextTheme(DesaColors.ink, DesaColors.mutedInk),
      colorScheme: colorScheme,
      scaffoldBackgroundColor: DesaColors.canvasGrey,
      dividerColor: DesaColors.borderLight,
      appBarTheme: const AppBarTheme(
        backgroundColor: DesaColors.goGreen,
        foregroundColor: Colors.white,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          fontFamily: fontFamily,
          color: Colors.white,
          fontSize: 17.5,
          fontWeight: FontWeight.w800,
          letterSpacing: -0.35,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: DesaColors.goGreen,
          foregroundColor: Colors.white,
          elevation: 0,
          minimumSize: const Size(48, 50),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
          textStyle: const TextStyle(
            fontWeight: FontWeight.w800,
            fontSize: 14,
            letterSpacing: 0.1,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size(48, 48),
          foregroundColor: DesaColors.goGreen,
          side: const BorderSide(color: DesaColors.goGreen, width: 1.3),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
          textStyle: const TextStyle(
            fontWeight: FontWeight.w800,
            fontSize: 13.5,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: DesaColors.surfaceWhite,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        labelStyle: const TextStyle(color: DesaColors.mutedInk, fontSize: 13.5),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: DesaColors.borderLight),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: DesaColors.borderLight),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: DesaColors.goGreen, width: 1.7),
        ),
      ),
    );
  }

  static ThemeData dark() {
    const colorScheme = ColorScheme.dark(
      primary: DesaColors.darkPrimary,
      onPrimary: Color(0xFF042619),
      primaryContainer: DesaColors.darkPrimarySoft,
      onPrimaryContainer: DesaColors.darkPrimary,
      secondary: DesaColors.goTeal,
      onSecondary: Colors.white,
      secondaryContainer: DesaColors.darkPrimarySoft,
      onSecondaryContainer: DesaColors.darkPrimary,
      tertiary: DesaColors.goGold,
      onTertiary: Color(0xFF1F1602),
      tertiaryContainer: Color(0xFF122C34),
      onTertiaryContainer: Color(0xFF8BE2F4),
      surface: DesaColors.darkSurface,
      onSurface: DesaColors.darkInk,
      surfaceContainerHighest: DesaColors.darkSurfaceElevated,
      outline: DesaColors.darkBorder,
      error: Color(0xFFFF6B6B),
      onError: Color(0xFF2B0606),
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      fontFamily: fontFamily,
      textTheme: _sfProTextTheme(DesaColors.darkInk, DesaColors.darkMutedInk),
      colorScheme: colorScheme,
      scaffoldBackgroundColor: DesaColors.darkCanvas,
      dividerColor: DesaColors.darkBorder,
      appBarTheme: const AppBarTheme(
        backgroundColor: DesaColors.darkSurface,
        foregroundColor: DesaColors.darkInk,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          fontFamily: fontFamily,
          color: DesaColors.darkInk,
          fontSize: 17.5,
          fontWeight: FontWeight.w800,
          letterSpacing: -0.35,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: DesaColors.goGreenBright,
          foregroundColor: Colors.white,
          elevation: 0,
          minimumSize: const Size(48, 50),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
          textStyle: const TextStyle(
            fontWeight: FontWeight.w800,
            fontSize: 14,
            letterSpacing: 0.1,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size(48, 48),
          foregroundColor: DesaColors.darkPrimary,
          side: const BorderSide(color: DesaColors.darkPrimary, width: 1.3),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
          textStyle: const TextStyle(
            fontWeight: FontWeight.w800,
            fontSize: 13.5,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: DesaColors.darkSurfaceElevated,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        labelStyle: const TextStyle(color: DesaColors.darkMutedInk, fontSize: 13.5),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: DesaColors.darkBorder),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: DesaColors.darkBorder),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: DesaColors.darkPrimary, width: 1.7),
        ),
      ),
    );
  }
}
