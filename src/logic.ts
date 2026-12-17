// Tipos, datas e cálculo dos indicadores do humor
export type DoseStatus = 'ok' | 'late' | 'no';
export type Entry = {
  date: string;
  humor: number;
  energia: number;
  ansiedade: number;
  sono: number;
  emocoes: Record<string, number>;
  corpo: string[];
  situacao: string;
  pensamento: string;
  distorcoes: string[];
  comportamento: string;
  alternativo: string;
  estrategias: string[];
  eficacia: number;
  gratidao: string;
  med: Record<string, DoseStatus>;
  updated?: number;
};
export type Med = { id: string; nome: string; dose: string; hor: string[] };
export type Settings = {
  consent: boolean;
  consentAt?: string;
  lock: boolean;
  dailyReminder: boolean;
  dailyTime: string; // HH:MM
  medReminders: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  consent: false,
  lock: false,
  dailyReminder: true,
  dailyTime: '21:00',
  medReminders: true,
};

export const blank = (date: string): Entry => ({
  date, humor: 5, energia: 5, ansiedade: 3, sono: 7, emocoes: {}, corpo: [], situacao: '', pensamento: '',
  distorcoes: [], comportamento: '', alternativo: '', estrategias: [], eficacia: 5, gratidao: '', med: {},
});

const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s: string) => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
export const today = () => ymd(new Date());
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };

export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const fmtLong = (s: string) => { const d = parse(s); const t = `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`; return t[0].toUpperCase() + t.slice(1); };
export const fmtShort = (s: string) => { const d = parse(s); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };

export const L = {
  humor: (v: number) => v <= 1 ? 'muito para baixo' : v <= 3 ? 'para baixo' : v <= 6 ? 'estável' : v <= 8 ? 'animado(a)' : 'muito acelerado(a)',
  energia: (v: number) => v <= 2 ? 'sem energia' : v <= 4 ? 'baixa' : v <= 6 ? 'moderada' : v <= 8 ? 'alta' : 'agitado(a)',
  ansiedade: (v: number) => v <= 2 ? 'tranquilo(a)' : v <= 4 ? 'leve' : v <= 6 ? 'moderada' : v <= 8 ? 'alta' : 'muito intensa',
  eficacia: (v: number) => v <= 2 ? 'quase nada' : v <= 5 ? 'um pouco' : v <= 7 ? 'bastante' : 'muito',
};
export const MV: Record<DoseStatus, string> = { ok: 'Tomei', late: 'Atrasei', no: 'Não tomei' };

const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const sd = (a: number[]) => { if (a.length < 2) return 0; const m = avg(a); return Math.sqrt(avg(a.map(x => (x - m) ** 2))); };
export const n1 = (x: number) => (isNaN(x) ? '—' : x.toFixed(1).replace('.', ','));

export const windowDays = (n: number) => { const t = today(); return Array.from({ length: n }, (_, i) => addDays(t, i - (n - 1))); };

export type Stats = ReturnType<typeof stats>;
export function stats(entries: Record<string, Entry>, n: number) {
  const ds = windowDays(n);
  const es = ds.map(k => entries[k]).filter(Boolean) as Entry[];
  const jumps: number[] = [];
  for (let i = 1; i < es.length; i++) jumps.push(Math.abs(es[i].humor - es[i - 1].humor));
  let medT = 0, medOk = 0;
  es.forEach(e => Object.values(e.med || {}).forEach(v => { medT++; if (v !== 'no') medOk++; }));
  const cnt: Record<string, number> = {};
  es.forEach(e => Object.keys(e.emocoes || {}).forEach(k => (cnt[k] = (cnt[k] || 0) + 1)));
  return {
    ds, es, n: es.length,
    mH: avg(es.map(e => e.humor)), sdH: sd(es.map(e => e.humor)), jump: avg(jumps),
    mE: avg(es.map(e => e.energia)), mA: avg(es.map(e => e.ansiedade)), mS: avg(es.map(e => +e.sono)),
    low: es.filter(e => e.humor <= 2).length, medT, medOk,
    topEmo: Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 6),
  };
}

export type Verdict = { k: 'regulado' | 'oscilante' | 'rebaixado' | 'elevado' | null; t: string; d: string };
export function classify(s: Stats): Verdict {
  if (s.n < 4) return { k: null, t: 'Poucos registros', d: `Você tem ${s.n} registro${s.n === 1 ? '' : 's'} neste período. Com pelo menos 4 os indicadores começam a aparecer; quanto mais dias, mais confiável.` };
  const osc = s.sdH >= 2.2 || s.jump >= 2.5;
  if (s.mH <= 3.5) return { k: 'rebaixado', t: 'Rebaixado', d: `O humor ficou abaixo da faixa estável na maior parte dos dias${osc ? ', com oscilações importantes' : ''}. Vale priorizar ativação comportamental, autocompaixão e conversar com o seu psicólogo.` };
  if (s.mH >= 7.5 && s.mE >= 7) return { k: 'elevado', t: 'Elevado', d: `Humor e energia muito altos no período${s.mS < 6 ? ', com pouco sono' : ''}. Desacelerar, proteger o sono e adiar decisões impulsivas ajudam. Leve isso para a sua próxima sessão.` };
  if (osc) return { k: 'oscilante', t: 'Oscilante', d: 'O humor variou bastante de um dia para o outro. Observe no calendário o que aconteceu nos dias de mudança: sono, situações e pensamentos podem mostrar um padrão.' };
  return { k: 'regulado', t: 'Regulado', d: 'O humor se manteve na faixa estável, com pouca variação entre os dias. Continue com as estratégias que estão funcionando para você.' };
}

export function needs(e: Entry) {
  const t: string[] = []; const m = e.emocoes;
  if (e.ansiedade >= 6 || m.ansiedade || m.medo) t.push('ans');
  if (e.humor <= 3 || (m.tristeza || 0) >= 2 || m.desanimo || m.solidao) t.push('tri');
  if (m.raiva || (m.irritacao || 0) >= 2 || (m.frustracao || 0) >= 2) t.push('rai');
  if (e.humor >= 8 && e.energia >= 8) t.push('ele');
  return t;
}

export const parseTimes = (s: string) =>
  s.split(/[,;\s]+/).map(x => x.trim().replace(/h$/i, ':00').replace(/h/i, ':').replace(/^(\d):/, '0$1:'))
    .filter(x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x));
