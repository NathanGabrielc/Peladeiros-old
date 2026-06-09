import { useGroupStore } from "@/store/useGroupStore";

import { GroupsService } from "./contracts";

export const groupsService: GroupsService = {
  async list() {
    return useGroupStore.getState().groups;
  },
  async getCurrent() {
    return useGroupStore.getState().currentGroup;
  },
  async getHistory(groupId) {
    return useGroupStore.getState().groupHistory[groupId] ?? [];
  },
};
