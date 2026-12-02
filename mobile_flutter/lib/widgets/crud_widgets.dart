import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';
import '../theme/desa_theme.dart';

final _rpFmt = NumberFormat.currency(locale: 'id_ID', symbol: 'Rp ', decimalDigits: 0);

String formatRupiah(dynamic value) {
  final num n = value is num
      ? value
      : double.tryParse(value?.toString() ?? '0') ?? 0;
  return _rpFmt.format(n);
}

String formatShortDate(dynamic raw) {
  if (raw == null) return '-';
  final s = raw.toString().trim();
  if (s.isEmpty) return '-';
  final parsed = DateTime.tryParse(s);
  if (parsed == null) return s.length > 10 ? s.substring(0, 10) : s;
  final local = parsed.toLocal();
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  return '${local.day} ${months[local.month - 1]} ${local.year}';
}

void showDesaSnack(
  BuildContext context,
  String message, {
  bool isError = false,
}) {
  if (!context.mounted) return;
  HapticFeedback.lightImpact();
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(
      content: Row(
        children: [
          Icon(
            isError ? Icons.error_outline_rounded : Icons.check_circle_outline_rounded,
            color: Colors.white,
            size: 18,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              message,
              style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
            ),
          ),
        ],
      ),
      backgroundColor: isError ? DesaColors.goRed : DesaColors.goGreen,
      behavior: SnackBarBehavior.floating,
      margin: const EdgeInsets.fromLTRB(16, 0, 16, 14),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
    ),
  );
}

Future<bool> confirmDesaDelete(
  BuildContext context, {
  required String title,
  required String message,
  String confirmLabel = 'Hapus',
}) async {
  HapticFeedback.mediumImpact();
  final result = await showDialog<bool>(
    context: context,
    builder: (ctx) => AlertDialog(
      backgroundColor: ctx.desaSurface,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      title: Row(
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(
              color: DesaColors.goRedSoft,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed, size: 20),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              title,
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: ctx.desaInk),
            ),
          ),
        ],
      ),
      content: Text(
        message,
        style: TextStyle(fontSize: 13, color: ctx.desaMuted, height: 1.45),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(ctx, false),
          child: Text('Batal', style: TextStyle(color: ctx.desaMuted, fontWeight: FontWeight.w700)),
        ),
        ElevatedButton(
          style: ElevatedButton.styleFrom(backgroundColor: DesaColors.goRed),
          onPressed: () => Navigator.pop(ctx, true),
          child: Text(confirmLabel),
        ),
      ],
    ),
  );
  return result == true;
}

Future<T?> showDesaFormSheet<T>(
  BuildContext context, {
  required String title,
  String? subtitle,
  required Widget Function(BuildContext ctx, StateSetter setModalState) builder,
}) {
  HapticFeedback.selectionClick();
  return showModalBottomSheet<T>(
    context: context,
    isScrollControlled: true,
    backgroundColor: context.desaSurface,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
    ),
    builder: (ctx) => StatefulBuilder(
      builder: (ctx, setModalState) {
        return SafeArea(
          top: false,
          child: Padding(
            padding: EdgeInsets.only(
              left: 20,
              right: 20,
              top: 12,
              bottom: MediaQuery.viewInsetsOf(ctx).bottom + 20,
            ),
            child: ConstrainedBox(
              constraints: BoxConstraints(
                maxHeight: MediaQuery.sizeOf(ctx).height * 0.88,
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Center(
                      child: Container(
                        width: 42,
                        height: 4.5,
                        decoration: BoxDecoration(
                          color: ctx.desaBorder,
                          borderRadius: BorderRadius.circular(99),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                title,
                                style: TextStyle(
                                  fontSize: 17.5,
                                  fontWeight: FontWeight.w900,
                                  letterSpacing: -0.25,
                                  color: ctx.desaInk,
                                ),
                              ),
                              if (subtitle != null && subtitle.isNotEmpty) ...[
                                const SizedBox(height: 3),
                                Text(
                                  subtitle,
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: ctx.desaMuted,
                                    height: 1.35,
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                        IconButton(
                          onPressed: () => Navigator.pop(ctx),
                          icon: Icon(Icons.close_rounded, color: ctx.desaMuted),
                          tooltip: 'Tutup',
                        ),
                      ],
                    ),
                    Divider(height: 20, color: ctx.desaBorder),
                    builder(ctx, setModalState),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    ),
  );
}

/// Smooth pulsing skeleton shimmer list for premium loading states.
class DesaShimmerList extends StatefulWidget {
  final int itemCount;

  const DesaShimmerList({super.key, this.itemCount = 5});

  @override
  State<DesaShimmerList> createState() => _DesaShimmerListState();
}

class _DesaShimmerListState extends State<DesaShimmerList>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1100),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _ctrl,
      builder: (ctx, _) {
        final baseColor = ctx.isDark
            ? Color.lerp(DesaColors.darkSurface, DesaColors.darkSurfaceElevated, _ctrl.value)!
            : Color.lerp(const Color(0xFFEBE8DE), const Color(0xFFF6F4EE), _ctrl.value)!;
        return ListView.separated(
          primary: false,
          padding: const EdgeInsets.all(16),
          itemCount: widget.itemCount,
          separatorBuilder: (_, __) => const SizedBox(height: 10),
          itemBuilder: (_, __) => Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: ctx.desaSurface,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: ctx.desaBorder),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(width: 90, height: 18, decoration: BoxDecoration(color: baseColor, borderRadius: BorderRadius.circular(99))),
                    const Spacer(),
                    Container(width: 64, height: 14, decoration: BoxDecoration(color: baseColor, borderRadius: BorderRadius.circular(8))),
                  ],
                ),
                const SizedBox(height: 12),
                Container(width: double.infinity, height: 16, decoration: BoxDecoration(color: baseColor, borderRadius: BorderRadius.circular(8))),
                const SizedBox(height: 8),
                Container(width: 190, height: 12, decoration: BoxDecoration(color: baseColor, borderRadius: BorderRadius.circular(8))),
              ],
            ),
          ),
        );
      },
    );
  }
}

/// Official Civic Digital Document Card (for Kartu Keluarga Digital & Surat Terbit Resmi).
class DesaOfficialDocCard extends StatelessWidget {
  final String eyebrow;
  final String title;
  final String docNumber;
  final String subtitle;
  final String? footer;
  final IconData icon;
  final VoidCallback? onCopyNumber;
  final Widget? trailing;

  const DesaOfficialDocCard({
    super.key,
    required this.eyebrow,
    required this.title,
    required this.docNumber,
    required this.subtitle,
    this.footer,
    this.icon = Icons.verified_rounded,
    this.onCopyNumber,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [DesaColors.goGreenDeep, DesaColors.goGreen, Color(0xFF0E805C)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: const Color(0xFFE8B85C).withValues(alpha: 0.45), width: 1.2),
        boxShadow: [
          BoxShadow(
            color: DesaColors.goGreenDeep.withValues(alpha: 0.24),
            blurRadius: 16,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Stack(
        children: [
          Positioned(
            right: -24,
            top: -24,
            child: Container(
              width: 110,
              height: 110,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white.withValues(alpha: 0.06),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFFE8B85C).withValues(alpha: 0.22),
                        borderRadius: BorderRadius.circular(99),
                        border: Border.all(color: const Color(0xFFE8B85C).withValues(alpha: 0.5)),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(icon, size: 13, color: const Color(0xFFFFE599)),
                          const SizedBox(width: 5),
                          Text(
                            eyebrow.toUpperCase(),
                            style: const TextStyle(
                              color: Color(0xFFFFE599),
                              fontSize: 10,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 0.8,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const Spacer(),
                    if (trailing != null) trailing!,
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  title,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 16,
                    fontWeight: FontWeight.w900,
                    letterSpacing: -0.2,
                  ),
                ),
                const SizedBox(height: 8),
                InkWell(
                  borderRadius: BorderRadius.circular(12),
                  onTap: onCopyNumber,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    decoration: BoxDecoration(
                      color: Colors.black.withValues(alpha: 0.22),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Colors.white.withValues(alpha: 0.16)),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Flexible(
                          child: Text(
                            docNumber,
                            style: const TextStyle(
                              color: Color(0xFFFFE599),
                              fontSize: 13.5,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 0.4,
                            ),
                          ),
                        ),
                        if (onCopyNumber != null) ...[
                          const SizedBox(width: 8),
                          const Icon(Icons.copy_rounded, size: 15, color: Colors.white),
                        ],
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  subtitle,
                  style: const TextStyle(color: Colors.white, fontSize: 12.5, fontWeight: FontWeight.w600),
                ),
                if (footer != null && footer!.isNotEmpty) ...[
                  const SizedBox(height: 3),
                  Text(
                    footer!,
                    style: const TextStyle(color: Color(0xFFD0ECE1), fontSize: 11.5),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class DesaSearchBar extends StatelessWidget {
  final TextEditingController controller;
  final String hintText;
  final ValueChanged<String>? onChanged;
  final VoidCallback? onSubmitted;

  const DesaSearchBar({
    super.key,
    required this.controller,
    required this.hintText,
    this.onChanged,
    this.onSubmitted,
  });

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      textInputAction: TextInputAction.search,
      onChanged: onChanged,
      onSubmitted: (_) => onSubmitted?.call(),
      style: TextStyle(fontSize: 13.5, color: context.desaInk),
      decoration: InputDecoration(
        hintText: hintText,
        hintStyle: TextStyle(fontSize: 13, color: context.desaMuted),
        prefixIcon: Icon(Icons.search_rounded, color: context.desaPrimary, size: 20),
        suffixIcon: controller.text.isNotEmpty
            ? IconButton(
                icon: Icon(Icons.clear_rounded, size: 18, color: context.desaMuted),
                onPressed: () {
                  controller.clear();
                  onChanged?.call('');
                  onSubmitted?.call();
                },
              )
            : null,
        filled: true,
        fillColor: context.desaSurface,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide(color: context.desaBorder),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide(color: context.desaBorder),
        ),
      ),
    );
  }
}

class DesaChipFilter extends StatelessWidget {
  final List<String> options;
  final String selected;
  final ValueChanged<String> onSelected;
  final String Function(String)? labelBuilder;

  const DesaChipFilter({
    super.key,
    required this.options,
    required this.selected,
    required this.onSelected,
    this.labelBuilder,
  });

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: options.map((opt) {
          final active = opt == selected;
          final label = labelBuilder != null ? labelBuilder!(opt) : opt;
          return Padding(
            padding: const EdgeInsets.only(right: 8),
            child: ChoiceChip(
              label: Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                  color: active ? Colors.white : context.desaInk,
                ),
              ),
              selected: active,
              selectedColor: DesaColors.goGreen,
              backgroundColor: context.desaSurface,
              side: BorderSide(
                color: active ? DesaColors.goGreen : context.desaBorder,
              ),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(99)),
              showCheckmark: false,
              onSelected: (_) {
                HapticFeedback.selectionClick();
                onSelected(opt);
              },
            ),
          );
        }).toList(),
      ),
    );
  }
}

class DesaStatusBadge extends StatelessWidget {
  final String label;
  final Color color;
  final Color? bgColor;

  const DesaStatusBadge({
    super.key,
    required this.label,
    required this.color,
    this.bgColor,
  });

  factory DesaStatusBadge.fromStatus(String raw) {
    final s = raw.trim().toUpperCase();
    if (s == 'SELESAI' || s == 'DISETUJUI' || s == 'AKTIF' || s == 'PUBLISHED' || s == 'PEMASUKAN' || s == 'MASUK') {
      return DesaStatusBadge(label: raw, color: DesaColors.goGreen, bgColor: DesaColors.goGreenSoft);
    }
    if (s == 'DITOLAK' || s == 'DIBATALKAN' || s == 'PENGELUARAN' || s == 'KELUAR' || s == 'NONAKTIF') {
      return DesaStatusBadge(label: raw, color: DesaColors.goRed, bgColor: DesaColors.goRedSoft);
    }
    if (s == 'DIPROSES' || s == 'BERJALAN' || s == 'ESKALASI') {
      return DesaStatusBadge(label: raw, color: DesaColors.goTealDark, bgColor: DesaColors.goTealSoft);
    }
    return DesaStatusBadge(label: raw, color: DesaColors.goGold, bgColor: DesaColors.goGoldSoft);
  }

  @override
  Widget build(BuildContext context) {
    final isDark = context.isDark;
    final fg = isDark ? color.withValues(alpha: 0.95) : color;
    final bg = isDark ? color.withValues(alpha: 0.18) : (bgColor ?? color.withValues(alpha: 0.12));
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(99),
      ),
      child: Text(
        label,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w800,
          color: fg,
        ),
      ),
    );
  }
}

class DesaEmptyState extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final String? actionLabel;
  final VoidCallback? onAction;

  const DesaEmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.subtitle,
    this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 68,
              height: 68,
              decoration: BoxDecoration(
                color: context.desaPrimarySoft,
                borderRadius: BorderRadius.circular(22),
              ),
              child: Icon(icon, size: 32, color: context.desaPrimary),
            ),
            const SizedBox(height: 14),
            Text(
              title,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 15.5,
                fontWeight: FontWeight.w900,
                color: context.desaInk,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              subtitle,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 12.5,
                color: context.desaMuted,
                height: 1.45,
              ),
            ),
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: 16),
              ElevatedButton.icon(
                onPressed: onAction,
                icon: const Icon(Icons.add_rounded, size: 18),
                label: Text(actionLabel!),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class DesaErrorState extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;

  const DesaErrorState({
    super.key,
    required this.message,
    required this.onRetry,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 62,
              height: 62,
              decoration: BoxDecoration(
                color: DesaColors.goRed.withValues(alpha: 0.14),
                borderRadius: BorderRadius.circular(20),
              ),
              child: const Icon(Icons.cloud_off_rounded, size: 30, color: DesaColors.goRed),
            ),
            const SizedBox(height: 12),
            Text(
              message,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: context.desaInk,
                height: 1.4,
              ),
            ),
            const SizedBox(height: 14),
            OutlinedButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh_rounded, size: 18),
              label: const Text('Coba Lagi'),
            ),
          ],
        ),
      ),
    );
  }
}

class DesaCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final VoidCallback? onTap;
  final Color? borderColor;

  const DesaCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(15),
    this.onTap,
    this.borderColor,
  });

  @override
  Widget build(BuildContext context) {
    final container = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: context.desaSurface,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: borderColor ?? context.desaBorder),
        boxShadow: context.desaCardShadow,
      ),
      child: child,
    );
    if (onTap == null) return container;
    return Material(
      color: Colors.transparent,
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: () {
          HapticFeedback.selectionClick();
          onTap!();
        },
        child: container,
      ),
    );
  }
}
