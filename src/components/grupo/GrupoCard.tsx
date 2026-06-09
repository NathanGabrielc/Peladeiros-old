import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Pressable, Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { fontFamilies } from "@/design-system/tokens/typography";
import { Group } from "@/types/group";

type GrupoCardProps = {
  group: Group;
  onPress?: () => void;
};

function ModeTag({ mode }: { mode: Group["managementMode"] }) {
  const isSimple = mode === "rapido";

  return (
    <View
      style={{
        backgroundColor: isSimple ? colors.surfaceElevated : colors.primarySoft,
        borderColor: isSimple ? colors.border : colors.primaryBorder,
        borderRadius: radius.pill,
      }}
      className="border px-2.5 py-1"
    >
      <Text
        style={{ color: isSimple ? colors.textMuted : colors.primary, fontFamily: fontFamilies.bold }}
        className="text-[10px] uppercase tracking-[0.8px]"
      >
        {isSimple ? "Simples" : "Pro"}
      </Text>
    </View>
  );
}

export function GrupoCard({ group, onPress }: GrupoCardProps) {
  const iconTokens = getTeamColorTokens(group.iconColorKey ?? "verde");

  return (
    <Pressable onPress={onPress}>
      <Card>
        <View className="flex-row items-center gap-4">
          <View
            style={{ backgroundColor: iconTokens.surfaceStrong, borderColor: iconTokens.border }}
            className="h-14 w-14 items-center justify-center rounded-2xl border"
          >
            <Feather name={group.iconKey} size={22} color={iconTokens.solid} />
          </View>

          <View className="flex-1 gap-2">
            <View className="flex-row items-center gap-3">
              <Text
                style={{ color: colors.textPrimary, fontFamily: fontFamilies.black }}
                numberOfLines={1}
                className="flex-1 text-[21px]"
              >
                {group.name}
              </Text>
              <ModeTag mode={group.managementMode} />
            </View>

            <View className="flex-row flex-wrap items-center gap-x-4 gap-y-2">
              <View className="flex-row items-center gap-2">
                <Feather name="groups" size={14} color={colors.textMuted} />
                <Text style={{ color: colors.textMuted, fontFamily: fontFamilies.semibold }} className="text-sm">
                  {group.membersCount} membros
                </Text>
              </View>
              <View className="flex-row items-center gap-2">
                <Feather name="calendar-month" size={14} color={colors.textMuted} />
                <Text style={{ color: colors.textMuted, fontFamily: fontFamilies.semibold }} className="text-sm">
                  {group.lastActivityLabel}
                </Text>
              </View>
            </View>
          </View>

          <Feather name="chevron-right" size={18} color={colors.textMuted} />
        </View>
      </Card>
    </Pressable>
  );
}

