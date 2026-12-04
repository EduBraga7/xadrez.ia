import { Platform, useWindowDimensions } from 'react-native';

/** Largura máxima do app no navegador: em telas grandes ele fica centralizado, com cara de celular. */
export const WEB_MAX_WIDTH = 560;

/** Largura útil do app (a da tela no celular; limitada a WEB_MAX_WIDTH na web). */
export function useAppWidth() {
  const { width, height } = useWindowDimensions();
  return { width: Platform.OS === 'web' ? Math.min(width, WEB_MAX_WIDTH) : width, height };
}
