import { AppState, Platform } from "react-native";

import { createClient, processLock, type SupabaseClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

import { safeAsyncStorage } from "@/services/storage/safe-storage";
import type { Database } from "@/types/supabase";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseConfig = {
  url: supabaseUrl,
  key: supabaseKey,
};

export const hasSupabaseConfig = Boolean(supabaseConfig.url && supabaseConfig.key);

export const supabaseClient: SupabaseClient<Database> | null = hasSupabaseConfig
  ? createClient<Database>(supabaseConfig.url, supabaseConfig.key, {
      auth: {
        ...(Platform.OS !== "web" ? { storage: safeAsyncStorage } : {}),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        lock: processLock,
      },
    })
  : null;

const globalScope = globalThis as typeof globalThis & {
  __peladaSupabaseAppStateBound?: boolean;
};

if (supabaseClient && Platform.OS !== "web" && !globalScope.__peladaSupabaseAppStateBound) {
  AppState.addEventListener("change", (state) => {
    if (state === "active") {
      supabaseClient.auth.startAutoRefresh();
      return;
    }

    supabaseClient.auth.stopAutoRefresh();
  });

  globalScope.__peladaSupabaseAppStateBound = true;
}

export function requireSupabaseClient() {
  if (!supabaseClient) {
    throw new Error("Supabase nao configurado. Defina EXPO_PUBLIC_SUPABASE_URL e a chave publica no .env.");
  }

  return supabaseClient;
}
