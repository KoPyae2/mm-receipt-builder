import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { zustandMMKVStorage } from "@/storage/mmkv";
import type { BusinessProfile, Locale } from "@/types";
import { changeLanguage } from "@/lib/i18n";

interface BusinessState {
  profile: BusinessProfile;
  locale: Locale;
  updateProfile: (updates: Partial<BusinessProfile>) => void;
  setLogoUri: (logoUri: string) => void;
  setLocaleState: (locale: Locale) => void;
}

const defaultProfile: BusinessProfile = {
  name: "",
  phone: "",
  address: "",
  logoUri: undefined,
  socialMedia: "",
};

export const useBusinessStore = create<BusinessState>()(
  persist(
    (set) => ({
      profile: { ...defaultProfile },
      locale: "en",

      updateProfile: (updates) =>
        set((state) => ({
          profile: { ...state.profile, ...updates },
        })),

      setLogoUri: (logoUri) =>
        set((state) => ({
          profile: { ...state.profile, logoUri },
        })),

      setLocaleState: (locale) => {
        changeLanguage(locale);
        set({ locale });
      },
    }),
    {
      name: "business-store",
      storage: createJSONStorage(() => zustandMMKVStorage),
      version: 1,
      migrate: (persistedState: unknown, _version: number) => {
        return persistedState as BusinessState;
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          changeLanguage(state.locale);
        }
      },
    },
  ),
);
