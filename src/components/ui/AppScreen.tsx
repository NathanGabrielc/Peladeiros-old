import { ReactNode } from "react";
import { ScrollView, ScrollViewProps, View } from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";

import { BottomNavShell } from "@/components/navigation/BottomNavShell";
import { colors } from "@/design-system/tokens/colors";

type AppScreenProps = {
  children: ReactNode;
  scrollProps?: ScrollViewProps;
  safeAreaEdges?: Edge[];
  bottomBar?: ReactNode;
  bottomBarVariant?: "shell" | "plain";
};

export function AppScreen({
  children,
  scrollProps,
  safeAreaEdges,
  bottomBar,
  bottomBarVariant = "shell",
}: AppScreenProps) {
  const { contentContainerStyle, ...restScrollProps } = scrollProps ?? {};
  const basePaddingBottom = bottomBar ? 12 : 28;

  return (
    <SafeAreaView
      edges={safeAreaEdges}
      style={{ backgroundColor: colors.background }}
      className="flex-1"
    >
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            { paddingHorizontal: 20, paddingTop: 20, paddingBottom: basePaddingBottom },
            contentContainerStyle,
          ]}
          {...restScrollProps}
        >
          <View style={{ width: "100%", maxWidth: 560, alignSelf: "center" }} className="gap-5">
            {children}
          </View>
        </ScrollView>

        {bottomBar ? <BottomNavShell variant={bottomBarVariant}>{bottomBar}</BottomNavShell> : null}
      </View>
    </SafeAreaView>
  );
}
