import { Text, TextInput, TextStyle } from "react-native";

import { fontFamilies } from "@/design-system/tokens/typography";

let defaultsApplied = false;

function mergeDefaultStyle(current: unknown, nextStyle: TextStyle) {
  if (Array.isArray(current)) {
    return [nextStyle, ...current];
  }

  if (current) {
    return [nextStyle, current];
  }

  return nextStyle;
}

export function applyGlobalFontDefaults() {
  if (defaultsApplied) {
    return;
  }

  const baseStyle: TextStyle = {
    fontFamily: fontFamilies.regular,
  };

  const TextComponent = Text as typeof Text & {
    defaultProps?: { style?: TextStyle | TextStyle[] };
  };
  const TextInputComponent = TextInput as typeof TextInput & {
    defaultProps?: { style?: TextStyle | TextStyle[] };
  };

  TextComponent.defaultProps = TextComponent.defaultProps ?? {};
  TextComponent.defaultProps.style = mergeDefaultStyle(TextComponent.defaultProps.style, baseStyle);

  TextInputComponent.defaultProps = TextInputComponent.defaultProps ?? {};
  TextInputComponent.defaultProps.style = mergeDefaultStyle(
    TextInputComponent.defaultProps.style,
    baseStyle,
  );

  defaultsApplied = true;
}
