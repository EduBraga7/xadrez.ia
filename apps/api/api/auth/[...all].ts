import { auth } from '../../src/auth.js';

// Todas as rotas do Better Auth: /api/auth/sign-in/email, /sign-up/email, /token, /jwks, ...
const handler = (request: Request) => auth.handler(request);

export const GET = handler;
export const POST = handler;
