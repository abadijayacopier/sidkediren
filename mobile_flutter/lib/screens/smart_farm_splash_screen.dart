import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
import 'login_screen.dart';
import 'pengurus_home_screen.dart';
import 'warga_home_screen.dart';

/// Smooth, clean Smart-Farm / Pertanian animated intro before entering Login/Home.
/// Pure 60fps Flutter CustomPainter — terraced emerald rice fields, rising dawn sun,
/// gentle swaying rice stalks, and subtle Smart-Farm digital signal pulse.
class SmartFarmSplashScreen extends StatefulWidget {
  final Future<MobileUser?>? sessionFuture;

  const SmartFarmSplashScreen({
    super.key,
    this.sessionFuture,
  });

  @override
  State<SmartFarmSplashScreen> createState() => _SmartFarmSplashScreenState();
}

class _SmartFarmSplashScreenState extends State<SmartFarmSplashScreen>
    with TickerProviderStateMixin {
  late final AnimationController _introCtrl;
  late final AnimationController _breezeCtrl;
  late final Future<MobileUser?> _sessionFuture;
  bool _navigated = false;

  @override
  void initState() {
    super.initState();
    _sessionFuture = widget.sessionFuture ?? _resolveSession();

    _introCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2200),
    )..forward();

    _breezeCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2600),
    )..repeat();

    Future.delayed(const Duration(milliseconds: 2650), _goNext);
  }

  Future<MobileUser?> _resolveSession() async {
    final token = await ApiService.getToken();
    if (token == null || token.isEmpty) return null;
    return ApiService.getSavedUser();
  }

  Future<void> _goNext() async {
    if (_navigated || !mounted) return;
    _navigated = true;
    MobileUser? user;
    try {
      user = await _sessionFuture.timeout(const Duration(seconds: 2), onTimeout: () => null);
    } catch (_) {
      user = null;
    }
    if (!mounted) return;

    final Widget target = user == null
        ? const LoginScreen()
        : (user.loginType == 'warga'
            ? WargaHomeScreen(user: user)
            : PengurusHomeScreen(user: user));

    Navigator.of(context).pushReplacement(
      PageRouteBuilder<void>(
        transitionDuration: const Duration(milliseconds: 480),
        pageBuilder: (_, __, ___) => target,
        transitionsBuilder: (_, anim, __, child) {
          final curved = CurvedAnimation(parent: anim, curve: Curves.easeOutCubic);
          return FadeTransition(
            opacity: curved,
            child: ScaleTransition(
              scale: Tween<double>(begin: 0.97, end: 1.0).animate(curved),
              child: child,
            ),
          );
        },
      ),
    );
  }

  @override
  void dispose() {
    _introCtrl.dispose();
    _breezeCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final logoScale = CurvedAnimation(
      parent: _introCtrl,
      curve: const Interval(0.12, 0.58, curve: Curves.easeOutBack),
    );
    final textFade = CurvedAnimation(
      parent: _introCtrl,
      curve: const Interval(0.35, 0.78, curve: Curves.easeOutCubic),
    );
    final hillSlide = CurvedAnimation(
      parent: _introCtrl,
      curve: const Interval(0.0, 0.68, curve: Curves.easeOutCubic),
    );
    final progressAnim = CurvedAnimation(
      parent: _introCtrl,
      curve: const Interval(0.2, 1.0, curve: Curves.easeInOutCubic),
    );

    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            colors: [
              Color(0xFF063D2B),
              DesaColors.goGreenDeep,
              DesaColors.goGreen,
              Color(0xFF148A63),
            ],
            stops: [0.0, 0.35, 0.72, 1.0],
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
          ),
        ),
        child: Stack(
          fit: StackFit.expand,
          children: [
            // Animated Smart-Farm Landscape (Sun, Digital Signal Arcs, Terraced Rice Fields & Swaying Paddy)
            AnimatedBuilder(
              animation: Listenable.merge([hillSlide, _breezeCtrl]),
              builder: (_, __) => CustomPaint(
                painter: _SmartFarmScenePainter(
                  intro: hillSlide.value,
                  breeze: _breezeCtrl.value,
                ),
              ),
            ),

            // Top-right Skip pill
            SafeArea(
              child: Align(
                alignment: Alignment.topRight,
                child: Padding(
                  padding: const EdgeInsets.only(top: 12, right: 16),
                  child: TextButton(
                    style: TextButton.styleFrom(
                      foregroundColor: Colors.white.withValues(alpha: 0.85),
                      backgroundColor: Colors.white.withValues(alpha: 0.12),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(99)),
                    ),
                    onPressed: _goNext,
                    child: const Text(
                      'Lewati →',
                      style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                    ),
                  ),
                ),
              ),
            ),

            // Center Brand Identity
            SafeArea(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 28),
                child: Column(
                  children: [
                    const Spacer(flex: 2),
                    ScaleTransition(
                      scale: logoScale,
                      child: Container(
                        padding: const EdgeInsets.all(6),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(30),
                          border: Border.all(
                            color: const Color(0xFFF2C14E).withValues(alpha: 0.85),
                            width: 2.2,
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.28),
                              blurRadius: 28,
                              offset: const Offset(0, 12),
                            ),
                          ],
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(24),
                          child: Image.asset(
                            'assets/icon/app_icon.png',
                            width: 98,
                            height: 98,
                            fit: BoxFit.cover,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 22),
                    FadeTransition(
                      opacity: textFade,
                      child: SlideTransition(
                        position: Tween<Offset>(
                          begin: const Offset(0, 0.18),
                          end: Offset.zero,
                        ).animate(textFade),
                        child: Column(
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4.5),
                              decoration: BoxDecoration(
                                color: const Color(0xFFF2C14E).withValues(alpha: 0.18),
                                borderRadius: BorderRadius.circular(99),
                                border: Border.all(
                                  color: const Color(0xFFF2C14E).withValues(alpha: 0.5),
                                ),
                              ),
                              child: const Text(
                                'SMART DESA DIGITAL',
                                style: TextStyle(
                                  color: Color(0xFFFFE599),
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: 1.4,
                                ),
                              ),
                            ),
                            const SizedBox(height: 10),
                            const Text(
                              'Smart Desa Kediren',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 26,
                                fontWeight: FontWeight.w800,
                                letterSpacing: -0.5,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Desa Digital & Pelayanan Terpadu\nKec. Lembeyan · Kab. Magetan',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: Colors.white.withValues(alpha: 0.86),
                                fontSize: 12.8,
                                height: 1.45,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const Spacer(flex: 3),
                    // Smooth loading progress pill
                    AnimatedBuilder(
                      animation: progressAnim,
                      builder: (_, __) => SizedBox(
                        width: 140,
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(99),
                          child: LinearProgressIndicator(
                            value: progressAnim.value,
                            minHeight: 4,
                            backgroundColor: Colors.white.withValues(alpha: 0.2),
                            color: const Color(0xFFF2C14E),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'Abadi Jaya · Smart Desa Platform',
                      style: TextStyle(
                        color: Colors.white.withValues(alpha: 0.65),
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 0.3,
                      ),
                    ),
                    const SizedBox(height: 22),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SmartFarmScenePainter extends CustomPainter {
  final double intro;
  final double breeze;

  _SmartFarmScenePainter({required this.intro, required this.breeze});

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    // 1. Rising Golden Dawn Sun + Soft Breathing Glow Rings
    final sunX = w * 0.5;
    final sunY = h * (0.76 - 0.14 * intro);
    final pulse = 1.0 + 0.06 * math.sin(breeze * math.pi * 2);

    for (int i = 3; i >= 1; i--) {
      final glowPaint = Paint()
        ..color = const Color(0xFFF2C14E).withValues(alpha: 0.055 * (4 - i) * intro)
        ..style = PaintingStyle.fill;
      canvas.drawCircle(Offset(sunX, sunY), (36.0 * i) * pulse, glowPaint);
    }

    // Subtle Smart-Farm IoT Signal Arcs above the horizon
    final signalPaint = Paint()
      ..color = const Color(0xFFFFE599).withValues(alpha: 0.22 * intro)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round;
    for (int r = 1; r <= 3; r++) {
      final radius = (42.0 * r) + (breeze * 16);
      final alpha = (1.0 - ((radius - 42) / 140)).clamp(0.0, 0.35) * intro;
      signalPaint.color = const Color(0xFFFFE599).withValues(alpha: alpha);
      canvas.drawArc(
        Rect.fromCircle(center: Offset(sunX, sunY), radius: radius),
        -math.pi * 0.82,
        math.pi * 0.64,
        false,
        signalPaint,
      );
    }

    // 2. Layered Terraced Rice Fields (Terasering Sawah Kediren)
    final slideOffset = (1.0 - intro) * 90;

    // Back hill
    final backHill = Path()
      ..moveTo(0, h)
      ..lineTo(0, h * 0.72 + slideOffset)
      ..quadraticBezierTo(w * 0.28, h * 0.63 + slideOffset, w * 0.56, h * 0.71 + slideOffset)
      ..quadraticBezierTo(w * 0.82, h * 0.78 + slideOffset, w, h * 0.68 + slideOffset)
      ..lineTo(w, h)
      ..close();
    canvas.drawPath(backHill, Paint()..color = const Color(0xFF0A5C41).withValues(alpha: 0.75));

    // Middle terraced paddy field
    final midHill = Path()
      ..moveTo(0, h)
      ..lineTo(0, h * 0.79 + slideOffset * 0.8)
      ..quadraticBezierTo(w * 0.35, h * 0.73 + slideOffset * 0.8, w * 0.68, h * 0.80 + slideOffset * 0.8)
      ..quadraticBezierTo(w * 0.88, h * 0.84 + slideOffset * 0.8, w, h * 0.77 + slideOffset * 0.8)
      ..lineTo(w, h)
      ..close();
    canvas.drawPath(midHill, Paint()..color = const Color(0xFF084B35).withValues(alpha: 0.88));

    // Front rich emerald terrace
    final frontHill = Path()
      ..moveTo(0, h)
      ..lineTo(0, h * 0.86 + slideOffset * 0.5)
      ..quadraticBezierTo(w * 0.45, h * 0.82 + slideOffset * 0.5, w, h * 0.88 + slideOffset * 0.5)
      ..lineTo(w, h)
      ..close();
    canvas.drawPath(frontHill, Paint()..color = const Color(0xFF053626));

    // 3. Gently Swaying Golden-Green Rice Stalks (Bulir Padi) along bottom edges
    final stalkPaint = Paint()
      ..color = const Color(0xFFF2C14E).withValues(alpha: 0.45 * intro)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.0
      ..strokeCap = StrokeCap.round;

    final grainPaint = Paint()
      ..color = const Color(0xFFFFE599).withValues(alpha: 0.55 * intro)
      ..style = PaintingStyle.fill;

    final stalkPositions = [0.08, 0.15, 0.23, 0.77, 0.85, 0.92];
    for (int i = 0; i < stalkPositions.length; i++) {
      final baseX = w * stalkPositions[i];
      final baseY = h * 0.94 + slideOffset * 0.4;
      final sway = math.sin((breeze * math.pi * 2) + i * 0.9) * 7.5;
      final height = 44.0 + (i % 3) * 10.0;

      final tipX = baseX + sway + (i < 3 ? 8 : -8);
      final tipY = baseY - height;

      final stalk = Path()
        ..moveTo(baseX, baseY)
        ..quadraticBezierTo(baseX + sway * 0.5, baseY - height * 0.55, tipX, tipY);
      canvas.drawPath(stalk, stalkPaint);

      // Rice grains near tip
      canvas.drawCircle(Offset(tipX, tipY), 2.8, grainPaint);
      canvas.drawCircle(Offset(tipX - 3, tipY + 6), 2.3, grainPaint);
      canvas.drawCircle(Offset(tipX + 3, tipY + 10), 2.0, grainPaint);
    }
  }

  @override
  bool shouldRepaint(covariant _SmartFarmScenePainter old) =>
      old.intro != intro || old.breeze != breeze;
}
