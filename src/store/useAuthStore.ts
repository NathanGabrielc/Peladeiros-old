import { create } from "zustand";
import { AuthError, Session, User } from "@supabase/supabase-js";

import { hasSupabaseConfig, requireSupabaseClient } from "@/services/supabase/client";

type AuthMode = "entrar" | "criar-conta";

type AuthPayload = {
  email: string;
  password: string;
  displayName?: string;
};

type AuthResult = {
  error?: string;
  requiresEmailConfirmation?: boolean;
};

type AuthState = {
  mode: AuthMode;
  isReady: boolean;
  session: Session | null;
  user: User | null;
  initialize: () => Promise<void>;
  setMode: (mode: AuthMode) => void;
  signIn: (payload: AuthPayload) => Promise<AuthResult>;
  signUp: (payload: AuthPayload) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
};

let initialized = false;

function mapAuthError(error: AuthError | Error | null) {
  if (!error) {
    return "Nao foi possivel concluir a autenticacao agora.";
  }

  if ("message" in error && error.message) {
    return error.message;
  }

  return "Nao foi possivel concluir a autenticacao agora.";
}

export const useAuthStore = create<AuthState>((set) => ({
  mode: "entrar",
  isReady: !hasSupabaseConfig,
  session: null,
  user: null,
  initialize: async () => {
    if (!hasSupabaseConfig) {
      set({ isReady: true, session: null, user: null });
      return;
    }

    const supabase = requireSupabaseClient();

    if (!initialized) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        set({
          session,
          user: session?.user ?? null,
          isReady: true,
        });
      });

      initialized = true;
      void data.subscription;
    }

    const { data, error } = await supabase.auth.getSession();

    if (error) {
      set({ session: null, user: null, isReady: true });
      return;
    }

    set({
      session: data.session,
      user: data.session?.user ?? null,
      isReady: true,
    });
  },
  setMode: (mode) => set({ mode }),
  signIn: async ({ email, password }) => {
    const supabase = requireSupabaseClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { error: mapAuthError(error) };
    }

    return {};
  },
  signUp: async ({ email, password, displayName }) => {
    const supabase = requireSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: displayName?.trim(),
        },
      },
    });

    if (error) {
      return { error: mapAuthError(error) };
    }

    return {
      requiresEmailConfirmation: !data.session,
    };
  },
  requestPasswordReset: async (email) => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      return { error: "Informe seu e-mail para enviar o link de redefinicao." };
    }

    const supabase = requireSupabaseClient();
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);

    if (error) {
      return { error: mapAuthError(error) };
    }

    return {};
  },
  signOut: async () => {
    if (!hasSupabaseConfig) {
      return;
    }

    const supabase = requireSupabaseClient();
    await supabase.auth.signOut();
    set({ session: null, user: null });
  },
}));
