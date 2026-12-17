// Componentes visuais reutilizáveis
import Slider from '@react-native-community/slider';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { LegalDoc } from './legal';
import { C, F } from './theme';

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  pad: { padding: 18, paddingBottom: 40, gap: 16 },
  h1: { fontFamily: F.title, fontSize: 26, color: C.ink, lineHeight: 32 },
  h2: { fontFamily: F.title, fontSize: 18, color: C.ink, marginBottom: 4 },
  hint: { color: C.mute, fontSize: 14, lineHeight: 20, marginBottom: 8 },
  body: { color: C.ink, fontSize: 16, lineHeight: 23 },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 18 },
  label: { fontWeight: '700', color: C.ink, fontSize: 15, marginTop: 12, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  input: { borderWidth: 1.5, borderColor: C.line, borderRadius: 12, backgroundColor: C.bg, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: C.ink, minHeight: 46 },
});

export const Card = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => <View style={[s.card, style]}>{children}</View>;

export function Chip({ label, on, onPress, dots }: { label: string; on: boolean; onPress: () => void; dots?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
      style={[st.chip, on && st.chipOn]}>
      <Text style={st.chipT}>{label}</Text>
      {dots !== undefined && (
        <View style={st.dots}>{[1, 2, 3].map(i => <View key={i} style={[st.dot, i <= dots && { backgroundColor: C.gold }]} />)}</View>
      )}
    </Pressable>
  );
}

export function Btn({ title, onPress, kind = 'dark', style }: { title: string; onPress: () => void; kind?: 'dark' | 'gold' | 'ghost' | 'danger'; style?: ViewStyle }) {
  const bg = kind === 'gold' ? C.gold : kind === 'dark' ? C.charcoal : kind === 'danger' ? C.danger : 'transparent';
  const fg = kind === 'gold' ? '#1B1B1B' : kind === 'ghost' ? C.ink : '#fff';
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={({ pressed }) => [st.btn, { backgroundColor: bg, opacity: pressed ? 0.8 : 1 }, kind === 'ghost' && { borderWidth: 1.5, borderColor: C.line }, style]}>
      <Text style={[st.btnT, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function SliderRow({ label, value, min = 0, max = 10, step = 1, onChange, desc, ends }: {
  label: string; value: number; min?: number; max?: number; step?: number; onChange: (v: number) => void; desc: string; ends?: [string, string];
}) {
  return (
    <View style={{ marginTop: 10 }}>
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <Text style={s.label}>{label}</Text>
        <Text style={[s.label, { color: C.goldText }]}>{desc}</Text>
      </View>
      <Slider value={value} minimumValue={min} maximumValue={max} step={step} onValueChange={onChange}
        minimumTrackTintColor={C.gold} maximumTrackTintColor={C.line} thumbTintColor={C.gold}
        accessibilityLabel={label} style={{ height: 40 }} />
      {ends && <View style={[s.row, { justifyContent: 'space-between' }]}><Text style={st.end}>{ends[0]}</Text><Text style={st.end}>{ends[1]}</Text></View>}
    </View>
  );
}

export const Field = (p: TextInputProps & { label: string; help?: string }) => (
  <View>
    <Text style={s.label}>{p.label}</Text>
    {p.help ? <Text style={[s.hint, { marginBottom: 6 }]}>{p.help}</Text> : null}
    <TextInput {...p} style={[s.input, p.multiline && { minHeight: 76, textAlignVertical: 'top' }, p.style]} placeholderTextColor="#9A9A9A" />
  </View>
);

export function LegalModal({ doc, onClose }: { doc: LegalDoc | null; onClose: () => void }) {
  return (
    <Modal visible={!!doc} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={s.screen}>
        {doc && (
          <ScrollView contentContainerStyle={s.pad}>
            <Text style={s.h1}>{doc.title}</Text>
            <Text style={s.hint}>Última atualização: {doc.updated}</Text>
            <Text style={[s.body, { fontWeight: '600' }]}>{doc.intro}</Text>
            {doc.sections.map(sec => (
              <View key={sec.h} style={{ gap: 6 }}>
                <Text style={s.h2}>{sec.h}</Text>
                {sec.p.map((t, i) => <Text key={i} style={s.body}>{t}</Text>)}
              </View>
            ))}
            <Btn title="Fechar" onPress={onClose} />
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const st = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.bg, borderRadius: 999, paddingHorizontal: 14, minHeight: 44 },
  chipOn: { borderColor: C.gold, backgroundColor: '#FBF1D6' },
  chipT: { color: C.ink, fontWeight: '600', fontSize: 15 },
  dots: { flexDirection: 'row', gap: 3 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.line },
  btn: { borderRadius: 999, paddingHorizontal: 22, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  btnT: { fontWeight: '700', fontSize: 16 },
  end: { color: C.mute, fontSize: 13 },
});
