// Cores e tipografia do timbrado da Clínica Reability
export const C = {
  gold: '#BF9000',
  goldText: '#8F6C00',
  goldSoft: '#B4965E',
  gray: '#717273',
  ink: '#2B2B2D',
  mute: '#6B6C6F',
  bg: '#FFFFFF',
  card: '#F7F3EA',
  line: '#E3DCCB',
  charcoal: '#3A3B3E',
  ok: '#2F7D4F',
  danger: '#C0392B',
  dangerBg: '#FDEEEA',
};

export const F = {
  title: 'Merriweather_700Bold',
};

export const moodColor = (v: number) =>
  v <= 1 ? '#4767B8' : v <= 3 ? '#8AA6E3' : v <= 6 ? '#E6CD73' : v <= 8 ? '#F3A06C' : '#E0564A';
