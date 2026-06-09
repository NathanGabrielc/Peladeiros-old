import { View } from "react-native";

import { colors } from "@/design-system/tokens/colors";

export function Divider() {
  return <View style={{ backgroundColor: colors.border }} className="h-px w-full" />;
}
