import { Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { initials } from "@/utils/initials";

type AvatarProps = {
  name: string;
  size?: number;
  accentColor?: string;
};

const accentPalette = ["#32FF7E", "#55C7FF", "#FF9A54", "#FF6470", "#FFD84A"];

function pickAccent(name: string) {
  const sum = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return accentPalette[sum % accentPalette.length];
}

export function Avatar({ name, size = 48, accentColor }: AvatarProps) {
  const bg = accentColor ?? pickAccent(name);

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.surfaceStrong,
        borderWidth: 1,
        borderColor: colors.borderStrong,
      }}
      className="items-center justify-center overflow-hidden"
    >
      <View
        style={{
          width: size - 8,
          height: size - 8,
          borderRadius: (size - 8) / 2,
          backgroundColor: bg,
        }}
        className="items-center justify-center"
      >
        <Text style={{ color: colors.background, fontSize: size * 0.28 }} className="font-black">
          {initials(name)}
        </Text>
      </View>
    </View>
  );
}
