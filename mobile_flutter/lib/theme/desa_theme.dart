import 'package:flutter/material.dart';

/// Palet Modern Super-App Smart Desa Kediren (Referensi Gojek Modern)
/// Hijau Gojek Segar + Putih Bersih + Aksen Cerah per Layanan.
class DesaColors {
  // Primary Gojek-inspired Fresh Green Palette
  static const Color goGreen = Color(0xFF00880C);
  static const Color goGreenBright = Color(0xFF00AA13);
  static const Color goGreenDeep = Color(0xFF006B0A);
  static const Color goGreenSoft = Color(0xFFE8F7EA);

  // Iconic GoPay-style Teal Bar Accent
  static const Color goTeal = Color(0xFF00AED6);
  static const Color goTealDark = Color(0xFF007693);
  static const Color goTealDeep = Color(0xFF005C73);
  static const Color goTealSoft = Color(0xFFE5F7FB);

  // Vibrant Service Accent Colors
  static const Color goRed = Color(0xFFEE2737);
  static const Color goRedSoft = Color(0xFFFDECEE);
  static const Color goOrange = Color(0xFFF06400);
  static const Color goOrangeSoft = Color(0xFFFFF1E6);
  static const Color goGold = Color(0xFFE09600);
  static const Color goGoldSoft = Color(0xFFFFF8E6);
  static const Color goCoral = Color(0xFFE54D42);
  static const Color goSlate = Color(0xFF2B5B6C);

  // Clean Surfaces & Typography
  static const Color surfaceWhite = Color(0xFFFFFFFF);
  static const Color canvasGrey = Color(0xFFF5F7F6);
  static const Color borderLight = Color(0xFFE5ECE7);
  static const Color ink = Color(0xFF1C1F1D);
  static const Color mutedInk = Color(0xFF636E68);

  // Semantic aliases so existing widgets seamlessly adopt the modern Gojek palette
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

class DesaTheme {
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
      tertiary: DesaColors.goGreenBright,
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
      colorScheme: colorScheme,
      scaffoldBackgroundColor: DesaColors.canvasGrey,
      appBarTheme: const AppBarTheme(
        backgroundColor: DesaColors.goGreen,
        foregroundColor: Colors.white,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          color: Colors.white,
          fontSize: 18,
          fontWeight: FontWeight.w800,
          letterSpacing: -0.2,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: DesaColors.goGreen,
          foregroundColor: Colors.white,
          elevation: 0,
          minimumSize: const Size(48, 50),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(28),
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
          side: const BorderSide(color: DesaColors.goGreen, width: 1.4),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(28),
          ),
          textStyle: const TextStyle(
            fontWeight: FontWeight.w800,
            fontSize: 13.5,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: DesaColors.canvasGrey,
        contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 15),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: DesaColors.borderLight),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: DesaColors.borderLight),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: DesaColors.goGreenBright, width: 1.8),
        ),
      ),
    );
  }
}
