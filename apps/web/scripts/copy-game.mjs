// Copia a versão web do app (apps/mobile → expo export) para public/jogar, servida pelo Next.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, '..', '..', 'mobile', 'dist-web');
const dest = path.join(here, '..', 'public', 'jogar');
if (!fs.existsSync(path.join(src, 'index.html'))) throw new Error(`Exportação web não encontrada em ${src}`);
fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true });
console.log('Jogo web copiado para', path.relative(process.cwd(), dest));
