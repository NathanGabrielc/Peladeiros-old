import { teamColors } from "@/design-system/tokens/colors";
import { TeamColorKey } from "@/types/team";

export function getTeamColorTokens(colorKey: TeamColorKey) {
  return teamColors[colorKey];
}

export function getTeamTextColor(colorKey: TeamColorKey) {
  return teamColors[colorKey].onSolid;
}

export function getTeamSurface(colorKey: TeamColorKey) {
  return teamColors[colorKey].surface;
}
