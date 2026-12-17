// Ajustes: medicamentos, lembretes, bloqueio, backup, termos e apagar dados
import * as LocalAuthentication from 'expo-local-authentication';
import React, { useState } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';

const WEB = Platform.OS === 'web';
import { exportBackup, pickBackup } from '../files';
import { PRIVACY, TERMS, LegalDoc } from '../legal';
import { parseTimes } from '../logic';
import { ensurePermission } from '../notify';
import { useStore } from '../store';
import { C } from '../theme';
import { Btn, Card, Field, LegalModal, s } from '../ui';

function Toggle({ label, help, value, onChange }: { label: string; help?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={[s.row, { justifyContent: 'space-between', flexWrap: 'nowrap', paddingVertical: 6 }]}>
      <View style={{ flex: 1 }}><Text style={[s.body, { fontWeight: '700' }]}>{label}</Text>{help ? <Text style={s.hint}>{help}</Text> : null}</View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: C.gold, false: C.line }} thumbColor="#fff" accessibilityLabel={label} />
    </View>
  );
}

function TimeStepper({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [h, m] = value.split(':').map(Number);
  const set = (nh: number, nm: number) => onChange(`${String((nh + 24) % 24).padStart(2, '0')}:${String((nm + 60) % 60).padStart(2, '0')}`);
  const B = ({ t, f }: { t: string; f: () => void }) => <Pressable onPress={f} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 20, color: C.ink }}>{t}</Text></Pressable>;
  return (
    <View style={[s.row, { gap: 10 }]}>
      <B t="−" f={() => set(h - 1, m)} /><B t="+" f={() => set(h + 1, m)} />
      <Text style={{ fontSize: 22, fontWeight: '700', color: C.ink, minWidth: 70, textAlign: 'center' }}>{value}</Text>
      <B t="−" f={() => set(h, m - 15)} /><B t="+" f={() => set(h, m + 15)} />
    </View>
  );
}

export default function Settings() {
  const { meds, setMeds, settings, updateSettings, entries, importAll, wipe } = useStore();
  const [nome, setNome] = useState(''), [dose, setDose] = useState(''), [hor, setHor] = useState('');
  const [doc, setDoc] = useState<LegalDoc | null>(null);

  const addMed = async () => {
    const times = parseTimes(hor);
    if (!nome.trim()) return Alert.alert('Falta o nome', 'Escreva o nome do medicamento.');
    if (!times.length) return Alert.alert('Falta o horário', 'Informe ao menos um horário, por exemplo 08:00 ou 08:00, 20:00.');
    await setMeds([...meds, { id: 'm' + Date.now().toString(36), nome: nome.trim(), dose: dose.trim(), hor: times }]);
    setNome(''); setDose(''); setHor('');
    if (settings.medReminders) await ensurePermission();
  };

  const toggleLock = async (v: boolean) => {
    if (!v) return updateSettings({ lock: false });
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level === LocalAuthentication.SecurityLevel.NONE) return Alert.alert('Configure uma senha no aparelho', 'Para usar o bloqueio, ative uma senha, Face ID ou impressão digital nas configurações do celular.');
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Confirmar bloqueio do Diário', fallbackLabel: 'Usar senha', cancelLabel: 'Cancelar' });
    if (r.success) updateSettings({ lock: true });
  };

  const doImport = async () => {
    try {
      const data = await pickBackup(); if (!data) return;
      const n = await importAll(data);
      const t = `${n} registro${n === 1 ? '' : 's'} importado${n === 1 ? '' : 's'}.`; if (WEB) window.alert('Backup restaurado: ' + t); else Alert.alert('Backup restaurado', t);
    } catch (e) { Alert.alert('Não foi possível restaurar', e instanceof Error ? e.message : 'Arquivo inválido.'); }
  };

  const doWipe = () => WEB ? (window.confirm('Apagar todos os dados deste navegador? Não é possível desfazer.') && wipe()) : Alert.alert('Apagar todos os dados?', 'Todos os registros, medicamentos e ajustes serão apagados deste aparelho. Não é possível desfazer. Se quiser guardar, faça um backup antes.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Apagar tudo', style: 'destructive', onPress: () => wipe() },
  ]);

  return (
    <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>Ajustes</Text>

      <Card>
        <Text style={s.h2}>Medicamentos</Text>
        <Text style={s.hint}>Cadastre para marcar as doses no registro do dia e receber lembretes.</Text>
        {meds.map(m => (
          <View key={m.id} style={[s.row, { justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderColor: C.line, flexWrap: 'nowrap' }]}>
            <Text style={[s.body, { flex: 1 }]}><Text style={{ fontWeight: '700' }}>{m.nome}</Text>{m.dose ? ` · ${m.dose}` : ''} · {m.hor.join(', ')}</Text>
            <Pressable onPress={() => setMeds(meds.filter(x => x.id !== m.id))} style={{ minHeight: 44, justifyContent: 'center', paddingLeft: 10 }}><Text style={{ color: C.danger, fontWeight: '700' }}>Remover</Text></Pressable>
          </View>
        ))}
        <Field label="Medicamento" value={nome} onChangeText={setNome} />
        <Field label="Dose" placeholder="ex.: 50 mg, 1 comprimido" value={dose} onChangeText={setDose} />
        <Field label="Horários" placeholder="ex.: 08:00, 20:00" value={hor} onChangeText={setHor} />
        <Btn title="Adicionar medicamento" onPress={addMed} style={{ marginTop: 12 }} />
      </Card>

      {WEB ? (
        <Card><Text style={s.h2}>Lembretes e bloqueio</Text><Text style={s.hint}>Lembretes no horário e bloqueio por Face ID ou digital estão disponíveis no aplicativo para iPhone e Android.</Text></Card>
      ) : <Card>
        <Text style={s.h2}>Lembretes</Text>
        <Toggle label="Lembrete diário do registro" value={settings.dailyReminder} onChange={v => updateSettings({ dailyReminder: v })} />
        {settings.dailyReminder && <TimeStepper value={settings.dailyTime} onChange={t => updateSettings({ dailyTime: t })} />}
        <Toggle label="Lembretes da medicação" help="Nos horários cadastrados de cada medicamento." value={settings.medReminders} onChange={v => updateSettings({ medReminders: v })} />
      </Card>}

      <Card>
        <Text style={s.h2}>Privacidade</Text>
        {!WEB && <Toggle label="Bloquear com Face ID, digital ou senha" help="Pede a verificação sempre que o app for aberto." value={settings.lock} onChange={toggleLock} />}
        <Text style={s.hint}>{WEB ? 'No navegador, seus registros ficam salvos só neste navegador. Limpar os dados do navegador apaga os registros: faça backup com frequência.' : 'Seus registros ficam só neste aparelho. Faça backup para não perder ao trocar de celular.'}</Text>
        <View style={{ gap: 10 }}>
          <Btn title="Fazer backup (salvar arquivo)" kind="ghost" onPress={() => exportBackup(entries, meds).catch(() => Alert.alert('Não foi possível criar o backup'))} />
          <Btn title="Restaurar backup" kind="ghost" onPress={doImport} />
          <Btn title="Apagar todos os dados" kind="danger" onPress={doWipe} />
        </View>
      </Card>

      <Card>
        <Text style={s.h2}>Precisa de ajuda agora?</Text>
        <Text style={s.hint}>Este app não é um serviço de emergência.</Text>
        <View style={{ gap: 10 }}>
          <Btn title="Ligar para o CVV · 188" kind="gold" onPress={() => Linking.openURL('tel:188')} />
          <Btn title="Ligar para o SAMU · 192" kind="ghost" onPress={() => Linking.openURL('tel:192')} />
        </View>
      </Card>

      <Card style={{ gap: 10 }}>
        <Text style={s.h2}>Sobre</Text>
        <Text style={s.body}>Diário das Emoções · Clínica Reability{'\n'}Responsável técnica: Denise Neves, psicóloga, CRP 03/10696.</Text>
        <Text style={s.hint}>Ferramenta de autorregistro e psicoeducação. Não é psicoterapia, avaliação psicológica ou diagnóstico e não substitui o acompanhamento profissional.</Text>
        <Btn title="Termos de Uso" kind="ghost" onPress={() => setDoc(TERMS)} />
        <Btn title="Política de Privacidade" kind="ghost" onPress={() => setDoc(PRIVACY)} />
      </Card>
      <LegalModal doc={doc} onClose={() => setDoc(null)} />
    </ScrollView>
  );
}
