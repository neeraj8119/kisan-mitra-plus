import { Ionicons } from "@expo/vector-icons";
import type { PropsWithChildren, ReactNode } from "react";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { useApp } from "@/store/app-store";
import {
  cardShadow,
  colors,
  radius,
  webCursor,
} from "@/lib/theme";
import type {
  ConsultationStatus,
  ContentStatus,
  ReportStatus,
} from "@/data/types";

type IconName = keyof typeof Ionicons.glyphMap;

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */

type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "dark"
  | "lime"
  | "danger";
type ButtonSize = "sm" | "md" | "lg";

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  disabled,
  loading,
  fullWidth,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = buttonPalette[variant];
  const metrics = buttonMetrics[size];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          paddingVertical: metrics.py,
          paddingHorizontal: metrics.px,
          opacity: disabled ? 0.45 : pressed ? 0.86 : 1,
        },
        fullWidth && styles.buttonFull,
        webCursor(),
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : icon ? (
        <Ionicons name={icon} size={metrics.icon} color={palette.text} />
      ) : null}
      <Text
        style={[
          styles.buttonLabel,
          { color: palette.text, fontSize: metrics.font },
        ]}>
        {label}
      </Text>
      {iconRight ? (
        <Ionicons name={iconRight} size={metrics.icon} color={palette.text} />
      ) : null}
    </Pressable>
  );
}

const buttonPalette: Record<
  ButtonVariant,
  { bg: string; border: string; text: string }
> = {
  primary: { bg: colors.green, border: colors.green, text: colors.white },
  secondary: {
    bg: colors.surface,
    border: colors.lineStrong,
    text: colors.ink,
  },
  ghost: { bg: "transparent", border: "transparent", text: colors.green },
  dark: {
    bg: colors.greenDeep,
    border: colors.greenDeep,
    text: colors.white,
  },
  lime: { bg: colors.lime, border: colors.lime, text: colors.greenDeep },
  danger: {
    bg: colors.redLight,
    border: "#fecaca",
    text: colors.red,
  },
};

const buttonMetrics: Record<
  ButtonSize,
  { py: number; px: number; font: number; icon: number }
> = {
  sm: { py: 8, px: 13, font: 12.5, icon: 15 },
  md: { py: 12, px: 19, font: 14, icon: 17 },
  lg: { py: 16, px: 26, font: 15.5, icon: 19 },
};

/* ------------------------------------------------------------------ */
/* Chip                                                                */
/* ------------------------------------------------------------------ */

export function Chip({
  label,
  active,
  onPress,
  icon,
  emoji,
  compact,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: IconName;
  emoji?: string;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        compact && styles.chipCompact,
        {
          backgroundColor: active ? colors.green : colors.surface,
          borderColor: active ? colors.green : colors.lineStrong,
        },
        pressed && { opacity: 0.82 },
        webCursor(),
      ]}>
      {emoji ? <Text style={styles.chipEmoji}>{emoji}</Text> : null}
      {icon ? (
        <Ionicons
          name={icon}
          size={14}
          color={active ? colors.white : colors.inkSoft}
        />
      ) : null}
      <Text
        style={[
          styles.chipText,
          active ? styles.chipTextActive : styles.chipTextIdle,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* Card + headings                                                     */
/* ------------------------------------------------------------------ */

export function Card({
  children,
  style,
  elevated = true,
  padding,
}: PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
  padding?: number;
}>) {
  return (
    <View
      style={[
        styles.card,
        elevated && cardShadow,
        padding !== undefined && { padding },
        style,
      ]}>
      {children}
    </View>
  );
}

export function SectionHeading({
  title,
  subtitle,
  action,
  style,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionHeading, style]}>
      <View style={styles.sectionHeadingText}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

/* ------------------------------------------------------------------ */
/* Status badge                                                        */
/* ------------------------------------------------------------------ */

const statusPalette: Record<string, { bg: string; text: string }> = {
  requested: { bg: colors.amberLight, text: colors.amber },
  scheduled: { bg: colors.greenSoft, text: colors.green },
  completed: { bg: "#eef2ef", text: colors.inkSoft },
  cancelled: { bg: colors.redLight, text: colors.red },
  open: { bg: colors.redLight, text: colors.red },
  resolved: { bg: colors.greenSoft, text: colors.green },
  draft: { bg: "#eef2ef", text: colors.inkSoft },
  in_review: { bg: colors.amberLight, text: colors.amber },
  published: { bg: colors.greenSoft, text: colors.green },
};

export function StatusBadge({
  status,
}: {
  status: ConsultationStatus | ReportStatus | ContentStatus;
}) {
  const { t } = useApp();
  const palette = statusPalette[status] ?? statusPalette.completed;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.bg },
      ]}>
      <Text style={[styles.badgeText, { color: palette.text }]}>
        {t(`status.${status}`)}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Tag                                                                 */
/* ------------------------------------------------------------------ */

export function Tag({
  label,
  bg,
  color,
  icon,
}: {
  label: string;
  bg?: string;
  color?: string;
  icon?: IconName;
}) {
  return (
    <View
      style={[
        styles.tag,
        { backgroundColor: bg ?? colors.greenSoft },
      ]}>
      {icon ? (
        <Ionicons name={icon} size={11} color={color ?? colors.green} />
      ) : null}
      <Text style={[styles.tagText, { color: color ?? colors.green }]}>
        {label}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Avatar                                                              */
/* ------------------------------------------------------------------ */

export function Avatar({
  name,
  size = 42,
  tint = colors.greenSoft,
  color = colors.green,
}: {
  name: string;
  size?: number;
  tint?: string;
  color?: string;
}) {
  const initials = name
    .replace(/^(Dr\.?|Mr\.?|Mrs\.?|Ms\.?)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: tint,
      }}>
      <Text
        style={{
          color,
          fontWeight: "800",
          fontSize: size * 0.34,
          letterSpacing: 0.2,
        }}>
        {initials}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Modal sheet                                                         */
/* ------------------------------------------------------------------ */

export function ModalSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 560,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: number;
}) {
  const { t } = useApp();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable
          accessibilityLabel={t("common.close")}
          style={styles.modalBackdrop}
          onPress={onClose}
        />
        <View style={[styles.modalCard, { maxWidth }]}>
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderText}>
              <Text style={styles.modalTitle}>{title}</Text>
              {subtitle ? (
                <Text style={styles.modalSubtitle}>{subtitle}</Text>
              ) : null}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("common.close")}
              onPress={onClose}
              style={({ pressed }) => [
                styles.modalClose,
                pressed && { opacity: 0.7 },
                webCursor(),
              ]}>
              <Ionicons name="close" size={20} color={colors.inkSoft} />
            </Pressable>
          </View>
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalBody}
            showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Form fields                                                         */
/* ------------------------------------------------------------------ */

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
  maxLength,
  error,
  hint,
  style,
  icon,
}: {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "numeric" | "phone-pad" | "number-pad";
  maxLength?: number;
  error?: string | null;
  hint?: string;
  style?: StyleProp<ViewStyle>;
  icon?: IconName;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, style]}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <View
        style={[
          styles.inputWrap,
          focused && styles.inputWrapFocused,
          !!error && styles.inputWrapError,
          multiline && styles.inputWrapMultiline,
        ]}>
        {icon ? (
          <Ionicons
            name={icon}
            size={17}
            color={colors.muted}
            style={styles.inputIcon}
          />
        ) : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#98a498"
          multiline={multiline}
          keyboardType={keyboardType}
          maxLength={maxLength}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            !!icon && { paddingLeft: 38 },
          ]}
        />
      </View>
      {error ? (
        <Text style={styles.fieldError}>{error}</Text>
      ) : hint ? (
        <Text style={styles.fieldHint}>{hint}</Text>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Stat tile                                                           */
/* ------------------------------------------------------------------ */

export function StatTile({
  icon,
  label,
  value,
  sub,
  tint,
  ink,
}: {
  icon: IconName;
  label: string;
  value: string;
  sub: string;
  tint: string;
  ink: string;
}) {
  return (
    <View style={styles.statTile}>
      <View style={[styles.statIcon, { backgroundColor: tint }]}>
        <Ionicons name={icon} size={19} color={ink} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statSub}>{sub}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: IconName;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={26} color={colors.green} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: radius.pill,
  },
  buttonFull: {
    alignSelf: "stretch",
  },
  buttonLabel: {
    fontWeight: "700",
    letterSpacing: 0.1,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: 9,
    paddingHorizontal: 15,
  },
  chipCompact: {
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  chipEmoji: {
    fontSize: 15,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  chipTextActive: {
    color: colors.white,
  },
  chipTextIdle: {
    color: colors.inkSoft,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.line,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 16,
  },
  sectionHeadingText: {
    flex: 1,
    gap: 4,
  },
  sectionTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.muted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
    alignSelf: "stretch",
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.35,
    textTransform: "uppercase",
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  modalRoot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
  },
  modalCard: {
    width: "100%",
    maxHeight: "86%",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: "hidden",
    ...cardShadow,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  modalHeaderText: {
    flex: 1,
    gap: 3,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.2,
  },
  modalSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.bgAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalBody: {
    padding: 22,
    gap: 14,
  },
  field: {
    gap: 7,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.inkSoft,
    letterSpacing: 0.1,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 14,
  },
  inputWrapFocused: {
    borderColor: colors.green,
    backgroundColor: colors.surface,
  },
  inputWrapError: {
    borderColor: colors.red,
  },
  inputWrapMultiline: {
    alignItems: "flex-start",
  },
  inputIcon: {
    position: "absolute",
    left: 13,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 14.5,
    color: colors.ink,
  } as TextStyle,
  inputMultiline: {
    minHeight: 106,
    paddingTop: 13,
    textAlignVertical: "top",
  } as TextStyle,
  fieldError: {
    fontSize: 12,
    color: colors.red,
    fontWeight: "600",
  },
  fieldHint: {
    fontSize: 12,
    color: colors.muted,
  },
  statTile: {
    flex: 1,
    minWidth: 150,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 18,
    gap: 2,
    ...cardShadow,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statValue: {
    fontSize: 27,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.6,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.inkSoft,
    marginTop: 2,
  },
  statSub: {
    fontSize: 11.5,
    color: colors.muted,
  },
  empty: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 42,
    paddingHorizontal: 22,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.ink,
    textAlign: "center",
  },
  emptyBody: {
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.muted,
    textAlign: "center",
    maxWidth: 380,
    marginBottom: 6,
  },
});

export { styles as uiStyles };
