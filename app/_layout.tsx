import "../global.css";

import {
  Epilogue_400Regular,
  Epilogue_400Regular_Italic,
  Epilogue_500Medium,
  Epilogue_500Medium_Italic,
  Epilogue_600SemiBold,
  Epilogue_600SemiBold_Italic,
  Epilogue_700Bold,
  Epilogue_700Bold_Italic,
  Epilogue_800ExtraBold,
  Epilogue_800ExtraBold_Italic,
  Epilogue_900Black,
  Epilogue_900Black_Italic,
  useFonts,
} from "@expo-google-fonts/epilogue";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppBootstrap } from "@/components/app/AppBootstrap";
import { applyGlobalFontDefaults } from "@/design-system/helpers/fonts";
import { colors } from "@/design-system/tokens/colors";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Epilogue_400Regular,
    Epilogue_400Regular_Italic,
    Epilogue_500Medium,
    Epilogue_500Medium_Italic,
    Epilogue_600SemiBold,
    Epilogue_600SemiBold_Italic,
    Epilogue_700Bold,
    Epilogue_700Bold_Italic,
    Epilogue_800ExtraBold,
    Epilogue_800ExtraBold_Italic,
    Epilogue_900Black,
    Epilogue_900Black_Italic,
  });

  useEffect(() => {
    if (fontsLoaded) {
      applyGlobalFontDefaults();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return (
      <SafeAreaProvider>
        <View style={{ backgroundColor: colors.background }} className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} size="small" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <AppBootstrap>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: "slide_from_right",
          }}
        />
      </AppBootstrap>
    </SafeAreaProvider>
  );
}
