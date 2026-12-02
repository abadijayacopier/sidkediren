import 'package:flutter/material.dart';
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
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(
      content: Text(message),
      backgroundColor: isError ? DesaColors.goRed : DesaColors.goGreen,
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
    ),
  );
}

Future<bool> confirmDesaDelete(
  BuildContext context, {
  required String title,
  required String message,
  String confirmLabel = 'Hapus',
}) async {
  final result = await showDialog<bool>(
    context: context,
    builder: (ctx) => AlertDialog(
      backgroundColor: DesaColors.surfaceWhite,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      title: Text(
        title,
        style: const TextStyle(fontSize: 16.5, fontWeight: FontWeight.w800, color: DesaColors.ink),
      ),
      content: Text(
        message,
        style: const TextStyle(fontSize: 13, color: DesaColors.mutedInk, height: 1.45),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(ctx, false),
          child: const Text('Batal', style: TextStyle(color: DesaColors.mutedInk)),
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
  return showModalBottomSheet<T>(
    context: context,
    isScrollControlled: true,
    backgroundColor: DesaColors.surfaceWhite,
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
              top: 14,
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
                        width: 40,
                        height: 4,
                        decoration: BoxDecoration(
                          color: DesaColors.borderLight,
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
                                style: const TextStyle(
                                  fontSize: 17,
                                  fontWeight: FontWeight.w800,
                                  color: DesaColors.ink,
                                ),
                              ),
                              if (subtitle != null && subtitle.isNotEmpty) ...[
                                const SizedBox(height: 2),
                                Text(
                                  subtitle,
                                  style: const TextStyle(
                                    fontSize: 12,
                                    color: DesaColors.mutedInk,
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                        IconButton(
                          onPressed: () => Navigator.pop(ctx),
                          icon: const Icon(Icons.close_rounded, color: DesaColors.mutedInk),
                          tooltip: 'Tutup',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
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
      decoration: InputDecoration(
        hintText: hintText,
        hintStyle: const TextStyle(fontSize: 13, color: DesaColors.mutedInk),
        prefixIcon: const Icon(Icons.search_rounded, color: DesaColors.mutedInk, size: 20),
        suffixIcon: controller.text.isNotEmpty
            ? IconButton(
                icon: const Icon(Icons.clear_rounded, size: 18, color: DesaColors.mutedInk),
                onPressed: () {
                  controller.clear();
                  onChanged?.call('');
                  onSubmitted?.call();
                },
              )
            : null,
        filled: true,
        fillColor: DesaColors.surfaceWhite,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: DesaColors.borderLight),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: DesaColors.borderLight),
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
                  fontWeight: FontWeight.w700,
                  color: active ? Colors.white : DesaColors.ink,
                ),
              ),
              selected: active,
              selectedColor: DesaColors.goGreen,
              backgroundColor: DesaColors.surfaceWhite,
              side: BorderSide(
                color: active ? DesaColors.goGreen : DesaColors.borderLight,
              ),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(99)),
              showCheckmark: false,
              onSelected: (_) => onSelected(opt),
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
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bgColor ?? color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(99),
      ),
      child: Text(
        label,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w800,
          color: color,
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
              width: 64,
              height: 64,
              decoration: BoxDecoration(
                color: DesaColors.goGreenSoft,
                borderRadius: BorderRadius.circular(22),
              ),
              child: Icon(icon, size: 32, color: DesaColors.goGreen),
            ),
            const SizedBox(height: 14),
            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 15.5,
                fontWeight: FontWeight.w800,
                color: DesaColors.ink,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              subtitle,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 12.5,
                color: DesaColors.mutedInk,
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
              width: 58,
              height: 58,
              decoration: BoxDecoration(
                color: DesaColors.goRedSoft,
                borderRadius: BorderRadius.circular(20),
              ),
              child: const Icon(Icons.cloud_off_rounded, size: 30, color: DesaColors.goRed),
            ),
            const SizedBox(height: 12),
            Text(
              message,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: DesaColors.ink,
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
        color: DesaColors.surfaceWhite,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: borderColor ?? DesaColors.borderLight),
      ),
      child: child,
    );
    if (onTap == null) return container;
    return Material(
      color: Colors.transparent,
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: onTap,
        child: container,
      ),
    );
  }
}
