import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomNavBar } from "@/components/navigation/BottomNavBar";
import { BottomNavShell } from "@/components/navigation/BottomNavShell";
import { colors } from "@/design-system/tokens/colors";

export default function MainLayout() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 6);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: colors.background,
        },
      }}
      tabBar={({ state, navigation }) => (
        <BottomNavShell bottomInset={bottomInset}>
            <BottomNavBar
              items={[
                {
                  key: "inicio",
                  label: "Inicio",
                  icon: "home",
                  active: state.index === 0,
                  onPress: () => navigation.navigate("groups"),
                },
                {
                  key: "perfil",
                  label: "Perfil",
                  icon: "person",
                  active: state.index === 1,
                  onPress: () => navigation.navigate("perfil"),
                },
              ]}
            />
        </BottomNavShell>
      )}
    >
      <Tabs.Screen
        name="groups"
        options={{
          title: "Inicio",
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
        }}
      />
    </Tabs>
  );
}
