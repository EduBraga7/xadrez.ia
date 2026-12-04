import { BOARD_THEMES, DEFAULT_SETTINGS, VIBRATION, sanitizeSettings } from './settings';

test('sanitizeSettings usa o padrão para dados ausentes ou inválidos', () => {
  expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  expect(sanitizeSettings({ theme: 'roxo', coordinates: 'sim', vibration: 1 })).toEqual(DEFAULT_SETTINGS);
  expect(sanitizeSettings({ theme: 'madeira', coordinates: false, vibration: false })).toEqual({ theme: 'madeira', coordinates: false, vibration: false });
  expect(sanitizeSettings({ theme: 'azul' })).toEqual({ ...DEFAULT_SETTINGS, theme: 'azul' });
});

test('temas têm cores claras e escuras diferentes; vibrações têm padrão válido', () => {
  for (const t of Object.values(BOARD_THEMES)) {
    expect(t.light).toMatch(/^#[0-9A-F]{6}$/i);
    expect(t.dark).toMatch(/^#[0-9A-F]{6}$/i);
    expect(t.light).not.toBe(t.dark);
  }
  for (const p of Object.values(VIBRATION)) expect(p.every((n) => n >= 0)).toBe(true);
});
