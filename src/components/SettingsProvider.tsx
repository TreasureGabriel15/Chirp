"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Settings } from "@/lib/types";

const DEFAULTS: Settings = { voice_speed: 1, autoplay: false, show_translations: "tap", mic_mode: "push", level: "beginner" };

type Ctx = { settings: Settings; loaded: boolean; update: (patch: Partial<Settings>) => Promise<void> };
const SettingsContext = createContext<Ctx>({ settings: DEFAULTS, loaded: false, update: async () => {} });
export const useSettings = () => useContext(SettingsContext);

export default function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return setLoaded(true);
      const { data } = await supabase.from("users_profile").select("voice_speed,autoplay,show_translations,mic_mode,level").eq("id", user.id).maybeSingle();
      if (data) setSettings({ ...data, voice_speed: Number(data.voice_speed) === 0.75 ? 0.75 : 1 } as Settings);
      setLoaded(true);
    })();
  }, []);

  const update = useCallback(async (patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from("users_profile").upsert({ id: user.id, ...patch });
  }, []);

  const value = useMemo(() => ({ settings, loaded, update }), [settings, loaded, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
