// Registro do dia: humor, emoções, corpo, medicação, pensamentos (TCC) e estratégias
import React, { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { CORPO, DIST, EMO, QUOTES, ST } from '../content';
import { addDays, blank, DoseStatus, Entry, fmtLong, L, MV, today } from '../logic';
import { useStore } from '../store';
import { C } from '../theme';
import { Btn, Card, Chip, Field, s, SliderRow } from '../ui';

const tog = (a: string[], v: string) => (a.includes(v) ? a.filter(x => x !== v) : [...a, v]);

export function quoteFor(date: string, off = 0) {
  const d = new Date(date + 'T12:00:00');
  const doy = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 864e5);
  return QUOTES[(doy + off) % QUOTES.length];
}

export default function Today({ date, setDate }: { date: string; setDate: (d: string) => void }) {
  const { entries, meds, saveEntry } = useStore();
  const [d, setD] = useState<Entry>(entries[date] ? { ...blank(date), ...entries[date] } : blank(date));
  const [msg, setMsg] = useState('');
  const [qOff, setQOff] = useState(0);

  useEffect(() => { setD(entries[date] ? { ...blank(date), ...entries[date] } : blank(date)); setMsg(''); }, [date]); // eslint-disable-line react-hooks/exhaustive-deps
  const up = (p: Partial<Entry>) => setD(x => ({ ...x, ...p }));

  const doses = useMemo(() => meds.flatMap(m => m.hor.map(h => ({ m, h, k: `${m.id}@${h}` }))).sort((a, b) => a.h.localeCompare(b.h)), [meds]);
  const isToday = date === today();

  const save = async () => { await saveEntry(d); setMsg('Registro salvo ✓'); setTimeout(() => setMsg(''), 3000); };


  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <Pressable onPress={() => setDate(addDays(date, -1))} style={nav} accessibilityLabel="Dia anterior"><Text style={navT}>‹</Text></Pressable>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ color: C.mute, fontSize: 13 }}>{isToday ? 'Hoje' : entries[date] ? 'Editando registro salvo' : 'Registro de outro dia'}</Text>
            <Text style={{ fontWeight: '700', color: C.ink, fontSize: 16 }}>{fmtLong(date)}</Text>
          </View>
          <Pressable onPress={() => !isToday && setDate(addDays(date, 1))} style={[nav, isToday && { opacity: 0.3 }]} accessibilityLabel="Próximo dia"><Text style={navT}>›</Text></Pressable>
        </View>

        <Card style={{ borderWidth: 1.5, borderColor: C.line }}>
          <Text style={{ color: C.goldText, fontWeight: '700', fontSize: 13 }}>Frase do dia</Text>
          <Text style={[s.h2, { fontSize: 19, lineHeight: 27, marginTop: 6 }]}>{quoteFor(date, qOff)}</Text>
          <Pressable onPress={() => setQOff(q => q + 1)}><Text style={{ color: C.mute, marginTop: 6 }}>Outra frase ›</Text></Pressable>
        </Card>

        <Card>
          <Text style={s.h2}>1. Como estou</Text>
          <SliderRow label="Humor" value={d.humor} onChange={v => up({ humor: v })} desc={`${d.humor} · ${L.humor(d.humor)}`} ends={['muito para baixo', 'acelerado']} />
          <SliderRow label="Energia" value={d.energia} onChange={v => up({ energia: v })} desc={`${d.energia} · ${L.energia(d.energia)}`} ends={['sem energia', 'agitado(a)']} />
          <SliderRow label="Ansiedade" value={d.ansiedade} onChange={v => up({ ansiedade: v })} desc={`${d.ansiedade} · ${L.ansiedade(d.ansiedade)}`} ends={['tranquilo(a)', 'muito intensa']} />
          <SliderRow label="Sono na última noite" value={d.sono} max={12} step={0.5} onChange={v => up({ sono: v })} desc={`${String(d.sono).replace('.', ',')} h`} />
          <Text style={s.label}>Quais emoções apareceram?</Text>
          <Text style={s.hint}>Toque uma vez para leve, duas para moderada, três para forte.</Text>
          <View style={s.row}>
            {EMO.map(([k, n]) => {
              const v = d.emocoes[k] || 0;
              return <Chip key={k} label={n} on={v > 0} dots={v} onPress={() => {
                const e = { ...d.emocoes, [k]: (v + 1) % 4 }; if (!e[k]) delete e[k]; up({ emocoes: e });
              }} />;
            })}
          </View>
          <Text style={s.label}>O que senti no corpo?</Text>
          <View style={s.row}>{CORPO.map(c => <Chip key={c} label={c} on={d.corpo.includes(c)} onPress={() => up({ corpo: tog(d.corpo, c) })} />)}</View>
        </Card>

        <Card>
          <Text style={s.h2}>2. Medicação</Text>
          <Text style={s.hint}>Não altere nem suspenda a medicação por conta própria. Cadastre seus medicamentos em Ajustes.</Text>
          {doses.length === 0 && <Text style={s.hint}>Nenhum medicamento cadastrado.</Text>}
          {doses.map(({ m, h, k }) => (
            <View key={k} style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: C.line, gap: 8 }}>
              <Text style={{ fontWeight: '700', color: C.ink, fontSize: 16 }}>{m.nome} <Text style={{ fontWeight: '400', color: C.mute }}>{m.dose ? `· ${m.dose} ` : ''}· {h}</Text></Text>
              <View style={s.row}>
                {(Object.keys(MV) as DoseStatus[]).map(v => {
                  const on = d.med[k] === v;
                  const bg = on ? (v === 'ok' ? C.ok : v === 'late' ? C.gold : C.danger) : C.bg;
                  return (
                    <Pressable key={v} onPress={() => { const med = { ...d.med }; if (on) delete med[k]; else med[k] = v; up({ med }); }}
                      style={{ borderWidth: 1.5, borderColor: on ? bg : C.line, backgroundColor: bg, borderRadius: 999, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' }}>
                      <Text style={{ fontWeight: '700', color: on ? (v === 'late' ? '#1B1B1B' : '#fff') : C.ink }}>{MV[v]}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </Card>

        <Card>
          <Text style={s.h2}>3. Registro de pensamentos</Text>
          <Text style={s.hint}>Na TCC, não é a situação em si, mas o que pensamos sobre ela, que influencia o que sentimos e fazemos.</Text>
          <Field label="Situação" help="O que aconteceu? Onde, quando, com quem?" multiline value={d.situacao} onChangeText={t => up({ situacao: t })} />
          <Field label="Pensamento automático" help="O que passou pela sua cabeça naquele momento?" multiline value={d.pensamento} onChangeText={t => up({ pensamento: t })} />
          <Text style={s.label}>Armadilhas do pensamento</Text>
          <View style={s.row}>{DIST.map(([k, n]) => <Chip key={k} label={n} on={d.distorcoes.includes(k)} onPress={() => up({ distorcoes: tog(d.distorcoes, k) })} />)}</View>
          {d.distorcoes.length > 0 && <Text style={[s.hint, { marginTop: 8 }]}>{d.distorcoes.map(k => { const x = DIST.find(y => y[0] === k); return x ? `${x[1]}: ${x[2]}` : ''; }).join('\n')}</Text>}
          <Field label="O que eu fiz" multiline value={d.comportamento} onChangeText={t => up({ comportamento: t })} />
          <Field label="Pensamento alternativo" help="O que você diria a um amigo nessa situação?" multiline value={d.alternativo} onChangeText={t => up({ alternativo: t })} />
          <Field label="Uma coisa boa de hoje" multiline value={d.gratidao} onChangeText={t => up({ gratidao: t })} />
        </Card>

        <Card>
          <Text style={s.h2}>4. Estratégias que usei</Text>
          <View style={s.row}>{ST.map(x => <Chip key={x.id} label={x.t} on={d.estrategias.includes(x.id)} onPress={() => up({ estrategias: tog(d.estrategias, x.id) })} />)}</View>
          <SliderRow label="O quanto ajudou" value={d.eficacia} onChange={v => up({ eficacia: v })} desc={`${d.eficacia} · ${L.eficacia(d.eficacia)}`} />
        </Card>

        <Btn title="Salvar registro" kind="gold" onPress={save} />
        {msg ? <Text style={{ textAlign: 'center', color: C.goldText, fontWeight: '700' }}>{msg}</Text> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const nav = { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: C.line, alignItems: 'center' as const, justifyContent: 'center' as const };
const navT = { fontSize: 24, color: C.ink, marginTop: -2 };
