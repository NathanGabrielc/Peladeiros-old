import { Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";

type MatchStage = "presenca" | "configuracao" | "times" | "ao-vivo" | "resumo";

const stages: Array<{ key: MatchStage; label: string }> = [
  { key: "presenca", label: "Presenca" },
  { key: "configuracao", label: "Configuracao" },
  { key: "times", label: "Times" },
  { key: "ao-vivo", label: "Ao vivo" },
  { key: "resumo", label: "Resumo" },
];

type MatchStageStepperProps = {
  current: MatchStage;
};

export function MatchStageStepper({ current }: MatchStageStepperProps) {
  const currentIndex = stages.findIndex((stage) => stage.key === current);

  return (
    <View className="gap-3 pb-2">
      <View className="flex-row items-center gap-2">
        {stages.map((stage, index) => {
          const active = index <= currentIndex;
          return (
            <View
              key={stage.key}
              style={{ backgroundColor: active ? colors.primary : colors.surfaceStrong }}
              className="h-1.5 flex-1 rounded-full"
            />
          );
        })}
      </View>
      <View className="flex-row justify-between gap-2">
        {stages.map((stage, index) => {
          const active = index <= currentIndex;
          return (
            <Text
              key={stage.key}
              style={{ color: active ? colors.textPrimary : colors.textMuted }}
              className="flex-1 text-center text-[11px] font-bold"
            >
              {stage.label}
            </Text>
          );
        })}
      </View>
    </View>
  );
}
