import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { fontFamilies } from "@/design-system/tokens/typography";
import { TeamColorKey } from "@/types/team";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "team";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  teamColorKey?: TeamColorKey;
  fullWidth?: boolean;
  disabled?: boolean;
};

const sizeMap: Record<ButtonSize, { minHeight: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { minHeight: 44, paddingHorizontal: 14, fontSize: 14 },
  md: { minHeight: 52, paddingHorizontal: 18, fontSize: 15 },
  lg: { minHeight: 62, paddingHorizontal: 22, fontSize: 17 },
};

type ButtonPalette = {
  backgroundColor: string;
  borderColor: string;
  textColor: string;
};

const buttonPalettes: Record<Exclude<ButtonVariant, "team">, Omit<ButtonPalette, "backgroundColor"> & { backgroundColor: string; pressedBackgroundColor?: string }> = {
  primary: {
    backgroundColor: colors.primary,
    pressedBackgroundColor: colors.primaryPressed,
    borderColor: colors.primaryBorder,
    textColor: colors.black,
  },
  secondary: {
    backgroundColor: colors.button,
    pressedBackgroundColor: colors.buttonPressed,
    borderColor: colors.borderStrong,
    textColor: colors.white,
  },
  ghost: {
    backgroundColor: colors.button,
    pressedBackgroundColor: colors.buttonPressed,
    borderColor: colors.border,
    textColor: colors.white,
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: colors.dangerBorder,
    textColor: colors.white,
  },
};

function getButtonPalette({
  variant,
  pressed,
  disabled,
  teamTokens,
}: {
  variant: ButtonVariant;
  pressed: boolean;
  disabled: boolean;
  teamTokens: ReturnType<typeof getTeamColorTokens> | null;
}): ButtonPalette {
  if (disabled) {
    return {
      backgroundColor: colors.button,
      borderColor: colors.border,
      textColor: colors.textMuted,
    };
  }

  if (variant === "team" && teamTokens) {
    return {
      backgroundColor: teamTokens.solid,
      borderColor: teamTokens.border,
      textColor: teamTokens.onSolid,
    };
  }

  const palette = buttonPalettes[variant === "team" ? "secondary" : variant];

  return {
    backgroundColor: pressed ? palette.pressedBackgroundColor ?? palette.backgroundColor : palette.backgroundColor,
    borderColor: palette.borderColor,
    textColor: palette.textColor,
  };
}

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  teamColorKey,
  fullWidth = true,
  disabled = false,
}: ButtonProps) {
  const sizing = sizeMap[size];
  const teamTokens = teamColorKey ? getTeamColorTokens(teamColorKey) : null;

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={{ width: fullWidth ? "100%" : undefined, alignSelf: fullWidth ? "stretch" : "flex-start" }}
    >
      {({ pressed }) => {
        const palette = getButtonPalette({
          variant,
          pressed,
          disabled,
          teamTokens,
        });

        return (
          <View
            style={{
              minHeight: sizing.minHeight,
              paddingHorizontal: sizing.paddingHorizontal,
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: palette.borderColor,
              backgroundColor: palette.backgroundColor,
              opacity: disabled ? 0.62 : pressed ? 0.97 : 1,
              width: fullWidth ? "100%" : undefined,
              alignSelf: fullWidth ? "stretch" : "flex-start",
            }}
            className="items-center justify-center"
          >
            <View className="flex-row items-center justify-center gap-2">
              {leftIcon}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.82}
                style={{
                  color: palette.textColor,
                  fontSize: sizing.fontSize,
                  fontFamily: fontFamilies.extrabold,
                }}
                className="tracking-wide"
              >
                {label}
              </Text>
              {rightIcon}
            </View>
          </View>
        );
      }}
    </Pressable>
  );
}
