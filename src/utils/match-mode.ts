import { MatchMode } from "@/types/match";

export function matchModeLabel(mode: MatchMode) {
  return mode === "rapido" ? "Modo simples" : "Modo completo";
}
