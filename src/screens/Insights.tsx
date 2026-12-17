// Indicadores do humor + gráfico + PDF para a sessão
import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { EMON } from '../content';
import { classify, Entry, n1, Stats, stats } from '../logic';
import { useStore } from '../store';
import { sharePdf } from '../files';
import { C, F, moodColor } from '../theme';
import { Btn, Card, s } from '../ui';

const GAUGE: [string, string][] = [['rebaixado', 'Rebaixado'], ['regulado', 'Regulado'], ['oscilante', 'Oscilante'], ['elevado', 'Elevado']];

function Chart({ st, entries }: { st: Stats; entries: Record<string, Entry> }) {
  const [W, setW] = useState(0);
  const H = 220, p = { l: 26, r: 74, t: 10, b: 24 };
  const ds = st.ds;
  const x = (i: number) => p.l + (ds.length < 2 ? 0 : (i * (W - p.l - p.r)) / (ds.length - 1));
  const y = (v: number) => p.t + ((10 - v) * (H - p.t - p.b)) / 10;
  const line = (key: 'humor' | 'ansiedade') => {
    let d = '', last = -2;
    ds.forEach((k, i) => { const e = entries[k]; if (e) { d += `${last === i - 1 ? 'L' : 'M'}${x(i)} ${y(e[key])}`; last = i; } });
    return d;
  };
  const step = Math.ceil(ds.length / 6);
  const lastI = ds.map(k => !!entries[k]).lastIndexOf(true);
  let yh = 0, ya = 0;
  if (lastI >= 0) { const e = entries[ds[lastI]]; yh = y(e.humor); ya = y(e.ansiedade); if (Math.abs(yh - ya) < 16) { if (yh < ya) ya = yh + 16; else yh = ya + 16; } }
  return (
    <View onLayout={ev => setW(ev.nativeEvent.layout.width)} style={{ backgroundColor: C.bg, borderRadius: 14 }}>
      {W > 0 && (
        <Svg width={W} height={H}>
          <Rect x={p.l} y={y(10)} width={W - p.l - p.r} height={y(7.5) - y(10)} fill="#E0564A" opacity={0.09} />
          <Rect x={p.l} y={y(3.5)} width={W - p.l - p.r} height={y(0) - y(3.5)} fill="#4767B8" opacity={0.1} />
          <SvgText x={p.l + 6} y={y(10) + 13} fontSize={10} fill={C.mute}>zona elevada</SvgText>
          <SvgText x={p.l + 6} y={y(0) - 5} fontSize={10} fill={C.mute}>zona baixa</SvgText>
          {[0, 5, 10].map(v => <React.Fragment key={v}>
            <Line x1={p.l} x2={W - p.r} y1={y(v)} y2={y(v)} stroke={C.line} />
            <SvgText x={p.l - 6} y={y(v) + 4} fontSize={11} textAnchor="end" fill={C.mute}>{v}</SvgText>
          </React.Fragment>)}
          {ds.map((d, i) => (i % step === 0 && ds.length - 1 - i > step / 2) || i === ds.length - 1
            ? <SvgText key={d} x={x(i)} y={H - 6} fontSize={10} textAnchor="middle" fill={C.mute}>{`${Number(d.slice(8))}/${Number(d.slice(5, 7))}`}</SvgText> : null)}
          <Path d={line('ansiedade')} stroke="#E0664F" strokeWidth={2.5} strokeDasharray="5 5" fill="none" />
          <Path d={line('humor')} stroke={C.charcoal} strokeWidth={2.5} fill="none" />
          {ds.map((k, i) => entries[k] ? <Circle key={k} cx={x(i)} cy={y(entries[k].humor)} r={4.5} fill={moodColor(entries[k].humor)} stroke={C.charcoal} strokeWidth={1.5} /> : null)}
          {lastI >= 0 ? <>
            <SvgText x={x(lastI) + 8} y={yh + 4} fontSize={12} fontWeight="bold" fill={C.charcoal}>humor</SvgText>
            <SvgText x={x(lastI) + 8} y={ya + 4} fontSize={12} fontWeight="bold" fill="#E0664F">ansiedade</SvgText>
          </> : <SvgText x={W / 2} y={H / 2} fontSize={13} textAnchor="middle" fill={C.mute}>Seus registros aparecerão aqui</SvgText>}
        </Svg>
      )}
    </View>
  );
}

export default function Insights() {
  const { entries, meds } = useStore();
  const [win, setWin] = useState(14);
  const st = stats(entries, win), v = classify(st);
  const kpis: [string, string][] = [
    [n1(st.mH), 'humor médio (0–10)'], [st.n > 1 ? n1(st.jump) : '—', 'variação dia a dia'], [n1(st.mA), 'ansiedade média'],
    [n1(st.mS), 'sono médio (h)'], [st.medT ? `${Math.round((st.medOk / st.medT) * 100)}%` : '—', 'doses tomadas'],
  ];
  const pdf = async () => { try { await sharePdf(entries, meds, win); } catch { Alert.alert('Não foi possível gerar o PDF', 'Tente novamente.'); } };

  return (
    <ScrollView contentContainerStyle={s.pad}>
      <Text style={s.h1}>Indicadores do humor</Text>
      <View style={s.row}>
        {[7, 14, 30].map(n => (
          <Pressable key={n} onPress={() => setWin(n)} style={{ borderWidth: 1.5, borderColor: win === n ? C.charcoal : C.line, backgroundColor: win === n ? C.charcoal : C.bg, borderRadius: 999, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ fontWeight: '700', color: win === n ? '#fff' : C.ink }}>{n} dias</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ backgroundColor: C.charcoal, borderRadius: 18, padding: 20 }}>
        <Text style={{ color: C.gold, fontWeight: '700', fontSize: 13 }}>Seu humor no período</Text>
        <Text style={{ fontFamily: F.title, color: '#fff', fontSize: 34, marginVertical: 6 }}>{v.t}</Text>
        <Text style={{ color: '#DEDBD4', fontSize: 15, lineHeight: 22 }}>{v.d}</Text>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 14 }}>
          {GAUGE.map(([k, t]) => <View key={k} style={{ flex: 1, borderRadius: 10, paddingVertical: 8, backgroundColor: v.k === k ? C.gold : '#4D4E52' }}>
            <Text style={{ textAlign: 'center', fontSize: 11, fontWeight: '700', color: v.k === k ? '#1B1B1B' : '#BDBAB2' }}>{t}</Text></View>)}
        </View>
      </View>
      {st.low >= 3 && (
        <View style={{ backgroundColor: C.dangerBg, borderColor: '#E0664F', borderWidth: 1.5, borderRadius: 16, padding: 16 }}>
          <Text style={{ fontWeight: '700', color: C.ink, marginBottom: 4 }}>Seus registros mostram vários dias muito difíceis.</Text>
          <Text style={s.body}>Converse com o seu psicólogo sobre isso. Se em algum momento você pensar em se machucar, ligue para o CVV no 188 (gratuito, 24 horas) ou para o SAMU no 192.</Text>
        </View>
      )}
      <View style={[s.row, { gap: 10 }]}>
        {kpis.map(([a, b]) => <View key={b} style={[s.card, { flexGrow: 1, flexBasis: '45%', padding: 14 }]}>
          <Text style={{ fontFamily: F.title, fontSize: 26, color: C.ink }}>{a}</Text><Text style={{ color: C.mute, fontSize: 13 }}>{b}</Text></View>)}
      </View>
      <Chart st={st} entries={entries} />
      <Card style={{ gap: 8 }}>
        <Text style={s.h2}>Emoções mais frequentes</Text>
        {st.topEmo.length ? st.topEmo.map(([k, c]) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ width: 92, color: C.ink }}>{EMON[k]}</Text>
            <View style={{ flex: 1, height: 12, borderRadius: 6, backgroundColor: C.line }}><View style={{ width: `${(c / st.n) * 100}%`, height: 12, borderRadius: 6, backgroundColor: C.gold }} /></View>
            <Text style={{ width: 30, color: C.ink }}>{c}d</Text>
          </View>
        )) : <Text style={s.hint}>As emoções que você marcar aparecem aqui.</Text>}
      </Card>
      <Btn title={Platform.OS === 'web' ? 'Imprimir ou salvar PDF para a sessão' : 'Gerar PDF para levar à sessão'} onPress={pdf} />
      <Text style={s.hint}>Os indicadores são um apoio ao autoconhecimento, feitos a partir do que você registra. Não são um diagnóstico: interprete-os junto com o seu psicólogo.</Text>
    </ScrollView>
  );
}
