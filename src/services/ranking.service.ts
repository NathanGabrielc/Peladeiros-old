import { useGroupStore } from "@/store/useGroupStore";

import { RankingService } from "./contracts";

export const rankingService: RankingService = {
  async getByGroup(groupId) {
    return useGroupStore.getState().groupRanking[groupId] ?? [];
  },
};
