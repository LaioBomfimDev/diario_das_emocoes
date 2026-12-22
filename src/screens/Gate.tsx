// Login (Google e Apple), primeiro acesso (consentimento LGPD + aviso CFP) e tela de bloqueio
import * as AppleAuthentication from 'expo-apple-authentication';
import * as LocalAuthentication from 'expo-local-authentication';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { appleAvailable, signInWithApple, signInWithGoogle } from '../auth';
import { configured } from '../supabase';
import { PRIVACY, TERMS, LegalDoc } from '../legal';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, LegalModal, s } from '../ui';

const LOGO = require('../../assets/logo.png');

const Brand = () => (
  <>
    <Image source={LOGO} style={{ width: 84, height: 78, alignSelf: 'center' }} resizeMode="contain" />
    <View style={{ height: 5, flexDirection: 'row' }}><View style={{ flex: 42, backgroundColor: C.gray }} /><View style={{ flex: 58, backgroundColor: C.goldSoft }} /></View>
    <Text style={[s.h1, { fontSize: 30 }]}>Diário das <Text style={{ color: C.gold }}>Emoções</Text></Text>
  </>
);

export function Login() {
  const [busy, setBusy] = useState<'' | 'google' | 'apple'>('');
  const [err, setErr] = useState('');
  const [apple, setApple] = useState(false);
  const [doc, setDoc] = useState<LegalDoc | null>(null);
  useEffect(() => { if (Platform.OS === 'ios') appleAvailable().then(setApple); }, []);
  const go = async (k: 'google' | 'apple') => {
    setErr(''); setBusy(k);
    try { await (k === 'google' ? signInWithGoogle() : signInWithApple()); }
    catch (e) { setErr(e instanceof Error ? e.message : 'Não foi possível entrar. Verifique a conexão e tente novamente.'); }
    finally { setBusy(''); }
  };
  return (
    <ScrollView contentContainerStyle={[s.pad, { paddingTop: 30, flexGrow: 1 }]}>
      <Brand />
      <Text style={s.body}>Alguns minutos por dia para perceber o que você sente, entender seus pensamentos e escolher uma estratégia que ajude.</Text>
      <Text style={s.hint}>Entre com a sua conta para guardar seus registros com segurança e acessá-los em qualquer aparelho.</Text>
      {!configured && <Text style={{ color: C.danger }}>Configuração do servidor ausente (veja o LEIA-ME).</Text>}
      <Pressable onPress={() => go('google')} disabled={!!busy} accessibilityRole="button"
        style={{ minHeight: 52, borderRadius: 999, borderWidth: 1.5, borderColor: C.line, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        {busy === 'google' ? <ActivityIndicator color={C.ink} /> : <Text style={{ fontSize: 20, fontWeight: '900', color: '#4285F4' }}>G</Text>}
        <Text style={{ fontSize: 16, fontWeight: '700', color: C.ink }}>Entrar com Google</Text>
      </Pressable>
      {apple && (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
          cornerRadius={26} style={{ height: 52, opacity: busy ? 0.6 : 1 }}
          onPress={() => !busy && go('apple')} />
      )}
      {err ? <Text style={{ color: C.danger }}>{err}</Text> : null}
      <Text style={[s.hint, { textAlign: 'center', marginTop: 8 }]}>Ao entrar, você poderá ler e aceitar os Termos de Uso e a Política de Privacidade.</Text>
      <View style={[s.row, { justifyContent: 'center' }]}>
        <Pressable onPress={() => setDoc(TERMS)}><Text style={{ color: C.goldText, fontWeight: '700' }}>Termos de Uso</Text></Pressable>
        <Text style={s.hint}>·</Text>
        <Pressable onPress={() => setDoc(PRIVACY)}><Text style={{ color: C.goldText, fontWeight: '700' }}>Política de Privacidade</Text></Pressable>
      </View>
      <LegalModal doc={doc} onClose={() => setDoc(null)} />
    </ScrollView>
  );
}

export function Onboarding() {
  const { acceptConsent, signOut, email } = useStore();
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState('');
  const [doc, setDoc] = useState<LegalDoc | null>(null);
  return (
    <ScrollView contentContainerStyle={[s.pad, { paddingTop: 30 }]}>
      <Brand />
      <Text style={s.hint}>Conectado como {email}</Text>
      <View style={[s.card, { gap: 8 }]}>
        <Text style={s.h2}>Antes de começar</Text>
        <Text style={s.body}>• Este app é uma ferramenta de autorregistro e psicoeducação. Não é psicoterapia, avaliação psicológica ou diagnóstico e não substitui o acompanhamento com psicólogo ou médico.</Text>
        <Text style={s.body}>• Seus registros ficam guardados com segurança na sua conta, protegidos para que só você tenha acesso. A clínica e os profissionais não leem seus registros.</Text>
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
        <Text style={[s.body, { flex: 1 }]}>Li e aceito os Termos de Uso e a Política de Privacidade e consinto com o registro e o armazenamento dos meus dados de saúde (humor, emoções e medicação) na minha conta.</Text>
      </Pressable>
      <Btn title="Começar" kind="gold" style={{ opacity: ok ? 1 : 0.45 }}
        onPress={async () => { if (!ok) return; setErr(''); try { await acceptConsent(); } catch (e) { setErr(e instanceof Error ? e.message : 'Tente novamente.'); } }} />
      {err ? <Text style={{ color: C.danger }}>{err}</Text> : null}
      <Btn title="Sair e usar outra conta" kind="ghost" onPress={signOut} />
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
  useEffect(() => { const t = setTimeout(tryAuth, 0); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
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
