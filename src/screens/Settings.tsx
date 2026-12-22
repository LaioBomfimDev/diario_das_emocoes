// Ajustes: conta, medicamentos, lembretes, bloqueio, exportação, termos e exclusão da conta
import * as LocalAuthentication from 'expo-local-authentication';
import React, { useState } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';

import { exportBackup } from '../files';
import { PRIVACY, TERMS, LegalDoc } from '../legal';
import { parseTimes } from '../logic';
import { ensurePermission } from '../notify';
import { useStore } from '../store';
import { C } from '../theme';
import { Btn, Card, Field, LegalModal, s } from '../ui';

const WEB = Platform.OS === 'web';

const TimeBtn = ({ t, f }: { t: string; f: () => void }) => (
  <Pressable onPress={f} accessibilityLabel={t === '+' ? 'Aumentar' : 'Diminuir'} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 20, color: C.ink }}>{t}</Text></Pressable>
);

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
  return (
    <View style={[s.row, { gap: 10 }]}>
      <TimeBtn t="−" f={() => set(h - 1, m)} /><TimeBtn t="+" f={() => set(h + 1, m)} />
      <Text style={{ fontSize: 22, fontWeight: '700', color: C.ink, minWidth: 70, textAlign: 'center' }}>{value}</Text>
      <TimeBtn t="−" f={() => set(h, m - 15)} /><TimeBtn t="+" f={() => set(h, m + 15)} />
    </View>
  );
}

export default function Settings() {
  const { meds, setMeds, settings, updateSettings, entries, email, signOut, deleteAccount, syncing, unsynced, sync } = useStore();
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

  const doSignOut = () => Alert.alert('Sair da conta?', unsynced ? 'Há registros ainda não enviados por falta de conexão. Conecte-se à internet antes de sair para não perdê-los.' : 'Seus registros continuam guardados na sua conta.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Sair', style: 'destructive', onPress: () => signOut() },
  ]);

  const doDelete = () => Alert.alert('Excluir conta e todos os dados?', 'Sua conta, seus registros e seus medicamentos serão apagados definitivamente do servidor e deste aparelho. Não é possível desfazer. Se quiser guardar uma cópia, exporte seus dados antes.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Excluir definitivamente', style: 'destructive', onPress: async () => {
      try { await deleteAccount(); } catch (e) { Alert.alert('Não foi possível excluir', e instanceof Error ? e.message : 'Tente novamente.'); }
    } },
  ]);

  return (
    <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>Ajustes</Text>

      <Card style={{ gap: 6 }}>
        <Text style={s.h2}>Conta</Text>
        <Text style={s.body}>{email}</Text>
        <Text style={s.hint}>{syncing ? 'Sincronizando…' : unsynced ? `${unsynced} alteração(ões) aguardando conexão para enviar.` : 'Tudo sincronizado com a sua conta.'}</Text>
        {unsynced > 0 && <Btn title="Tentar enviar agora" kind="ghost" onPress={sync} />}
        <Btn title="Sair da conta" kind="ghost" onPress={doSignOut} />
      </Card>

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
        <Text style={s.hint}>Seus registros ficam guardados na sua conta, num servidor no Brasil, acessíveis só a você. Você pode baixar uma cópia ou excluir tudo quando quiser.</Text>
        <View style={{ gap: 10 }}>
          <Btn title="Exportar meus dados (arquivo)" kind="ghost" onPress={() => exportBackup(entries, meds).catch(() => Alert.alert('Não foi possível exportar'))} />
          <Btn title="Excluir minha conta e meus dados" kind="danger" onPress={doDelete} />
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
