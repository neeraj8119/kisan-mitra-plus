import { Platform, type TextStyle, type ViewStyle } from "react-native";

export const colors = {
  bg: "#f6f4ec",
  bgAlt: "#eeeee2",
  surface: "#ffffff",
  surfaceAlt: "#fbfaf5",
  ink: "#10261a",
  inkSoft: "#3d5145",
  muted: "#6f7f73",
  line: "#e3e4d8",
  lineStrong: "#cfd2c2",
  green: "#166534",
  greenDark: "#0a3a1e",
  greenDeep: "#062813",
  greenLight: "#dcfce7",
  greenSoft: "#effaf2",
  lime: "#bef264",
  limeSoft: "#f1fadf",
  amber: "#b45309",
  amberLight: "#fef3c7",
  sky: "#0369a1",
  skyLight: "#e0f2fe",
  red: "#b91c1c",
  redLight: "#fee2e2",
  purple: "#6d28d9",
  purpleLight: "#f3e8ff",
  white: "#ffffff",
  overlay: "rgba(7, 26, 15, 0.52)",
  shadow: "#0a3a1e",
  whatsapp: "#1faa59",
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 30,
  pill: 999,
} as const;

export const layout = {
  maxWidth: 1160,
  pad: 20,
  padWide: 28,
};

export const cardShadow: ViewStyle =
  Platform.OS === "web"
    ? ({
        boxShadow: "0 14px 40px rgba(10, 58, 30, 0.08)",
      } as unknown as ViewStyle)
    : {
        shadowColor: colors.shadow,
        shadowOpacity: 0.08,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
        elevation: 3,
      };

export const smallShadow: ViewStyle =
  Platform.OS === "web"
    ? ({
        boxShadow: "0 6px 18px rgba(10, 58, 30, 0.06)",
      } as unknown as ViewStyle)
    : {
        shadowColor: colors.shadow,
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
      };

export const type = {
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.9,
    textTransform: "uppercase",
  } as TextStyle,
  h1: {
    fontSize: 42,
    lineHeight: 50,
    fontWeight: "800",
    letterSpacing: -1.1,
    color: colors.ink,
  } as TextStyle,
  h2: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: colors.ink,
  } as TextStyle,
  h3: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    color: colors.ink,
  } as TextStyle,
  body: {
    fontSize: 15,
    lineHeight: 24,
    color: colors.inkSoft,
  } as TextStyle,
  small: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  } as TextStyle,
  tiny: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  } as TextStyle,
};

export function webCursor(): ViewStyle {
  return Platform.OS === "web"
    ? ({ cursor: "pointer" } as unknown as ViewStyle)
    : {};
}

export const fontFallback =
  Platform.OS === "web"
    ? 'system-ui, -apple-system, "Segoe UI", "Noto Sans Devanagari", "Nirmala UI", sans-serif'
    : undefined;
