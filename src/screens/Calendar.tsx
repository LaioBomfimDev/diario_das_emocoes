// Calendário do humor: cada dia com a cor do humor registrado
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { DIST, EMON, ST } from '../content';
import { fmtLong, L, MESES, Med, MV, today, ymd } from '../logic';
import { useStore } from '../store';
import { C, moodColor } from '../theme';
import { Btn, Card, s } from '../ui';

const KEY: [string, string][] = [['#4767B8', '0–1 muito para baixo'], ['#8AA6E3', '2–3 para baixo'], ['#E6CD73', '4–6 estável'], ['#F3A06C', '7–8 animado'], ['#E0564A', '9–10 acelerado']];

export default function Calendar({ sel, setSel, goEdit }: { sel: string; setSel: (d: string) => void; goEdit: () => void }) {
  const { entries, meds } = useStore();
  const [m, setM] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const y = m.getFullYear(), mo = m.getMonth(), first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate(), td = today();
  const cells: (string | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => ymd(new Date(y, mo, i + 1)))];
  while (cells.length % 7) cells.push(null);
  const e = entries[sel];

  return (
    <ScrollView contentContainerStyle={s.pad}>
      <Text style={s.h1}>Calendário do humor</Text>
      <Card>
        <View style={[s.row, { justifyContent: 'space-between', marginBottom: 10 }]}>
          <Btn title="‹" kind="ghost" onPress={() => setM(new Date(y, mo - 1, 1))} style={{ paddingHorizontal: 16 }} />
          <Text style={[s.h2, { textTransform: 'capitalize' }]}>{MESES[mo]} {y}</Text>
          <Btn title="›" kind="ghost" onPress={() => setM(new Date(y, mo + 1, 1))} style={{ paddingHorizontal: 16 }} />
        </View>
        <View style={{ flexDirection: 'row' }}>{['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <Text key={i} style={{ flex: 1, textAlign: 'center', color: C.mute, fontWeight: '700' }}>{d}</Text>)}</View>
        {Array.from({ length: cells.length / 7 }, (_, r) => (
          <View key={r} style={{ flexDirection: 'row', gap: 5, marginTop: 5 }}>
            {cells.slice(r * 7, r * 7 + 7).map((k, i) => {
              if (!k) return <View key={i} style={{ flex: 1 }} />;
              const en = entries[k], fut = k > td;
              return (
                <Pressable key={k} disabled={fut} onPress={() => setSel(k)} accessibilityLabel={`${fmtLong(k)}${en ? `, humor ${en.humor}` : ''}`}
                  style={{ flex: 1, aspectRatio: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', opacity: fut ? 0.3 : 1,
                    backgroundColor: en ? moodColor(en.humor) : C.bg, borderWidth: k === sel ? 3 : k === td ? 2 : 1, borderColor: k === sel ? C.charcoal : k === td ? C.gold : C.line }}>
                  <Text style={{ fontWeight: '700', color: C.ink }}>{Number(k.slice(8))}</Text>
                  {en && <Text style={{ fontSize: 10, color: C.ink }}>{en.humor}</Text>}
                </Pressable>
              );
            })}
          </View>
        ))}
        <View style={[s.row, { marginTop: 12 }]}>{KEY.map(([c, t]) => <View key={t} style={s.row}><View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: c }} /><Text style={{ fontSize: 12, color: C.mute }}>{t}</Text></View>)}</View>
      </Card>
      <Card style={{ gap: 8 }}>
        <Text style={s.h2}>{fmtLong(sel)}</Text>
        {e ? <DayDetail e={e} meds={meds} /> : <Text style={s.hint}>Ainda não há registro neste dia.</Text>}
        <Btn title={e ? 'Editar este dia' : 'Fazer o registro'} kind={e ? 'ghost' : 'gold'} onPress={goEdit} />
      </Card>
    </ScrollView>
  );
}

function DayDetail({ e, meds }: { e: NonNullable<ReturnType<typeof useStore>['entries'][string]>; meds: Med[] }) {
  const medName = (k: string) => { const [id, h] = k.split('@'); const m = meds.find(x => x.id === id); return `${m ? m.nome : 'Medicamento'} ${h}`; };
  const rows: [string, string][] = ([
    ['Humor', `${e.humor} · ${L.humor(e.humor)}`], ['Energia', `${e.energia} · ${L.energia(e.energia)}`], ['Ansiedade', `${e.ansiedade} · ${L.ansiedade(e.ansiedade)}`],
    ['Sono', `${String(e.sono).replace('.', ',')} h`],
    ['Emoções', Object.entries(e.emocoes || {}).map(([k, n]) => EMON[k] + (n === 3 ? ' (forte)' : n === 2 ? ' (moderada)' : '')).join(', ')],
    ['Corpo', (e.corpo || []).join(', ')],
    ['Medicação', Object.entries(e.med || {}).map(([k, v]) => `${medName(k)}: ${MV[v].toLowerCase()}`).join(', ')],
    ['Situação', e.situacao], ['Pensamento', e.pensamento],
    ['Armadilhas', (e.distorcoes || []).map(k => DIST.find(x => x[0] === k)?.[1] || k).join(', ')],
    ['Pensamento alternativo', e.alternativo], ['Coisa boa do dia', e.gratidao],
    ['Estratégias', (e.estrategias || []).map(id => ST.find(x => x.id === id)?.t || id).join(', ') + ((e.estrategias || []).length ? ` · ajudou ${L.eficacia(e.eficacia)}` : '')],
  ] as [string, string][]).filter(r => r[1]);
  return <>{rows.map(([a, b]) => <View key={a}><Text style={{ color: C.mute, fontSize: 13, fontWeight: '700' }}>{a}</Text><Text style={s.body}>{b}</Text></View>)}</>;
}
