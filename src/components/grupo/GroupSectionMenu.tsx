import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";

import { BottomNavBar } from "@/components/navigation/BottomNavBar";
import { useGroupStore } from "@/store/useGroupStore";

type GroupSectionMenuProps = {
  active: "grupo" | "historico" | "ranking";
};

const items: Array<{ key: "inicio" | GroupSectionMenuProps["active"]; label: string; icon: AppIconName }> = [
  { key: "inicio", label: "Inicio", icon: "home" },
  { key: "grupo", label: "Grupo", icon: "shield" },
  { key: "historico", label: "Historico", icon: "history" },
  { key: "ranking", label: "Ranking", icon: "leaderboard" },
];

export function GroupSectionMenu({ active }: GroupSectionMenuProps) {
  const router = useRouter();
  const { currentGroup } = useGroupStore();

  function goTo(target: "inicio" | GroupSectionMenuProps["active"]) {
    if (target === active) {
      return;
    }

    if (target === "inicio") {
      router.replace("/groups");
      return;
    }

    if (target === "grupo") {
      if (!currentGroup.id) {
        return;
      }

      router.replace({
        pathname: "/grupo/[groupId]",
        params: { groupId: currentGroup.id },
      });
      return;
    }

    router.replace(target === "historico" ? "/historico" : "/ranking");
  }

  return (
    <BottomNavBar
      items={items.map((item) => ({
        key: item.key,
        label: item.label,
        icon: item.icon,
        active: item.key === active,
        onPress: () => goTo(item.key),
      }))}
    />
  );
}

