import { TeamColorKey } from "@/types/team";

const palette = {
  pitch: "#0B0D0C",
  surface: "#141714",
  surfaceElevated: "#191D1A",
  surfaceStrong: "#202620",
  border: "rgba(255, 255, 255, 0.08)",
  borderStrong: "rgba(50, 255, 126, 0.24)",
  white: "#FFFFFF",
  black: "#050705",
  textSecondary: "#D5D9D2",
  textMuted: "#858C83",
  primary: "#32FF7E",
  primaryPressed: "#20E96C",
  primarySoft: "rgba(50, 255, 126, 0.12)",
  primaryBorder: "rgba(50, 255, 126, 0.32)",
  success: "#1DB954",
  warning: "#FFCA5C",
  warningSoft: "rgba(255, 202, 92, 0.12)",
  danger: "#FF4D57",
  dangerSoft: "rgba(255, 77, 87, 0.12)",
  info: "#6EC6FF",
  infoSoft: "rgba(110, 198, 255, 0.12)",
  live: "#FF5A66",
  overlay: "rgba(8, 10, 9, 0.86)",
} as const;

export const colors = {
  background: palette.pitch,
  app: palette.pitch,
  backgroundMuted: palette.pitch,

  card: palette.surface,
  cardSurface: palette.surface,
  cardBorder: palette.border,
  surface: palette.surface,
  surfaceElevated: palette.surfaceElevated,
  surfaceStrong: palette.surfaceStrong,
  surfaceInteractive: palette.surfaceElevated,
  surfaceInteractivePressed: palette.surfaceStrong,

  button: palette.surfaceElevated,
  buttonPressed: palette.surfaceStrong,
  border: palette.border,
  borderStrong: palette.borderStrong,

  white: palette.white,
  black: palette.black,
  text: palette.white,
  textPrimary: palette.white,
  textSecondary: palette.textSecondary,
  textMuted: palette.textMuted,

  primary: palette.primary,
  primaryPressed: palette.primaryPressed,
  primarySurface: palette.primary,
  primarySurfacePressed: palette.primaryPressed,
  primarySoft: palette.primarySoft,
  primaryBorder: palette.primaryBorder,
  accent: palette.primary,
  accentPressed: palette.primaryPressed,

  green: palette.success,
  success: palette.success,
  warning: palette.warning,
  warningSoft: palette.warningSoft,
  danger: palette.danger,
  dangerBorder: "rgba(255, 77, 87, 0.42)",
  dangerSoft: palette.dangerSoft,
  info: palette.info,
  infoSoft: palette.infoSoft,
  live: palette.live,
  overlay: palette.overlay,
  onPrimary: palette.black,
  onDanger: palette.white,

  secondary: palette.surfaceElevated,
  secondaryPressed: palette.surfaceStrong,
} as const;

export type TeamColorTokens = {
  key: TeamColorKey;
  label: string;
  solid: string;
  surface: string;
  surfaceStrong: string;
  border: string;
  accent: string;
  onSolid: string;
  onSurface: string;
  scoreTint: string;
};

export const teamColors: Record<TeamColorKey, TeamColorTokens> = {
  amarelo: {
    key: "amarelo",
    label: "Amarelo",
    solid: "#FFD84A",
    surface: "rgba(255, 216, 74, 0.12)",
    surfaceStrong: "rgba(255, 216, 74, 0.18)",
    border: "rgba(255, 216, 74, 0.42)",
    accent: "#FFE987",
    onSolid: "#111315",
    onSurface: "#FFE987",
    scoreTint: "rgba(255, 216, 74, 0.16)",
  },
  azul: {
    key: "azul",
    label: "Azul",
    solid: "#55C7FF",
    surface: "rgba(85, 199, 255, 0.12)",
    surfaceStrong: "rgba(85, 199, 255, 0.18)",
    border: "rgba(85, 199, 255, 0.42)",
    accent: "#9DDEFF",
    onSolid: "#061018",
    onSurface: "#9DDEFF",
    scoreTint: "rgba(85, 199, 255, 0.16)",
  },
  vermelho: {
    key: "vermelho",
    label: "Vermelho",
    solid: "#FF6470",
    surface: "rgba(255, 100, 112, 0.12)",
    surfaceStrong: "rgba(255, 100, 112, 0.18)",
    border: "rgba(255, 100, 112, 0.42)",
    accent: "#FFA1A8",
    onSolid: "#190607",
    onSurface: "#FFA1A8",
    scoreTint: "rgba(255, 100, 112, 0.16)",
  },
  verde: {
    key: "verde",
    label: "Verde",
    solid: palette.primary,
    surface: palette.primarySoft,
    surfaceStrong: "rgba(50, 255, 126, 0.18)",
    border: palette.primaryBorder,
    accent: "#B8FFCC",
    onSolid: palette.black,
    onSurface: palette.white,
    scoreTint: "rgba(50, 255, 126, 0.16)",
  },
  laranja: {
    key: "laranja",
    label: "Laranja",
    solid: "#FF9A54",
    surface: "rgba(255, 154, 84, 0.12)",
    surfaceStrong: "rgba(255, 154, 84, 0.18)",
    border: "rgba(255, 154, 84, 0.42)",
    accent: "#FFC49B",
    onSolid: "#1A0B03",
    onSurface: "#FFC49B",
    scoreTint: "rgba(255, 154, 84, 0.16)",
  },
  branco: {
    key: "branco",
    label: "Branco",
    solid: "#F4F7F2",
    surface: "rgba(244, 247, 242, 0.10)",
    surfaceStrong: "rgba(244, 247, 242, 0.15)",
    border: "rgba(244, 247, 242, 0.34)",
    accent: "#FFFFFF",
    onSolid: "#0C0F12",
    onSurface: "#FFFFFF",
    scoreTint: "rgba(244, 247, 242, 0.12)",
  },
  preto: {
    key: "preto",
    label: "Preto",
    solid: "#2A302D",
    surface: "rgba(170, 184, 174, 0.10)",
    surfaceStrong: "rgba(170, 184, 174, 0.15)",
    border: "rgba(170, 184, 174, 0.30)",
    accent: "#DDE7DF",
    onSolid: "#F4F7FA",
    onSurface: "#DDE7DF",
    scoreTint: "rgba(170, 184, 174, 0.12)",
  },
};
