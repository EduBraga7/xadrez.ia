-- xadrez.ia: esquema inicial (ver docs/banco-de-dados.md)
-- Usuários: Neon Auth (cria e mantém neon_auth.users_sync). profiles estende.
create table profiles (
  user_id        text primary key default auth.user_id(),            -- id do Neon Auth
  display_name   text,
  chesscom_user  text,
  created_at     timestamptz not null default now()
);

create table user_settings (
  user_id     text primary key default auth.user_id() references profiles(user_id) on delete cascade,
  theme       text not null default 'verde' check (theme in ('verde','madeira','azul','cinza')),
  coordinates boolean not null default true,
  vibration   boolean not null default true,
  updated_at  timestamptz not null default now()
);

create table user_stats (
  user_id         text primary key default auth.user_id() references profiles(user_id) on delete cascade,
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
  user_id  text default auth.user_id() references profiles(user_id) on delete cascade,
  day      date,
  lessons  int not null default 0,
  puzzles  int not null default 0,
  games    int not null default 0,
  primary key (user_id, day)               -- histórico, não só "hoje"
);

create table lesson_progress (
  user_id      text default auth.user_id() references profiles(user_id) on delete cascade,
  lesson_id    text,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table puzzle_progress (               -- repetição espaçada (Leitner)
  user_id    text default auth.user_id() references profiles(user_id) on delete cascade,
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
  user_id    text default auth.user_id() references profiles(user_id) on delete cascade,
  line_id    text,
  runs       int not null default 0,
  clean      int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, line_id)
);

create table games (
  user_id    text default auth.user_id() references profiles(user_id) on delete cascade,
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
  user_id    text default auth.user_id(),
  game_id    text,
  review     jsonb not null,                 -- GameReview inteiro
  accuracy_w real,                           -- extraídos para listar/ordenar sem abrir o jsonb
  accuracy_b real,
  created_at timestamptz not null default now(),
  primary key (user_id, game_id),
  foreign key (user_id, game_id) references games(user_id, id) on delete cascade
);

-- RLS: cada usuário só enxerga as próprias linhas
alter table profiles enable row level security;
create policy profiles_own on profiles for all to authenticated using (user_id = auth.user_id()) with check (user_id = auth.user_id());
alter table user_settings enable row level security;
create policy user_settings_own on user_settings for all to authenticated using (user_id = auth.user_id()) with check (user_id = auth.user_id());
alter table user_stats enable row level security;
create policy user_stats_own on user_stats for all to authenticated using (user_id = auth.user_id()) with check (user_id = auth.user_id());
alter table daily_activity enable row level security;
create policy daily_activity_own on daily_activity for all to authenticated using (user_id = auth.user_id()) with check (user_id = auth.user_id());
alter table lesson_progress enable row level security;
create policy lesson_progress_own on lesson_progress for all to authenticated using (user_id = auth.user_id()) with check (user_id = auth.user_id());
alter table puzzle_progress enable row level security;
create policy puzzle_progress_own on puzzle_progress for all to authenticated using (user_id = auth.user_id()) with check (user_id = auth.user_id());
alter table opening_progress enable row level security;
create policy opening_progress_own on opening_progress for all to authenticated using (user_id = auth.user_id()) with check (user_id = auth.user_id());
alter table games enable row level security;
create policy games_own on games for all to authenticated using (user_id = auth.user_id()) with check (user_id = auth.user_id());
alter table game_reviews enable row level security;
create policy game_reviews_own on game_reviews for all to authenticated using (user_id = auth.user_id()) with check (user_id = auth.user_id());
