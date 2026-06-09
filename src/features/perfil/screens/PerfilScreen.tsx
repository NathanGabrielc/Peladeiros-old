import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Text, View } from "react-native";

import { AppScreen } from "@/components/ui/AppScreen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StatPill } from "@/components/ui/StatPill";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { useAuthStore } from "@/store/useAuthStore";
import { useGroupStore } from "@/store/useGroupStore";

export default function PerfilScreen() {
  const { signOut, user } = useAuthStore();
  const { groups, groupHistory } = useGroupStore();
  const displayName =
    typeof user?.user_metadata?.display_name === "string" && user.user_metadata.display_name.trim().length
      ? user.user_metadata.display_name
      : "Jogador";
  const totalMatches = Object.values(groupHistory).reduce((total, matches) => total + matches.length, 0);

  return (
    <AppScreen>
      <ScreenHeader
        eyebrow="Sua conta"
        title={displayName}
        subtitle="Aqui fica o resumo da sua conta, dos seus grupos e das opcoes principais de sessao."
        compact
      />

      <View className="flex-row gap-3">
        <StatPill label="Grupos" value={String(groups.length)} />
        <StatPill label="Partidas" value={String(totalMatches)} />
      </View>

          <Card>
        <View className="gap-4">
          <View className="gap-1">
            <Text style={{ color: colors.primary }} className="text-[11px] font-bold uppercase tracking-[1px]">
              Conta conectada
            </Text>
            <Text style={{ color: colors.textPrimary }} className="text-2xl font-black">
              {user?.email ?? "Sem e-mail"}
            </Text>
            <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
              Seus grupos, historico e ranking ficam vinculados a essa conta.
            </Text>
          </View>
          <StatusBanner
            tone="success"
            title={hasSupabaseConfig ? "Sincronizacao ativa" : "Conta pronta para usar"}
            message={
              hasSupabaseConfig
                ? "Seus grupos e partidas podem ser restaurados sempre que voce entrar nesta conta."
                : "Voce ja pode organizar grupos e partidas neste aparelho mesmo sem sincronizacao remota."
            }
          />
        </View>
      </Card>

      <Card>
        <View className="gap-4">
          <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
            Acoes da conta
          </Text>
          <Button
            label="Sair da conta"
            variant="danger"
            onPress={() => void signOut()}
          leftIcon={<Feather name="logout" size={18} color={colors.onDanger} />}
          />
        </View>
      </Card>
    </AppScreen>
  );
}

