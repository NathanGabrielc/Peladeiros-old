import { StateStorage } from "zustand/middleware";

import { safeAsyncStorage } from "./safe-storage";

export const asyncStateStorage: StateStorage = {
  getItem: async (name) => {
    const value = await safeAsyncStorage.getItem(name);
    return value ?? null;
  },
  setItem: async (name, value) => {
    await safeAsyncStorage.setItem(name, value);
  },
  removeItem: async (name) => {
    await safeAsyncStorage.removeItem(name);
  },
};
