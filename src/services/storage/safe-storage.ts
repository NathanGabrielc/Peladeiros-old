import AsyncStorage from "@react-native-async-storage/async-storage";

const memoryStorage = new Map<string, string>();

let hasWarnedAboutNativeStorage = false;

function warnStorageFallback(error: unknown) {
  if (hasWarnedAboutNativeStorage) {
    return;
  }

  hasWarnedAboutNativeStorage = true;
  console.warn("AsyncStorage indisponível no runtime atual. Usando fallback em memória.", error);
}

export const safeAsyncStorage = {
  async getItem(key: string) {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ?? null;
    } catch (error) {
      warnStorageFallback(error);
      return memoryStorage.get(key) ?? null;
    }
  },
  async setItem(key: string, value: string) {
    try {
      await AsyncStorage.setItem(key, value);
      return;
    } catch (error) {
      warnStorageFallback(error);
      memoryStorage.set(key, value);
    }
  },
  async removeItem(key: string) {
    try {
      await AsyncStorage.removeItem(key);
      return;
    } catch (error) {
      warnStorageFallback(error);
      memoryStorage.delete(key);
    }
  },
};
