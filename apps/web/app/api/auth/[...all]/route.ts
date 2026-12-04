import { auth } from '@/lib/server/auth';

// Todas as rotas do Better Auth: /api/auth/sign-in/email, /sign-up/email, /token, /jwks, ...
export const runtime = 'nodejs';

const handler = (request: Request) => auth.handler(request);
export const GET = handler;
export const POST = handler;
