// PDF para a sessão e backup em arquivo (o usuário escolhe com quem compartilhar)
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { DIST, EMON, ST } from './content';
import { classify, Entry, fmtShort, Med, MV, n1, stats, today } from './logic';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

export async function sharePdf(entries: Record<string, Entry>, meds: Med[], days: number) {
  const s = stats(entries, days), v = classify(s);
  const medName = (k: string) => { const [id, h] = k.split('@'); const m = meds.find(x => x.id === id); return `${m ? m.nome : 'Medicamento'} ${h}`; };
  const rows = s.es.map(e => `<tr><td>${fmtShort(e.date)}</td><td>${e.humor}</td><td>${e.energia}</td><td>${e.ansiedade}</td><td>${e.sono}</td>
    <td>${esc(Object.keys(e.emocoes || {}).map(k => EMON[k]).join(', '))}</td>
    <td>${esc(Object.entries(e.med || {}).map(([k, st]) => medName(k) + ': ' + MV[st].toLowerCase()).join('; '))}</td>
    <td>${esc((e.estrategias || []).map(id => ST.find(x => x.id === id)?.t || id).join(', '))}</td></tr>`).join('');
  const rpd = s.es.filter(e => e.situacao || e.pensamento || e.alternativo).map(e => `<tr><td>${fmtShort(e.date)}</td><td>${esc(e.situacao)}</td><td>${esc(e.pensamento)}</td>
    <td>${esc((e.distorcoes || []).map(k => DIST.find(d => d[0] === k)?.[1] || k).join(', '))}</td><td>${esc(e.alternativo)}</td></tr>`).join('');
  const emo = s.topEmo.map(([k, c]) => `${EMON[k]} (${c})`).join(', ') || '—';
  const adesao = s.medT ? `${Math.round((s.medOk / s.medT) * 100)}% (${s.medOk} de ${s.medT} doses)` : 'sem registros';
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body{font-family:-apple-system,Roboto,Helvetica,Arial,sans-serif;color:#2b2b2d;font-size:11px;margin:28px}
    .hd{text-align:center;font-family:Georgia,serif;font-size:20px}.bar{height:4px;margin:6px 0 18px;background:linear-gradient(90deg,#717273 0 42%,#B4965E 42%)}
    h1{font-family:Georgia,serif;font-size:18px;margin:0 0 4px}h2{font-family:Georgia,serif;font-size:13px;color:#8F6C00;margin:18px 0 6px}
    .v{background:#3a3b3e;color:#fff;border-radius:8px;padding:10px 14px;margin:10px 0}.v b{color:#BF9000;font-size:15px}
    table{width:100%;border-collapse:collapse}th{background:#3a3b3e;color:#fff;font-weight:600;padding:4px;text-align:left}
    td{border-bottom:1px solid #e3dccb;padding:4px;vertical-align:top}.k td{border:0;padding:2px 8px 2px 0}
    .foot{margin-top:18px;font-size:9px;color:#717273}.gold{background:#BF9000;color:#fff;text-align:center;padding:4px;font-size:10px;margin-top:10px}
  </style></head><body>
  <div class="hd">Reability | Reabilitação Neurológica</div><div class="bar"></div>
  <h1>Diário das Emoções: resumo dos últimos ${days} dias</h1><div>Gerado em ${fmtShort(today())} · ${s.n} dias registrados</div>
  <div class="v">Indicador do período: <b>${esc(v.t)}</b><br>${esc(v.d)}</div>
  <table class="k"><tr><td>Humor médio: <b>${n1(s.mH)}</b></td><td>Variação dia a dia: <b>${n1(s.jump)}</b></td><td>Energia média: <b>${n1(s.mE)}</b></td></tr>
  <tr><td>Ansiedade média: <b>${n1(s.mA)}</b></td><td>Sono médio: <b>${n1(s.mS)} h</b></td><td>Medicação: <b>${adesao}</b></td></tr></table>
  <p>Emoções mais frequentes: ${esc(emo)}</p>
  <h2>Registros diários</h2><table><tr><th>Dia</th><th>Humor</th><th>Energia</th><th>Ansiedade</th><th>Sono</th><th>Emoções</th><th>Medicação</th><th>Estratégias</th></tr>${rows || '<tr><td colspan="8">Sem registros no período.</td></tr>'}</table>
  ${rpd ? `<h2>Registro de pensamentos</h2><table><tr><th>Dia</th><th>Situação</th><th>Pensamento automático</th><th>Armadilhas</th><th>Pensamento alternativo</th></tr>${rpd}</table>` : ''}
  <p class="foot">Autorregistro feito pela própria pessoa. Os indicadores são cálculos simples a partir desses registros e não constituem avaliação psicológica nem diagnóstico.</p>
  <div class="gold">R. Simões Filho, 350 - Boa Vista, Catu - BA, 48110-000</div></body></html>`;
  if (Platform.OS === 'web') { await Print.printAsync({ html }); return; } // no navegador: imprimir ou salvar como PDF
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Compartilhar resumo', UTI: 'com.adobe.pdf' });
}

export async function exportBackup(entries: Record<string, Entry>, meds: Med[]) {
  const json = JSON.stringify({ app: 'diario-das-emocoes', version: 1, exportedAt: new Date().toISOString(), entries, meds });
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = `diario-backup-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return;
  }
  const file = new File(Paths.cache, `diario-backup-${today()}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(json);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Salvar backup', UTI: 'public.json' });
}

export async function pickBackup(): Promise<{ entries?: Record<string, Entry>; meds?: Med[] } | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'], copyToCacheDirectory: true });
  if (r.canceled || !r.assets?.length) return null;
  const txt = Platform.OS === 'web' ? await (await fetch(r.assets[0].uri)).text() : await new File(r.assets[0].uri).text();
  const data = JSON.parse(txt);
  if (!data || data.app !== 'diario-das-emocoes') throw new Error('Arquivo não é um backup do Diário das Emoções.');
  return data;
}
