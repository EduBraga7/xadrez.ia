import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // pg é nativo do Node: fica fora do bundle das rotas de API.
  serverExternalPackages: ['pg'],
  async rewrites() {
    return {
      // Login (/api/auth/*) e coach (/api/coach) são rotas do próprio site, em app/api.
      beforeFiles: [],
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
