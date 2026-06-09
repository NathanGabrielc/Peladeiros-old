import { ReactNode } from "react";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { colors } from "@/design-system/tokens/colors";

type EventoCardProps = {
  title: string;
  description: string;
  icon: ReactNode;
};

export function EventoCard({ title, description, icon }: EventoCardProps) {
  return (
    <Card>
      <View className="flex-row items-center gap-4">
        <View style={{ backgroundColor: colors.surfaceElevated }} className="h-12 w-12 items-center justify-center rounded-2xl">
          {icon}
        </View>
        <View className="flex-1 gap-1">
          <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
            {title}
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
            {description}
          </Text>
        </View>
      </View>
    </Card>
  );
}
