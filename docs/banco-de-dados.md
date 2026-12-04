# Banco de dados (Neon Postgres): plano

Objetivo: app mobile e site usando o mesmo banco, com login. O AsyncStorage continua como cache offline,
e a nuvem passa a ser a fonte da verdade.

## 1. Levantamento: o que o app guarda hoje (AsyncStorage)

| Chave | Onde | Conteúdo | Vai para o banco? |
|---|---|---|---|
| `xadrez.progress.v1` | `src/progress/` | `lessonsDone[]`, `puzzles{id: box, due, attempts, solved}`, `streak`, `bestStreak`, `daily{day, lessons, puzzles, games}` | Sim: `lesson_progress`, `puzzle_progress`, `user_stats`, `daily_activity` |
| `xadrez.games.v1` | `src/analysis/storage.ts` | até 200 `GameInfo` (id, white, black, result, date, plies, pgn, source, mine, savedAt) | Sim: `games` |
| `xadrez.review.v1.<id>` | `src/analysis/storage.ts` | `GameReview` (lances, precisão, contagens, tags) | Sim: `game_reviews` (jsonb), pode ser refeita |
| `xadrez.openings.v1` | `src/openings/trainer.ts` | `{lineId: {runs, clean}}` | Sim: `opening_progress` |
| `xadrez.settings.v1` | `src/settings/` | `theme`, `coordinates`, `vibration` | Sim: `user_settings` |
| `xadrez.chesscom.user` | `src/analysis/storage.ts` | usuário do Chess.com | Sim: coluna em `profiles` |
| `xadrez.adaptive.v1` | `src/engine/adaptive.ts` | rating do bot adaptativo, jogos/V/E/D | Sim: `user_stats` |
| `xadrez.coach.config.v1` | `src/coach/client.ts` | URL/token do coach, chave do Gemini | **Não.** O segredo vai para o servidor (variável de ambiente) |

Os "meus erros" (`MistakeItem`) são derivados das análises, então não precisam de tabela própria.
O progresso de puzzle deles já usa o id `err:<partida>:<lance>`.

Conteúdo estático (lições, puzzles, aberturas) continua no código do app/pacote compartilhado, não no banco.

## 2. Esquema proposto

```sql
-- Usuários: Neon Auth (cria e mantém neon_auth.users_sync). profiles estende.
create table profiles (
  user_id        text primary key,            -- id do Neon Auth
  display_name   text,
  chesscom_user  text,
  created_at     timestamptz not null default now()
);

create table user_settings (
  user_id     text primary key references profiles(user_id) on delete cascade,
  theme       text not null default 'verde' check (theme in ('verde','madeira','azul','cinza')),
  coordinates boolean not null default true,
  vibration   boolean not null default true,
  updated_at  timestamptz not null default now()
);

create table user_stats (
  user_id         text primary key references profiles(user_id) on delete cascade,
  streak_count    int not null default 0,
  streak_last_day date,
  best_streak     int not null default 0,
  bot_rating      int not null default 800,
  bot_games       int not null default 0,
  bot_wins        int not null default 0,
  bot_draws       int not null default 0,
  bot_losses      int not null default 0,
  updated_at      timestamptz not null default now()
);

create table daily_activity (
  user_id  text references profiles(user_id) on delete cascade,
  day      date,
  lessons  int not null default 0,
  puzzles  int not null default 0,
  games    int not null default 0,
  primary key (user_id, day)               -- histórico, não só "hoje"
);

create table lesson_progress (
  user_id      text references profiles(user_id) on delete cascade,
  lesson_id    text,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table puzzle_progress (               -- repetição espaçada (Leitner)
  user_id    text references profiles(user_id) on delete cascade,
  puzzle_id  text,                           -- id do puzzle ou 'err:<partida>:<lance>'
  box        int not null,
  due        date not null,
  attempts   int not null default 0,
  solved     int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, puzzle_id)
);
create index on puzzle_progress (user_id, due);

create table opening_progress (
  user_id    text references profiles(user_id) on delete cascade,
  line_id    text,
  runs       int not null default 0,
  clean      int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, line_id)
);

create table games (
  user_id    text references profiles(user_id) on delete cascade,
  id         text,                           -- mesmo id gerado no app
  white      text not null,
  black      text not null,
  result     text not null check (result in ('1-0','0-1','1/2-1/2','*')),
  played_on  text,                           -- data do PGN (pode ser parcial, ex. "2024.??.??")
  plies      int not null,
  pgn        text not null,
  source     text not null default 'imported' check (source in ('played','imported')),
  my_color   char(1) check (my_color in ('w','b')),
  saved_at   timestamptz not null default now(),
  deleted_at timestamptz,                    -- exclusão lógica, para sincronizar
  primary key (user_id, id)
);
create index on games (user_id, saved_at desc);

create table game_reviews (
  user_id    text,
  game_id    text,
  review     jsonb not null,                 -- GameReview inteiro
  accuracy_w real,                           -- extraídos para listar/ordenar sem abrir o jsonb
  accuracy_b real,
  created_at timestamptz not null default now(),
  primary key (user_id, game_id),
  foreign key (user_id, game_id) references games(user_id, id) on delete cascade
);
```

### Decisões
- **Chaves por usuário em tudo** (`user_id` em todas as PKs): isola os dados e facilita o RLS.
- **RLS (Row Level Security)** com a Data API do Neon: cada tabela recebe a política
  `user_id = auth.user_id()`. O site e o app podem consultar direto, sem um backend próprio para o CRUD.
- **Sincronização simples:** `updated_at` e `deleted_at`. O app manda o que mudou desde a última sincronização,
  e vence o `updated_at` mais recente. Para contadores (puzzles, aberturas), o certo é somar
  (ou usar o máximo), não sobrescrever.
- **Coach/Gemini:** por enquanto continua no app (chave no aparelho). O servidor do coach foi removido em 04/12/2026.
- **Migração do aparelho:** no primeiro login, os dados atuais do AsyncStorage (o mesmo formato do backup)
  são enviados para a conta.

## 3. Ambiente criado (04/12/2026)
- Projeto Neon `xadrez-ia` (id `dark-credit-89670978`), região São Paulo (aws-sa-east-1), Postgres 18, branch `main`.
- Neon Auth (Better Auth): `https://ep-solitary-paper-b6r7n2tw.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth`
- Data API (REST): `https://ep-solitary-paper-b6r7n2tw.apirest.c-2.sa-east-1.aws.neon.tech/neondb/rest/v1`
- Migração aplicada: `db/migrations/0001_init.sql` (9 tabelas, todas com RLS). Em `user_id`, o padrão é `auth.user_id()`.

## 4. Login: Better Auth no site (decisão de 04/12/2026)
O Neon Auth ainda não suporta apps React Native (usa cookies HTTP-only do navegador). Por isso o login roda
nas rotas de API do próprio site (`apps/web/app/api`, projeto `xadrez-ia-web` na Vercel) com Better Auth.
Até 04/12/2026 ficava num projeto separado (`apps/api`, `xadrez-ia-api`):
- Usuários e sessões ficam no Neon, no esquema `better_auth` (fora do `public` exposto pela Data API).
- Rotas em `/api/auth/*`. O app usa `@better-auth/expo` e guarda a sessão no SecureStore.
- O app pega um JWT (ES256, 1 h, `aud = xadrez-ia`) em `/api/auth/token` e chama a Data API com ele.
- A Data API valida pelo JWKS `https://xadrez-ia-web.vercel.app/api/auth/jwks`, e o RLS usa o `sub`.
  O JWKS antigo (`xadrez-ia-api`) continua cadastrado no Neon até o projeto antigo ser apagado; as chaves são as mesmas.
- O Neon Auth provisionado antes não é usado.

## 5. Próximos passos
1. Reorganizar em monorepo (`apps/mobile`, `apps/web`, `packages/shared` com os tipos).
4. Login e sincronização no app. Depois, o site.
