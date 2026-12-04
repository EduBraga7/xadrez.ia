/** Cores e medidas compartilhadas por todas as telas. */
export const C = {
  bg: '#1c1b19',
  card: '#2a2926',
  card2: '#363430',
  line: '#3d3b37',
  text: '#f2f2f0',
  muted: '#a09d98',
  green: '#81b64c',
  greenDark: '#5d8f33',
  blue: '#4a90d9',
  amber: '#f2b84b',
  red: '#e5645a',
};
export const R = { sm: 10, md: 14, lg: 20 };

/** Cores de fundo de botão (com texto branco ≥ 4.5:1, WCAG AA) e texto sobre o verde. */
export const BTN = { blue: '#2f74bd', red: '#c23b32', onGreen: '#1c1b19' };

/** Escala de espaçamento (múltiplos de 4). */
export const SP = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

/** Escala tipográfica: use estes estilos em vez de tamanhos soltos. */
export const T = {
  display: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '800' },
  heading: { fontSize: 17, fontWeight: '800' },
  body: { fontSize: 15, lineHeight: 22 },
  caption: { fontSize: 12, lineHeight: 16 },
} as const;
