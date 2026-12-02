import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../theme/desa_theme.dart';

class SmoothChartSeries {
  final String label;
  final List<double> values;
  final Color color;

  const SmoothChartSeries({
    required this.label,
    required this.values,
    required this.color,
  });
}

/// Grafik Garis & Area Smooth (Cubic Bezier Spline) dengan animasi halus.
class DesaSmoothAreaChart extends StatelessWidget {
  final List<String> xLabels;
  final List<SmoothChartSeries> series;
  final double height;

  const DesaSmoothAreaChart({
    super.key,
    required this.xLabels,
    required this.series,
    this.height = 156,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = context.isDark;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Legend pills
        if (series.length > 1) ...[
          Wrap(
            spacing: 12,
            runSpacing: 6,
            children: series
                .map(
                  (s) => Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 10,
                        height: 10,
                        decoration: BoxDecoration(color: s.color, shape: BoxShape.circle),
                      ),
                      const SizedBox(width: 5),
                      Text(
                        s.label,
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: context.desaMuted,
                        ),
                      ),
                    ],
                  ),
                )
                .toList(),
          ),
          const SizedBox(height: 10),
        ],
        TweenAnimationBuilder<double>(
          tween: Tween(begin: 0.0, end: 1.0),
          duration: const Duration(milliseconds: 900),
          curve: Curves.easeOutCubic,
          builder: (_, t, __) {
            return SizedBox(
              height: height,
              width: double.infinity,
              child: CustomPaint(
                painter: _SmoothAreaPainter(
                  series: series,
                  progress: t,
                  gridColor: isDark
                      ? Colors.white.withValues(alpha: 0.08)
                      : Colors.black.withValues(alpha: 0.06),
                  dotBorderColor: context.desaSurface,
                ),
              ),
            );
          },
        ),
        if (xLabels.isNotEmpty) ...[
          const SizedBox(height: 6),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: xLabels
                .map(
                  (lbl) => Flexible(
                    child: Text(
                      lbl,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w700,
                        color: context.desaMuted,
                      ),
                    ),
                  ),
                )
                .toList(),
          ),
        ],
      ],
    );
  }
}

class _SmoothAreaPainter extends CustomPainter {
  final List<SmoothChartSeries> series;
  final double progress;
  final Color gridColor;
  final Color dotBorderColor;

  _SmoothAreaPainter({
    required this.series,
    required this.progress,
    required this.gridColor,
    required this.dotBorderColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final topPad = 14.0;
    final bottomPad = 8.0;
    final usableH = math.max(10.0, size.height - topPad - bottomPad);

    // Subtle horizontal gridlines
    final gridPaint = Paint()
      ..color = gridColor
      ..strokeWidth = 1;
    for (int i = 0; i <= 3; i++) {
      final y = topPad + (usableH * i / 3);
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    double maxVal = 0;
    for (final s in series) {
      for (final v in s.values) {
        if (v > maxVal) maxVal = v;
      }
    }
    if (maxVal <= 0) maxVal = 1;

    for (final s in series) {
      if (s.values.isEmpty) continue;
      final n = s.values.length;
      final pts = <Offset>[];
      for (int i = 0; i < n; i++) {
        final x = n == 1 ? size.width / 2 : (size.width * i / (n - 1));
        final norm = (s.values[i] / maxVal).clamp(0.0, 1.0) * progress;
        final y = topPad + usableH * (1 - norm);
        pts.add(Offset(x, y));
      }

      final linePath = Path()..moveTo(pts.first.dx, pts.first.dy);
      for (int i = 0; i < pts.length - 1; i++) {
        final p0 = pts[i];
        final p1 = pts[i + 1];
        final ctrlX = (p0.dx + p1.dx) / 2;
        linePath.cubicTo(ctrlX, p0.dy, ctrlX, p1.dy, p1.dx, p1.dy);
      }

      // Soft translucent gradient fill under smooth curve
      final fillPath = Path.from(linePath)
        ..lineTo(pts.last.dx, topPad + usableH)
        ..lineTo(pts.first.dx, topPad + usableH)
        ..close();

      final fillPaint = Paint()
        ..shader = LinearGradient(
          colors: [
            s.color.withValues(alpha: 0.28),
            s.color.withValues(alpha: 0.02),
          ],
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
        ).createShader(Rect.fromLTWH(0, topPad, size.width, usableH));
      canvas.drawPath(fillPath, fillPaint);

      // Smooth curve stroke
      final strokePaint = Paint()
        ..color = s.color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.8
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round;
      canvas.drawPath(linePath, strokePaint);

      // Glowing point dots
      final dotFill = Paint()..color = s.color;
      final dotRing = Paint()
        ..color = dotBorderColor
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2;
      for (final p in pts) {
        canvas.drawCircle(p, 4.2, dotFill);
        canvas.drawCircle(p, 4.2, dotRing);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _SmoothAreaPainter old) =>
      old.progress != progress || old.series != series || old.gridColor != gridColor;
}

class DonutSegment {
  final String label;
  final double value;
  final Color color;
  final String? valueText;

  const DonutSegment({
    required this.label,
    required this.value,
    required this.color,
    this.valueText,
  });
}

/// Grafik Donut Smooth dengan animasi putaran & label tengah.
class DesaSmoothDonutChart extends StatelessWidget {
  final List<DonutSegment> segments;
  final String centerTitle;
  final String centerSubtitle;
  final double size;

  const DesaSmoothDonutChart({
    super.key,
    required this.segments,
    required this.centerTitle,
    required this.centerSubtitle,
    this.size = 124,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        TweenAnimationBuilder<double>(
          tween: Tween(begin: 0.0, end: 1.0),
          duration: const Duration(milliseconds: 900),
          curve: Curves.easeOutCubic,
          builder: (_, t, __) {
            return SizedBox(
              width: size,
              height: size,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  CustomPaint(
                    size: Size.square(size),
                    painter: _SmoothDonutPainter(
                      segments: segments,
                      progress: t,
                      trackColor: context.desaBorder,
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.all(18),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        FittedBox(
                          fit: BoxFit.scaleDown,
                          child: Text(
                            centerTitle,
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w900,
                              color: context.desaInk,
                            ),
                          ),
                        ),
                        Text(
                          centerSubtitle,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 9.8,
                            fontWeight: FontWeight.w700,
                            color: context.desaMuted,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            );
          },
        ),
        const SizedBox(width: 14),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: segments.map((seg) {
              return Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Row(
                  children: [
                    Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(
                        color: seg.color,
                        borderRadius: BorderRadius.circular(3),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            seg.label,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.w700,
                              color: context.desaMuted,
                            ),
                          ),
                          if (seg.valueText != null)
                            Text(
                              seg.valueText!,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w900,
                                color: context.desaInk,
                              ),
                            ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
        ),
      ],
    );
  }
}

class _SmoothDonutPainter extends CustomPainter {
  final List<DonutSegment> segments;
  final double progress;
  final Color trackColor;

  _SmoothDonutPainter({
    required this.segments,
    required this.progress,
    required this.trackColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    const strokeW = 14.0;
    final rect = Rect.fromCircle(
      center: Offset(size.width / 2, size.height / 2),
      radius: (size.width - strokeW) / 2,
    );

    final trackPaint = Paint()
      ..color = trackColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = strokeW;
    canvas.drawArc(rect, 0, math.pi * 2, false, trackPaint);

    final total = segments.fold<double>(0, (acc, s) => acc + math.max(0, s.value));
    if (total <= 0) return;

    double startAngle = -math.pi / 2;
    for (final s in segments) {
      if (s.value <= 0) continue;
      final sweep = (s.value / total) * math.pi * 2 * progress;
      final paint = Paint()
        ..color = s.color
        ..style = PaintingStyle.stroke
        ..strokeWidth = strokeW
        ..strokeCap = StrokeCap.round;
      canvas.drawArc(rect, startAngle, math.max(0.02, sweep - 0.06), false, paint);
      startAngle += sweep;
    }
  }

  @override
  bool shouldRepaint(covariant _SmoothDonutPainter old) =>
      old.progress != progress || old.segments != segments;
}
