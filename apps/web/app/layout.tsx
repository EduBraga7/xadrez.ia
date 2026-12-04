import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Xadrez IA: o treinador de xadrez que explica cada lance',
  description:
    'Jogue, treine e analise partidas com o Stockfish no celular e um coach de IA que explica o porquê de cada lance, em português.',
  openGraph: {
    title: 'Xadrez IA',
    description: 'Stockfish no celular e um coach de IA que explica cada lance em português.',
    images: ['/logo-tile.png'],
    locale: 'pt_BR',
    type: 'website',
  },
};

export const viewport: Viewport = { themeColor: '#1c1b19' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
