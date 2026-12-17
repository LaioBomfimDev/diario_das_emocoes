// Primeiro uso (consentimento LGPD + aviso CFP) e tela de bloqueio
import * as LocalAuthentication from 'expo-local-authentication';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { PRIVACY, TERMS, LegalDoc } from '../legal';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, LegalModal, s } from '../ui';

const LOGO = require('../../assets/logo.png');

export function Onboarding() {
  const { updateSettings } = useStore();
  const [ok, setOk] = useState(false);
  const [doc, setDoc] = useState<LegalDoc | null>(null);
  return (
    <ScrollView contentContainerStyle={[s.pad, { paddingTop: 30 }]}>
      <Image source={LOGO} style={{ width: 84, height: 78, alignSelf: 'center' }} resizeMode="contain" />
      <View style={{ height: 5, flexDirection: 'row' }}><View style={{ flex: 42, backgroundColor: C.gray }} /><View style={{ flex: 58, backgroundColor: C.goldSoft }} /></View>
      <Text style={[s.h1, { fontSize: 30 }]}>Diário das <Text style={{ color: C.gold }}>Emoções</Text></Text>
      <Text style={s.body}>Alguns minutos por dia para perceber o que você sente, entender seus pensamentos e escolher uma estratégia que ajude. Com o tempo, seus registros mostram como o seu humor está se comportando.</Text>
      <View style={[s.card, { gap: 8 }]}>
        <Text style={s.h2}>Antes de começar</Text>
        <Text style={s.body}>• Este app é uma ferramenta de autorregistro e psicoeducação. Não é psicoterapia, avaliação psicológica ou diagnóstico e não substitui o acompanhamento com psicólogo ou médico.</Text>
        <Text style={s.body}>• Seus registros ficam somente neste aparelho. A clínica não tem acesso a eles.</Text>
        <Text style={s.body}>• Em crise, ligue para o CVV (188) ou para o SAMU (192).</Text>
      </View>
      <View style={[s.row, { gap: 10 }]}>
        <Btn title="Ler os Termos de Uso" kind="ghost" onPress={() => setDoc(TERMS)} />
        <Btn title="Ler a Política de Privacidade" kind="ghost" onPress={() => setDoc(PRIVACY)} />
      </View>
      <Pressable onPress={() => setOk(v => !v)} accessibilityRole="checkbox" accessibilityState={{ checked: ok }} style={[s.row, { flexWrap: 'nowrap', alignItems: 'flex-start', gap: 12 }]}>
        <View style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: ok ? C.gold : C.gray, backgroundColor: ok ? C.gold : C.bg, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
          {ok && <Text style={{ color: '#fff', fontWeight: '900' }}>✓</Text>}
        </View>
        <Text style={[s.body, { flex: 1 }]}>Li e aceito os Termos de Uso e a Política de Privacidade e consinto com o registro dos meus dados de saúde (humor, emoções e medicação) neste aparelho.</Text>
      </Pressable>
      <Btn title="Começar" kind="gold" onPress={() => ok && updateSettings({ consent: true, consentAt: new Date().toISOString() })} style={{ opacity: ok ? 1 : 0.45 }} />
      <LegalModal doc={doc} onClose={() => setDoc(null)} />
    </ScrollView>
  );
}

export function Lock({ onUnlock }: { onUnlock: () => void }) {
  const [err, setErr] = useState('');
  const tryAuth = async () => {
    setErr('');
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Desbloquear o Diário das Emoções', fallbackLabel: 'Usar senha', cancelLabel: 'Cancelar' });
    if (r.success) onUnlock(); else setErr('Não foi possível desbloquear. Tente novamente.');
  };
  useEffect(() => { tryAuth(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={[s.screen, { alignItems: 'center', justifyContent: 'center', padding: 30, gap: 18 }]}>
      <Image source={LOGO} style={{ width: 96, height: 90 }} resizeMode="contain" />
      <Text style={{ fontFamily: F.title, fontSize: 24, color: C.ink, textAlign: 'center' }}>Diário das Emoções</Text>
      <Text style={[s.hint, { textAlign: 'center' }]}>Seu diário está protegido.</Text>
      <Btn title="Desbloquear" kind="gold" onPress={tryAuth} />
      {err ? <Text style={{ color: C.danger }}>{err}</Text> : null}
    </View>
  );
}
