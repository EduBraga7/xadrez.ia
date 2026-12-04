import { Platform, useWindowDimensions } from 'react-native';

/** Na web, telas de lista ficam numa coluna central; jogo e menu usam a largura de computador. */
export const WEB_MAX_WIDTH = 1240;
export const WEB_COLUMN_WIDTH = 720;
/** A partir desta largura (na web) o app usa o layout de computador: colunas lado a lado. */
export const WIDE_BREAKPOINT = 960;

/** Largura útil do app (a da tela no celular; limitada na web) e se está no layout largo. */
export function useAppWidth() {
  const { width, height } = useWindowDimensions();
  const web = Platform.OS === 'web';
  return { width: web ? Math.min(width, WEB_MAX_WIDTH) : width, height, wide: web && width >= WIDE_BREAKPOINT };
}
