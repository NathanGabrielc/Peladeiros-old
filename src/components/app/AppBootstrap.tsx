import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { AuthScreen } from "@/features/auth/screens/AuthScreen";
import { colors } from "@/design-system/tokens/colors";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { useAuthStore } from "@/store/useAuthStore";
import { useGroupStore } from "@/store/useGroupStore";
import { useMatchStore } from "@/store/useMatchStore";

type AppBootstrapProps = {
  children: React.ReactNode;
};

export function AppBootstrap({ children }: AppBootstrapProps) {
  const [isReady, setIsReady] = useState(
    useGroupStore.persist.hasHydrated() && useMatchStore.persist.hasHydrated(),
  );
  const { initialize, isReady: isAuthReady, session } = useAuthStore();

  useEffect(() => {
    let active = true;

    async function hydrateStores() {
      const timeout = new Promise<"timeout">((resolve) => {
        setTimeout(() => resolve("timeout"), 4000);
      });

      const hydrate = Promise.allSettled([
        useGroupStore.persist.rehydrate(),
        useMatchStore.persist.rehydrate(),
      ]);

      const result = await Promise.race([hydrate, timeout]);

      if (result === "timeout") {
        if (active) {
          setIsReady(true);
        }
        return;
      }

      if (result[0].status === "rejected") {
        try {
          await useGroupStore.persist.clearStorage();
        } catch {
          // Se o storage nativo falhar, seguimos com o fallback em memória.
        }
      }

      if (result[1].status === "rejected") {
        try {
          await useMatchStore.persist.clearStorage();
        } catch {
          // Se o storage nativo falhar, seguimos com o fallback em memória.
        }
      }

      try {
        await initialize();
      } catch {
        // Se a auth falhar na subida, o app ainda precisa liberar a interface
        // para o usuário corrigir credenciais ou continuar no fallback local.
      }

      if (active) {
        setIsReady(true);
      }
    }

    hydrateStores();

    return () => {
      active = false;
    };
  }, [initialize]);

  if (!isReady || (hasSupabaseConfig && !isAuthReady)) {
    return (
      <View style={{ backgroundColor: colors.background }} className="flex-1 items-center justify-center px-8">
        <View className="items-center gap-4">
          <ActivityIndicator color={colors.primary} size="small" />
          <Text style={{ color: colors.textSecondary }} className="text-center text-sm">
            Carregando sua pelada e restaurando o estado local...
          </Text>
        </View>
      </View>
    );
  }

  if (hasSupabaseConfig && !session) {
    return <AuthScreen />;
  }

  return <>{children}</>;
}
