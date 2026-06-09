import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { colors } from "@/design-system/tokens/colors";
import { MatchSetup } from "@/types/match";

type MatchSetupCardProps = {
  setup: MatchSetup;
  onModeChange: (value: MatchSetup["mode"]) => void;
  onPlayersPerTeamChange: (value: MatchSetup["playersPerTeam"]) => void;
  onFinishByChange: (value: MatchSetup["finishBy"]) => void;
  onRotationTypeChange: (value: MatchSetup["rotationType"]) => void;
  onDurationChange: (value: number) => void;
  onGoalsToWinChange: (value: number) => void;
  hideModeSection?: boolean;
  title?: string;
  description?: string;
};

const sizeOptions = [5, 7, 11];
const durationOptions = [5, 10, 15, 20, 25, 30];

type StepperProps = {
  label: string;
  value: number;
  suffix?: string;
  onDecrease: () => void;
  onIncrease: () => void;
};

function SectionLabel({ label }: { label: string }) {
  return (
    <Text style={{ color: colors.textSecondary }} className="text-[11px] font-bold uppercase tracking-[1px]">
      {label}
    </Text>
  );
}

function NumericStepper({ label, value, suffix, onDecrease, onIncrease }: StepperProps) {
  return (
    <View className="gap-3">
      <Text style={{ color: colors.textSecondary }} className="text-base font-medium">
        {label}
      </Text>
      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={onDecrease}
          style={{ backgroundColor: colors.surfaceStrong, borderColor: colors.borderStrong }}
          className="h-14 w-14 items-center justify-center rounded-2xl border"
        >
              <Feather name="remove" size={18} color={colors.textPrimary} />
        </Pressable>
        <View
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}
          className="min-h-14 flex-1 items-center justify-center rounded-2xl border"
        >
          <Text style={{ color: colors.textPrimary }} className="text-2xl font-black">
            {value}
            {suffix ? (
              <Text style={{ color: colors.textMuted }} className="text-base font-bold">
                {suffix}
              </Text>
            ) : null}
          </Text>
        </View>
        <Pressable
          onPress={onIncrease}
          style={{ backgroundColor: colors.surfaceStrong, borderColor: colors.borderStrong }}
          className="h-14 w-14 items-center justify-center rounded-2xl border"
        >
              <Feather name="add" size={18} color={colors.textPrimary} />
        </Pressable>
      </View>
    </View>
  );
}

function DurationSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (nextValue: number) => void;
}) {
  const [isCustomOpen, setIsCustomOpen] = useState(!durationOptions.includes(value));
  const [customValue, setCustomValue] = useState(String(value));

  useEffect(() => {
    setCustomValue(String(value));

    if (durationOptions.includes(value)) {
      setIsCustomOpen(false);
    }
  }, [value]);

  function applyCustomValue() {
    const parsedValue = Number(customValue.replace(/\D/g, ""));

    if (!Number.isFinite(parsedValue)) {
      return;
    }

    onChange(Math.min(90, Math.max(5, parsedValue)));
    setIsCustomOpen(false);
  }

  return (
    <View className="gap-3">
      <View className="flex-row items-end justify-between gap-4">
        <Text style={{ color: colors.textSecondary }} className="text-base font-medium">
          Duracao da Partida
        </Text>
        <Text style={{ color: colors.primary }} className="text-3xl font-black">
          {value} min
        </Text>
      </View>

      <View className="gap-3">
        <View className="flex-row flex-wrap gap-2">
          {durationOptions.map((option) => {
            const selected = option === value;

            return (
              <Pressable
                key={option}
                onPress={() => onChange(option)}
                style={{
                  width: "31%",
                  backgroundColor: selected ? colors.primary : colors.surfaceStrong,
                  borderColor: selected ? colors.primary : colors.borderStrong,
                }}
                className="items-center rounded-2xl border py-3"
              >
                <Text style={{ color: selected ? colors.background : colors.textPrimary }} className="text-sm font-black">
                  {option} min
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => setIsCustomOpen((current) => !current)}
            style={{
              width: "31%",
              backgroundColor: isCustomOpen ? colors.primarySoft : colors.surfaceStrong,
              borderColor: isCustomOpen ? colors.primary : colors.borderStrong,
            }}
            className="items-center justify-center rounded-2xl border py-3"
          >
              <Feather name="edit" size={14} color={isCustomOpen ? colors.primary : colors.textSecondary} />
          </Pressable>
        </View>

        {isCustomOpen ? (
          <View className="gap-3">
            <Input
              value={customValue}
              onChangeText={setCustomValue}
              keyboardType="number-pad"
              placeholder="Ex: 12"
              icon="edit"
            />
            <View className="flex-row items-center justify-between gap-4">
              <Text style={{ color: colors.textMuted }} className="flex-1 text-xs leading-5">
                Digite qualquer duracao entre 5 e 90 minutos se o grupo usar um tempo diferente do padrao.
              </Text>
              <Button
                label="Aplicar"
                size="sm"
                fullWidth={false}
                onPress={applyCustomValue}
              />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function TeamSizeSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (nextValue: number) => void;
}) {
  const [isCustomOpen, setIsCustomOpen] = useState(!sizeOptions.includes(value));
  const [customValue, setCustomValue] = useState(String(value));

  useEffect(() => {
    setCustomValue(String(value));

    if (sizeOptions.includes(value)) {
      setIsCustomOpen(false);
    }
  }, [value]);

  function applyCustomValue() {
    const parsedValue = Number(customValue.replace(/\D/g, ""));

    if (!Number.isFinite(parsedValue)) {
      return;
    }

    onChange(Math.min(22, Math.max(2, parsedValue)));
    setIsCustomOpen(false);
  }

  return (
    <View className="gap-3">
      <Text style={{ color: colors.textSecondary }} className="text-base font-medium">
        Jogadores por Time
      </Text>

      <View className="flex-row flex-wrap gap-2">
        {sizeOptions.map((size) => {
          const selected = size === value;

          return (
            <Pressable
              key={size}
              onPress={() => onChange(size)}
              style={{
                width: "23%",
                backgroundColor: selected ? colors.primary : colors.surfaceStrong,
                borderColor: selected ? colors.primary : colors.borderStrong,
              }}
              className="items-center rounded-2xl border py-4"
            >
              <Text style={{ color: selected ? colors.background : colors.textPrimary }} className="text-base font-black">
                {size}x{size}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => setIsCustomOpen((current) => !current)}
          style={{
            width: "23%",
            backgroundColor: isCustomOpen ? colors.primarySoft : colors.surfaceStrong,
            borderColor: isCustomOpen ? colors.primary : colors.borderStrong,
          }}
          className="items-center justify-center rounded-2xl border py-4"
        >
              <Feather name="edit" size={14} color={isCustomOpen ? colors.primary : colors.textSecondary} />
        </Pressable>
      </View>

      {isCustomOpen ? (
        <View className="gap-3">
          <Input
            value={customValue}
            onChangeText={setCustomValue}
            keyboardType="number-pad"
            placeholder="Ex: 8"
            icon="edit"
          />
          <View className="flex-row items-center justify-between gap-4">
            <Text style={{ color: colors.textMuted }} className="flex-1 text-xs leading-5">
              Digite um formato personalizado quando o grupo nao jogar 5x5, 7x7 ou 11x11.
            </Text>
            <Button label="Aplicar" size="sm" fullWidth={false} onPress={applyCustomValue} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

export function MatchSetupCard({
  setup,
  onModeChange,
  onPlayersPerTeamChange,
  onFinishByChange,
  onRotationTypeChange,
  onDurationChange,
  onGoalsToWinChange,
  hideModeSection = false,
  title = "Configuracoes da partida",
  description,
}: MatchSetupCardProps) {
  return (
    <Card>
      <View className="gap-6">
        <View className="gap-3">
          <View className="flex-row items-center gap-3">
            <Feather name="settings" size={16} color={colors.primary} />
            <Text style={{ color: colors.textPrimary }} className="text-sm font-black uppercase tracking-[1px]">
              {title}
            </Text>
          </View>
          {description ? (
            <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
              {description}
            </Text>
          ) : null}
        </View>

        {!hideModeSection ? (
          <View className="gap-3">
            <SectionLabel label="Modo do jogo" />
            <SegmentedControl
              options={[
                { label: "Simples", value: "rapido" },
                { label: "Completo", value: "completo" },
              ]}
              value={setup.mode}
              onChange={onModeChange}
            />
          </View>
        ) : null}

        <DurationSelector value={setup.durationMinutes} onChange={onDurationChange} />

        <TeamSizeSelector value={setup.playersPerTeam} onChange={onPlayersPerTeamChange} />

        <View className="gap-3">
          <Text style={{ color: colors.textSecondary }} className="text-base font-medium">
            Encerrar partida por:
          </Text>
          <SegmentedControl
            options={[
              { label: "Tempo", value: "tempo" },
              { label: "Gols", value: "gols" },
              { label: "Ambos", value: "ambos" },
            ]}
            value={setup.finishBy}
            onChange={onFinishByChange}
          />
        </View>

        <View className="gap-3">
          <Text style={{ color: colors.textSecondary }} className="text-base font-medium">
            Tipo de Rodizio
          </Text>
          <SegmentedControl
            options={[
              { label: "Vencedor fica", value: "vencedor-fica" },
              { label: "Fixo", value: "fixo" },
            ]}
            value={setup.rotationType}
            onChange={onRotationTypeChange}
          />
        </View>

        {setup.finishBy !== "tempo" ? (
          <NumericStepper
            label="Gols para Vitoria"
            value={setup.goalsToWin}
            onDecrease={() => onGoalsToWinChange(Math.max(1, setup.goalsToWin - 1))}
            onIncrease={() => onGoalsToWinChange(Math.min(10, setup.goalsToWin + 1))}
          />
        ) : null}
      </View>
    </Card>
  );
}

