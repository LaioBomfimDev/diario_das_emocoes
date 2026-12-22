// Diário das Emoções · Clínica Reability
import { Merriweather_700Bold } from '@expo-google-fonts/merriweather/700Bold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { today } from './src/logic';
import Calendar from './src/screens/Calendar';
import { Lock, Login, Onboarding } from './src/screens/Gate';
import Insights from './src/screens/Insights';
import Settings from './src/screens/Settings';
import Strategies from './src/screens/Strategies';
import Today from './src/screens/Today';
import { StoreProvider, useStore } from './src/store';
import { C } from './src/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

type Tab = 'hoje' | 'estrategias' | 'calendario' | 'indicadores' | 'ajustes';
const TABS: [Tab, string, string][] = [
  ['hoje', 'Hoje', '✎'], ['estrategias', 'Estratégias', '❋'], ['calendario', 'Calendário', '▦'], ['indicadores', 'Indicadores', '◔'], ['ajustes', 'Ajustes', '⚙'],
];

function Main() {
  const { ready, settings, session, consented } = useStore();
  const [tab, setTab] = useState<Tab>('hoje');
  const [date, setDate] = useState(today());
  const [unlocked, setUnlocked] = useState(false);
  const appState = useRef(AppState.currentState);

  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', next => {
      if (appState.current === 'active' && next === 'background') setUnlocked(false);
      if (next === 'active') setDate(d => (d > today() ? today() : d));
      appState.current = next;
    });
    return () => sub.remove();
  }, []);

  if (!ready) return null;
  if (!session) return <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}><Login /></SafeAreaView>;
  if (!consented) return <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}><Onboarding /></SafeAreaView>;
  if (settings.lock && !unlocked) return <Lock onUnlock={() => setUnlocked(true)} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
      <View style={{ flex: 1 }}>
        {tab === 'hoje' && <Today key={date} date={date} setDate={setDate} />}
        {tab === 'estrategias' && <Strategies />}
        {tab === 'calendario' && <Calendar sel={date} setSel={setDate} goEdit={() => setTab('hoje')} />}
        {tab === 'indicadores' && <Insights />}
        {tab === 'ajustes' && <Settings />}
      </View>
      <SafeAreaView edges={['bottom']} style={{ borderTopWidth: 1, borderColor: C.line, backgroundColor: C.bg }}>
        <View style={{ flexDirection: 'row' }}>
          {TABS.map(([k, label, icon]) => {
            const on = tab === k;
            return (
              <Pressable key={k} onPress={() => { setTab(k); if (k === 'hoje') setDate(today()); }}
                accessibilityRole="tab" accessibilityState={{ selected: on }}
                style={{ flex: 1, alignItems: 'center', paddingVertical: 8, minHeight: 52 }}>
                <Text style={{ fontSize: 18, color: on ? C.gold : C.gray }}>{icon}</Text>
                <Text style={{ fontSize: 11, fontWeight: on ? '700' : '500', color: on ? C.ink : C.gray }}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ Merriweather_700Bold });
  if (!fontsLoaded) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Main />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
