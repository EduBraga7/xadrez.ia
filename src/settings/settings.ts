export type ThemeId = 'verde' | 'madeira' | 'azul' | 'cinza';

export const BOARD_THEMES: Record<ThemeId, { label: string; light: string; dark: string }> = {
  verde: { label: 'Verde', light: '#EBECD0', dark: '#739552' },
  madeira: { label: 'Madeira', light: '#F0D9B5', dark: '#B58863' },
  azul: { label: 'Azul', light: '#DEE3E6', dark: '#8CA2AD' },
  cinza: { label: 'Cinza', light: '#E4E4E4', dark: '#8A8A8A' },
};

export type Settings = {
  theme: ThemeId;
  coordinates: boolean;
  vibration: boolean;
};

export const DEFAULT_SETTINGS: Settings = { theme: 'verde', coordinates: true, vibration: true };

/** Lê configurações salvas, ignorando campos inválidos (dados antigos ou corrompidos). */
export function sanitizeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    theme: typeof r.theme === 'string' && r.theme in BOARD_THEMES ? (r.theme as ThemeId) : DEFAULT_SETTINGS.theme,
    coordinates: typeof r.coordinates === 'boolean' ? r.coordinates : DEFAULT_SETTINGS.coordinates,
    vibration: typeof r.vibration === 'boolean' ? r.vibration : DEFAULT_SETTINGS.vibration,
  };
}

export type FeedbackKind = 'move' | 'capture' | 'check' | 'end' | 'wrong' | 'right';

/** Padrões de vibração em ms ([espera, vibra, espera, vibra...]). */
export const VIBRATION: Record<FeedbackKind, number[]> = {
  move: [0, 12],
  capture: [0, 28],
  check: [0, 35, 50, 35],
  end: [0, 70, 70, 140],
  wrong: [0, 45, 60, 45],
  right: [0, 25, 40, 25],
};
