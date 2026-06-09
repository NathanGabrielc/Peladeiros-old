import { Pressable, Share, Text, View } from "react-native";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";

import { Card } from "@/components/ui/Card";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";

type InviteLinkCardProps = {
  inviteLink: string;
};

export function InviteLinkCard({ inviteLink }: InviteLinkCardProps) {
  async function handleShare() {
    await Share.share({
      message: inviteLink,
    });
  }

  return (
    <Card>
      <View className="gap-5">
        <View className="gap-2">
          <Text style={{ color: colors.primary }} className="text-[11px] font-bold uppercase tracking-[1px]">
            Convide a galera
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-base leading-7">
            Envie o link para novos jogadores entrarem no grupo agora mesmo.
          </Text>
        </View>

        <View className="flex-row items-stretch gap-3">
          <View
            style={{
              backgroundColor: colors.backgroundMuted,
              borderColor: colors.border,
              borderRadius: radius.md,
            }}
            className="flex-1 flex-row items-center justify-between border px-4 py-4"
          >
            <Text style={{ color: colors.textPrimary }} numberOfLines={1} className="flex-1 pr-3 text-sm font-medium">
              {inviteLink}
            </Text>
          <Feather name="link" size={18} color={colors.primary} />
          </View>

          <Pressable
            onPress={() => void handleShare()}
            style={{
              backgroundColor: colors.surfaceStrong,
              borderColor: colors.borderStrong,
              borderRadius: radius.md,
            }}
            className="w-14 items-center justify-center border"
          >
          <Feather name="share" size={18} color={colors.primary} />
          </Pressable>
        </View>

        <Text style={{ color: colors.textMuted }} className="text-xs leading-5">
          Compartilhe esse convite com quem vai entrar no elenco.
        </Text>
      </View>
    </Card>
  );
}

