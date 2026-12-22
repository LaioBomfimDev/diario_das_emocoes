// Estado do app: sessão, registros e medicamentos sincronizados com o Supabase.
// Funciona sem internet: tudo é salvo primeiro no aparelho e enviado à nuvem quando houver conexão.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { DEFAULT_SETTINGS, Entry, Med, Settings } from './logic';
import { rescheduleAll } from './notify';
import { supabase } from './supabase';

export const TERMS_VERSION = '2026-12-21';
const K_SETTINGS = 'diario.settings.v1';
const cacheKey = (uid: string) => `diario.cache.v2.${uid}`;

type Cache = { entries: Record<string, Entry>; meds: Med[]; pending: string[]; medsPending: boolean; consentAt: string | null };
const EMPTY: Cache = { entries: {}, meds: [], pending: [], medsPending: false, consentAt: null };

type Store = {
  ready: boolean;
  session: Session | null;
  email: string;
  consented: boolean;
  syncing: boolean;
  unsynced: number;
  entries: Record<string, Entry>;
  meds: Med[];
  settings: Settings;
  saveEntry: (e: Entry) => Promise<void>;
  setMeds: (m: Med[]) => Promise<void>;
  updateSettings: (p: Partial<Settings>) => Promise<void>;
  acceptConsent: () => Promise<void>;
  sync: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('StoreProvider ausente'); return s; };

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try { const v = await AsyncStorage.getItem(key); return v ? { ...fallback, ...JSON.parse(v) } : fallback; } catch { return fallback; }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cache, setCache] = useState<Cache>(EMPTY);
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(undefined);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [syncing, setSyncing] = useState(false);
  const cacheRef = useRef<Cache>(EMPTY);
  const uid = session?.user.id ?? null;

  // sessão
  useEffect(() => {
    readJSON(K_SETTINGS, DEFAULT_SETTINGS).then(setSettings);
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const commit = useCallback(async (next: Cache) => {
    cacheRef.current = next; setCache(next);
    if (uid) await AsyncStorage.setItem(cacheKey(uid), JSON.stringify(next)).catch(() => {});
  }, [uid]);

  // envia pendências e baixa o que mudou em outros aparelhos
  const sync = useCallback(async () => {
    if (!uid) return;
    setSyncing(true);
    try {
      let c = cacheRef.current;
      // 1. envia registros pendentes
      if (c.pending.length) {
        const rows = c.pending.filter(d => c.entries[d]).map(d => ({
          user_id: uid, date: d, data: c.entries[d], updated_at: new Date(c.entries[d].updated || Date.now()).toISOString(),
        }));
        if (rows.length) { const { error } = await supabase.from('entries').upsert(rows); if (error) throw error; }
        c = { ...cacheRef.current, pending: cacheRef.current.pending.filter(d => !c.pending.includes(d)) };
      }
      if (c.medsPending) {
        const { error } = await supabase.from('profiles').upsert({ user_id: uid, meds: c.meds, updated_at: new Date().toISOString() });
        if (error) throw error;
        c = { ...c, medsPending: false };
      }
      // 2. baixa tudo (em páginas de 1000)
      const remote: Record<string, Entry> = {};
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from('entries').select('date,data,updated_at').order('date').range(from, from + 999);
        if (error) throw error;
        (data ?? []).forEach(r => { remote[r.date] = { ...(r.data as Entry), date: r.date, updated: new Date(r.updated_at).getTime() }; });
        if (!data || data.length < 1000) break;
      }
      const merged = { ...c.entries };
      Object.values(remote).forEach(r => {
        const local = merged[r.date];
        if (!local || c.pending.includes(r.date) === false && (r.updated || 0) >= (local.updated || 0)) merged[r.date] = { ...r, med: r.med || {} };
      });
      const { data: prof, error: pe } = await supabase.from('profiles').select('consent_at,terms_version,meds').maybeSingle();
      if (pe) throw pe;
      const meds = c.medsPending ? c.meds : ((prof?.meds as Med[] | null) ?? c.meds);
      await commit({ ...c, entries: merged, meds, consentAt: prof?.consent_at ?? c.consentAt });
    } catch {
      // sem conexão ou falha temporária: os dados continuam no aparelho e serão enviados depois
    } finally {
      setSyncing(false);
    }
  }, [uid, commit]);

  // ao entrar: carrega o cache deste usuário e sincroniza
  useEffect(() => {
    let alive = true;
    (async () => {
      await null;
      if (!uid) { cacheRef.current = EMPTY; setCache(EMPTY); setLoadedFor(null); return; }
      const c = await readJSON(cacheKey(uid), EMPTY);
      if (!alive) return;
      cacheRef.current = c; setCache(c);
      if (c.consentAt) setLoadedFor(uid); // abre já com o que está no aparelho
      await sync();
      if (alive) setLoadedFor(uid);
    })();
    return () => { alive = false; };
  }, [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // sincroniza ao voltar para o app
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => { if (s === 'active') sync(); });
    return () => sub.remove();
  }, [sync]);

  // lembretes conforme medicamentos e preferências
  useEffect(() => { if (uid && cache.consentAt) rescheduleAll(cache.meds, settings); }, [uid, cache.consentAt, cache.meds, settings]);

  const saveEntry = useCallback(async (e: Entry) => {
    const c = cacheRef.current;
    await commit({ ...c, entries: { ...c.entries, [e.date]: { ...e, updated: Date.now() } }, pending: Array.from(new Set([...c.pending, e.date])) });
    sync();
  }, [commit, sync]);

  const setMeds = useCallback(async (m: Med[]) => {
    await commit({ ...cacheRef.current, meds: m, medsPending: true });
    sync();
  }, [commit, sync]);

  const updateSettings = useCallback(async (p: Partial<Settings>) => {
    const next = { ...settings, ...p };
    setSettings(next);
    await AsyncStorage.setItem(K_SETTINGS, JSON.stringify(next));
  }, [settings]);

  const acceptConsent = useCallback(async () => {
    if (!uid) return;
    const at = new Date().toISOString();
    const { error } = await supabase.from('profiles').upsert({ user_id: uid, consent_at: at, terms_version: TERMS_VERSION, updated_at: at });
    if (error) throw new Error('Sem conexão. Conecte-se à internet para concluir o primeiro acesso.');
    await commit({ ...cacheRef.current, consentAt: at });
  }, [uid, commit]);

  const clearLocal = useCallback(async () => {
    if (uid) await AsyncStorage.removeItem(cacheKey(uid)).catch(() => {});
    cacheRef.current = EMPTY; setCache(EMPTY);
    await rescheduleAll([], { ...settings, dailyReminder: false, medReminders: false });
    await updateSettings({ lock: false });
  }, [uid, settings, updateSettings]);

  const signOut = useCallback(async () => {
    await sync();
    await clearLocal();
    await supabase.auth.signOut();
  }, [sync, clearLocal]);

  const deleteAccount = useCallback(async () => {
    const { error } = await supabase.rpc('delete_my_account');
    if (error) throw new Error('Não foi possível excluir a conta agora. Verifique a conexão e tente novamente.');
    await clearLocal();
    await supabase.auth.signOut({ scope: 'local' });
  }, [clearLocal]);

  const value = useMemo<Store>(() => ({
    ready: authReady && loadedFor === (uid ?? null),
    session,
    email: session?.user.email ?? '',
    consented: !!cache.consentAt,
    syncing,
    unsynced: cache.pending.length + (cache.medsPending ? 1 : 0),
    entries: cache.entries,
    meds: cache.meds,
    settings,
    saveEntry, setMeds, updateSettings, acceptConsent, sync, signOut, deleteAccount,
  }), [authReady, loadedFor, uid, session, cache, syncing, settings, saveEntry, setMeds, updateSettings, acceptConsent, sync, signOut, deleteAccount]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
