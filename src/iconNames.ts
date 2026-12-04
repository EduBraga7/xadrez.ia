/** Nomes dos ícones de interface (arquivos em assets/icons). */
export const ICON_NAMES = [
  'alert', 'bolt', 'book', 'bulb', 'cap', 'check', 'chevron', 'circle', 'clock', 'compass', 'door', 'flag', 'flame', 'flip',
  'first', 'folder', 'last', 'next', 'pause', 'play', 'plus', 'prev', 'share', 'trash', 'sliders', 'spark', 'star', 'target', 'trophy', 'undo', 'users',
] as const;
export type IconName = (typeof ICON_NAMES)[number];
