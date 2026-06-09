import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Avatar } from "@/components/ui/Avatar";
import { colors } from "@/design-system/tokens/colors";
import { useAuthStore } from "@/store/useAuthStore";

type MainHeaderProps = {
  title: string;
};

export function MainHeader({ title }: MainHeaderProps) {
  const { user } = useAuthStore();
  const displayName =
    typeof user?.user_metadata?.display_name === "string" &&
    user.user_metadata.display_name.trim().length
      ? user.user_metadata.display_name
      : (user?.email ?? "Peladeiro");

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ backgroundColor: colors.background }}
    >
      <View
        style={{
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        }}
        className="border-b px-5 pb-4 pt-3"
      >
        <View
          style={{ width: "100%", maxWidth: 560, alignSelf: "center" }}
          className="flex-row items-center justify-between gap-4"
        >
          <View className="flex-row items-center gap-3">
            <View
              style={{
                backgroundColor: colors.surfaceStrong,
                borderColor: colors.borderStrong,
              }}
              className="h-11 w-11 items-center justify-center rounded-2xl border"
            >
              <Feather name="shield" size={18} color={colors.primary} />
            </View>
            <View className="gap-0.5">
              <Text
                style={{ color: colors.textMuted }}
                className="text-[11px] font-bold uppercase tracking-[1px]"
              >
                Menu principal
              </Text>
              <Text
                style={{ color: colors.textPrimary }}
                className="text-2xl font-black"
              >
                {title}
              </Text>
            </View>
          </View>

          <Avatar name={displayName} size={42} />
        </View>
      </View>
    </SafeAreaView>
  );
}

