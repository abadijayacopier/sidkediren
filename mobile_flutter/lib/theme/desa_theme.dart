import 'package:flutter/material.dart';

/// Tema Warna Pedesaan Modern "Hijau Sawah & Krem Hangat"
/// Identitas visual organik resmi Smart Desa Kediren.
class DesaColors {
  static const Color forest = Color(0xFF1B4332);
  static const Color leaf = Color(0xFF2D6A4F);
  static const Color sage = Color(0xFFE6F0EA);
  static const Color creamBg = Color(0xFFF6F2EA);
  static const Color ivorySurface = Color(0xFFFFFDF8);
  static const Color border = Color(0xFFE3DAC8);
  static const Color harvestGold = Color(0xFFC68B2C);
  static const Color harvestSoft = Color(0xFFFBF3E0);
  static const Color terracotta = Color(0xFFB8502A);
  static const Color terracottaSoft = Color(0xFFFAEDE7);
  static const Color ink = Color(0xFF26201B);
  static const Color mutedInk = Color(0xFF6B6156);
}

class DesaTheme {
  static ThemeData light() {
    final colorScheme = const ColorScheme.light(
      primary: DesaColors.forest,
      onPrimary: DesaColors.ivorySurface,
      secondary: DesaColors.harvestGold,
      onSecondary: DesaColors.ivorySurface,
      tertiary: DesaColors.leaf,
      surface: DesaColors.ivorySurface,
      onSurface: DesaColors.ink,
      error: DesaColors.terracotta,
      onError: Colors.white,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: DesaColors.creamBg,
      appBarTheme: const AppBarTheme(
        backgroundColor: DesaColors.forest,
        foregroundColor: DesaColors.ivorySurface,
        elevation: 0,
        centerTitle: false,
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: DesaColors.forest,
          foregroundColor: DesaColors.ivorySurface,
          minimumSize: const Size(48, 50),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          textStyle: const TextStyle(
            fontWeight: FontWeight.w700,
            fontSize: 14,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: DesaColors.creamBg,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: DesaColors.border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: DesaColors.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: DesaColors.leaf, width: 1.8),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: DesaColors.ivorySurface,
        indicatorColor: DesaColors.sage,
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return TextStyle(
            fontSize: 11,
            fontWeight: selected ? FontWeight.w800 : FontWeight.w600,
            color: selected ? DesaColors.forest : DesaColors.mutedInk,
          );
        }),
      ),
    );
  }
}
