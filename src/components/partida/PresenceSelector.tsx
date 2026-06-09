import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { MembroCard } from "@/components/grupo/MembroCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { colors } from "@/design-system/tokens/colors";
import { Player } from "@/types/player";

type PresenceSelectorProps = {
  players: Player[];
  selectedIds: string[];
  onToggle: (playerId: string) => void;
  onMarkAll?: () => void;
  onClear?: () => void;
};

export function PresenceSelector({
  players,
  selectedIds,
  onToggle,
  onMarkAll,
  onClear,
}: PresenceSelectorProps) {
  const [query, setQuery] = useState("");

  const filteredPlayers = useMemo(() => {
    if (!query.trim()) return players;
    return players.filter((player) => player.name.toLowerCase().includes(query.toLowerCase()));
  }, [players, query]);

  return (
    <View className="gap-4">
      <View className="gap-3">
        <Input
          icon="search"
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar atleta pelo nome"
        />
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Button
              label="Marcar todos"
              variant="secondary"
              size="sm"
              onPress={onMarkAll}
              disabled={!players.length}
            />
          </View>
          <View className="flex-1">
            <Button
              label="Limpar lista"
              variant="ghost"
              size="sm"
              onPress={onClear}
              disabled={!selectedIds.length}
            />
          </View>
        </View>
      </View>
      <View className="gap-3">
        {filteredPlayers.map((player) => (
          <MembroCard
            key={player.id}
            player={player}
            selected={selectedIds.includes(player.id)}
            onPress={() => onToggle(player.id)}
          />
        ))}
      </View>
    </View>
  );
}
