// Armazenamento local (somente no aparelho) e estado global do app
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_SETTINGS, Entry, Med, Settings } from './logic';
import { rescheduleAll } from './notify';

const K = { entries: 'diario.entries.v1', meds: 'diario.meds.v1', settings: 'diario.settings.v1' };

type Store = {
  ready: boolean;
  entries: Record<string, Entry>;
  meds: Med[];
  settings: Settings;
  saveEntry: (e: Entry) => Promise<void>;
  setMeds: (m: Med[]) => Promise<void>;
  updateSettings: (p: Partial<Settings>) => Promise<void>;
  importAll: (data: { entries?: Record<string, Entry>; meds?: Med[] }) => Promise<number>;
  wipe: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('StoreProvider ausente'); return s; };

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try { const v = await AsyncStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const [meds, setMedsState] = useState<Med[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    (async () => {
      const [e, m, s] = await Promise.all([
        readJSON(K.entries, {} as Record<string, Entry>),
        readJSON(K.meds, [] as Med[]),
        readJSON(K.settings, DEFAULT_SETTINGS),
      ]);
      setEntries(e); setMedsState(m); setSettings({ ...DEFAULT_SETTINGS, ...s }); setReady(true);
    })();
  }, []);

  const saveEntry = useCallback(async (e: Entry) => {
    const next = { ...entries, [e.date]: { ...e, updated: Date.now() } };
    setEntries(next);
    await AsyncStorage.setItem(K.entries, JSON.stringify(next));
  }, [entries]);

  const setMeds = useCallback(async (m: Med[]) => {
    setMedsState(m);
    await AsyncStorage.setItem(K.meds, JSON.stringify(m));
    if (settings.consent) await rescheduleAll(m, settings);
  }, [settings]);

  const updateSettings = useCallback(async (p: Partial<Settings>) => {
    const next = { ...settings, ...p };
    setSettings(next);
    await AsyncStorage.setItem(K.settings, JSON.stringify(next));
    if (next.consent && ('dailyReminder' in p || 'dailyTime' in p || 'medReminders' in p || 'consent' in p)) await rescheduleAll(meds, next);
  }, [settings, meds]);

  const importAll = useCallback(async (data: { entries?: Record<string, Entry>; meds?: Med[] }) => {
    const inc = data.entries || {};
    const merged = { ...entries };
    let n = 0;
    Object.values(inc).forEach(e => {
      if (!e || typeof e.date !== 'string' || typeof e.humor !== 'number') return;
      const cur = merged[e.date];
      if (!cur || (e.updated || 0) >= (cur.updated || 0)) { merged[e.date] = { ...e, med: e.med || {} }; n++; }
    });
    setEntries(merged);
    await AsyncStorage.setItem(K.entries, JSON.stringify(merged));
    if (Array.isArray(data.meds) && data.meds.length && !meds.length) await setMeds(data.meds);
    return n;
  }, [entries, meds, setMeds]);

  const wipe = useCallback(async () => {
    await AsyncStorage.multiRemove([K.entries, K.meds, K.settings]);
    setEntries({}); setMedsState([]); setSettings(DEFAULT_SETTINGS);
    await rescheduleAll([], { ...DEFAULT_SETTINGS, dailyReminder: false, medReminders: false });
  }, []);

  const value = useMemo(() => ({ ready, entries, meds, settings, saveEntry, setMeds, updateSettings, importAll, wipe }),
    [ready, entries, meds, settings, saveEntry, setMeds, updateSettings, importAll, wipe]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
