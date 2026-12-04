import type { NextConfig } from 'next';

/** API de login (apps/api). O site repassa /api/auth/* para ela, então o cookie de sessão é do próprio site. */
const AUTH_API = process.env.AUTH_API_URL ?? 'https://xadrez-ia-api.vercel.app';

const config: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/api/auth/:path*', destination: `${AUTH_API}/api/auth/:path*` },
        { source: '/api/coach', destination: `${AUTH_API}/api/coach` },
      ],
      afterFiles: [],
      // O jogo (Expo web, saída "single") é um SPA: rotas que não são arquivos caem no index.html.
      fallback: [
        { source: '/jogar', destination: '/jogar/index.html' },
        { source: '/jogar/:path*', destination: '/jogar/index.html' },
      ],
    };
  },
};

export default config;
