// Estratégias de regulação + respiração guiada 4–6
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, ScrollView, Text, View } from 'react-native';
import { ST, TAGN } from '../content';
import { blank, needs, today } from '../logic';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, s } from '../ui';

function Breathing() {
  const [scale] = useState(() => new Animated.Value(0.55));
  const [label, setLabel] = useState('Pronto?');
  const [cycle, setCycle] = useState(0);
  const [running, setRunning] = useState(false);
  const stop = useRef(false);

  const run = async () => {
    stop.current = false; setRunning(true);
    const reduce = await AccessibilityInfo.isReduceMotionEnabled();
    for (let i = 1; i <= 6 && !stop.current; i++) {
      setCycle(i); setLabel('Inspire');
      await new Promise<void>(r => Animated.timing(scale, { toValue: 1, duration: reduce ? 0 : 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start(() => setTimeout(r, reduce ? 4000 : 0)));
      if (stop.current) break;
      setLabel('Solte');
      await new Promise<void>(r => Animated.timing(scale, { toValue: 0.55, duration: reduce ? 0 : 6000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start(() => setTimeout(r, reduce ? 6000 : 0)));
    }
    setRunning(false); setLabel(stop.current ? 'Pronto?' : 'Muito bem'); scale.setValue(0.55);
  };
  useEffect(() => () => { stop.current = true; }, []);

  return (
    <View style={{ backgroundColor: C.charcoal, borderRadius: 18, padding: 20, alignItems: 'center' }}>
      <Text style={{ fontFamily: F.title, color: '#fff', fontSize: 19 }}>Respiração 4–6</Text>
      <Text style={{ color: '#DEDBD4', textAlign: 'center', marginTop: 6, lineHeight: 20 }}>Inspire em 4 segundos e solte o ar em 6. A expiração mais longa ativa o sistema parassimpático e desacelera o coração.</Text>
      <View style={{ width: 200, height: 200, alignItems: 'center', justifyContent: 'center', marginVertical: 16 }}>
        <Animated.View style={{ position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: C.gold, transform: [{ scale }] }} />
        <Text style={{ fontFamily: F.title, fontSize: 22, color: '#1B1B1B' }}>{label}</Text>
      </View>
      <Text style={{ color: '#DEDBD4', marginBottom: 10 }}>{running ? `Ciclo ${cycle} de 6` : '6 ciclos ≈ 1 minuto'}</Text>
      <Btn title={running ? 'Parar' : 'Começar'} kind="gold" onPress={() => (running ? (stop.current = true) : run())} />
    </View>
  );
}

export default function Strategies() {
  const { entries } = useStore();
  const [all, setAll] = useState(false);
  const e = entries[today()] || blank(today());
  const t = needs(e);
  const want = t.length ? t : ['geral'];
  const list = all ? ST : ST.map(x => ({ x, sc: x.tags.filter(g => want.includes(g)).length })).filter(o => o.sc).sort((a, b) => b.sc - a.sc).slice(0, 3).map(o => o.x);

  return (
    <ScrollView contentContainerStyle={s.pad}>
      <Text style={s.h1}>Estratégias</Text>
      <Text style={s.hint}>{all ? 'Todas as estratégias.' : t.length ? `Sugeridas a partir do seu registro de hoje: ${t.map(x => TAGN[x]).join(', ')}.` : 'Sugestões para manter o equilíbrio. Faça o registro de hoje para receber sugestões personalizadas.'}</Text>
      <Breathing />
      {list.map(x => (
        <View key={x.id} style={[s.card, { gap: 6 }]}>
          <Text style={s.h2}>{x.t}</Text>
          <Text style={{ color: C.goldText, fontWeight: '700', fontSize: 13 }}>{x.tags.filter(g => g !== 'geral').map(g => TAGN[g]).join(' · ') || 'bem-estar'}</Text>
          {x.steps.map((p, i) => <Text key={i} style={s.body}>{i + 1}. {p}</Text>)}
          <Text style={[s.hint, { marginTop: 6, marginBottom: 0 }]}><Text style={{ fontWeight: '700', color: C.ink }}>Por que funciona: </Text>{x.why}</Text>
        </View>
      ))}
      <Btn title={all ? 'Mostrar só as sugeridas' : 'Ver todas as estratégias'} kind="ghost" onPress={() => setAll(a => !a)} />
    </ScrollView>
  );
}
