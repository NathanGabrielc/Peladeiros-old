import { useMemo, useState } from "react";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Text, View } from "react-native";

import { AppScreen } from "@/components/ui/AppScreen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { useAuthStore } from "@/store/useAuthStore";

const authOptions = [
  { label: "Entrar", value: "entrar" as const },
  { label: "Criar conta", value: "criar-conta" as const },
];

const authBenefits = [
  {
    icon: "sync" as const,
    title: "Continue de qualquer aparelho",
    description: "Seus grupos, membros e partidas ficam sincronizados na conta.",
  },
  {
    icon: "shield" as const,
    title: "Nao perca historico nem ranking",
    description: "O que acontece na pelada continua salvo mesmo se o app fechar.",
  },
  {
    icon: "groups" as const,
    title: "Compartilhe grupos reais",
    description: "Convites, presencas e rodadas passam a existir para todo o grupo.",
  },
];

export function AuthScreen() {
  const { mode, requestPasswordReset, setMode, signIn, signUp } = useAuthStore();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string>();
  const [messageTone, setMessageTone] = useState<"info" | "success" | "warning" | "error">("info");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const isSignUp = mode === "criar-conta";
  const canSubmit = useMemo(() => {
    const hasBaseFields = email.trim().length > 4 && password.trim().length >= 6;

    if (!isSignUp) {
      return hasBaseFields;
    }

    return hasBaseFields && displayName.trim().length >= 2;
  }, [displayName, email, isSignUp, password]);

  async function handleSubmit() {
    if (!canSubmit || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setMessage(undefined);

    const result = isSignUp
      ? await signUp({ email, password, displayName })
      : await signIn({ email, password });

    if (result.error) {
      setMessageTone("error");
      setMessage(result.error);
      setIsSubmitting(false);
      return;
    }

    if (result.requiresEmailConfirmation) {
      setMessageTone("success");
      setMessage("Conta criada. Confira seu e-mail para confirmar o acesso antes de entrar.");
      setIsSubmitting(false);
      return;
    }

    setMessage(undefined);
    setIsSubmitting(false);
  }

  async function handlePasswordReset() {
    if (!email.trim() || isResettingPassword) {
      setMessageTone("warning");
      setMessage("Digite seu e-mail antes de pedir a redefinicao da senha.");
      return;
    }

    setIsResettingPassword(true);

    try {
      const result = await requestPasswordReset(email);

      if (result.error) {
        setMessageTone("error");
        setMessage(result.error);
        return;
      }

      setMessageTone("success");
      setMessage("Enviamos um link para redefinir sua senha. Confira seu e-mail.");
    } finally {
      setIsResettingPassword(false);
    }
  }

  return (
    <AppScreen scrollProps={{ contentContainerStyle: { justifyContent: "center", flexGrow: 1 } }}>
      <ScreenHeader
        eyebrow="Conta real"
        title="Entre para salvar"
        highlight="sua pelada"
        subtitle="Com conta ativa, seus grupos, historico, ranking e partidas ao vivo deixam de depender so do aparelho."
        compact
      />

      <Card>
        <View className="gap-3">
          {authBenefits.map((benefit) => (
            <View key={benefit.title} className="flex-row items-start gap-3">
              <View
                style={{ backgroundColor: colors.surfaceStrong, borderColor: colors.borderStrong }}
                className="mt-0.5 h-11 w-11 items-center justify-center rounded-2xl border"
              >
                <Feather name={benefit.icon} size={18} color={colors.primary} />
              </View>
              <View className="flex-1 gap-1">
                <Text style={{ color: colors.textPrimary }} className="text-sm font-bold">
                  {benefit.title}
                </Text>
                <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
                  {benefit.description}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Card>

          <Card>
        <View className="gap-3">
          <SegmentedControl options={authOptions} value={mode} onChange={setMode} />

          {isSignUp ? (
            <View className="gap-2">
              <Text style={{ color: colors.textSecondary }} className="text-sm font-semibold">
                Nome para aparecer no grupo
              </Text>
              <Input
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Ex.: Nathan"
                autoCapitalize="words"
                icon="person"
              />
            </View>
          ) : null}

          <View className="gap-2">
            <Text style={{ color: colors.textSecondary }} className="text-sm font-semibold">
              E-mail
            </Text>
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="voce@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              icon="mail"
            />
          </View>

          <View className="gap-2">
            <Text style={{ color: colors.textSecondary }} className="text-sm font-semibold">
              Senha
            </Text>
            <Input
              value={password}
              onChangeText={setPassword}
              placeholder="No minimo 6 caracteres"
              secureTextEntry
              autoCapitalize="none"
              autoComplete={isSignUp ? "new-password" : "password"}
              icon="lock"
            />
          </View>

          {message ? <StatusBanner tone={messageTone} message={message} /> : null}

          <View className="gap-3">
            <Button
              label={isSubmitting ? "Enviando..." : isSignUp ? "Criar conta" : "Entrar na pelada"}
              onPress={() => void handleSubmit()}
              disabled={!canSubmit || isSubmitting}
              leftIcon={
                <Feather
                  name={isSignUp ? "person-add" : "login"}
                  size={18}
                  color={colors.onPrimary}
                />
              }
            />
            {!isSignUp ? (
              <Button
                label={isResettingPassword ? "Enviando link..." : "Esqueci minha senha"}
                variant="ghost"
                disabled={isResettingPassword}
                onPress={() => void handlePasswordReset()}
              />
            ) : null}
          </View>
        </View>
      </Card>
    </AppScreen>
  );
}

