import { useMatchStore } from "@/store/useMatchStore";

import { MatchesService } from "./contracts";

export const matchesService: MatchesService = {
  async getCurrent() {
    return useMatchStore.getState().match;
  },
};
