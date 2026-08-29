-- ============================================================================
-- Date Rate — bulk options seed
-- ----------------------------------------------------------------------------
-- Inserts MANY date-type options (each with pt-BR / en / it translations) and
-- a LOT of availability slots (every 30 min from 12:00 to 20:00, several days)
-- for a single invitation.
--
-- HOW TO USE
--   1. Change the slug below (every occurrence of 'convite-full-x9y8z7').
--   2. Run it:
--        turso db shell <your-db> < scripts/seed-options.sql
--      or paste it into `npm run db:studio` (SQL runner), or:
--        sqlite3 local.db < scripts/seed-options.sql   # for local file DBs
--
-- Re-runnable: it upserts the invitation and clears this invitation's existing
-- options/slots first, so running twice won't create duplicates.
-- Tweak the date range / granularity in the LAST statement (see comments there).
-- ============================================================================

-- 1) Make sure the invitation exists (no-op if the slug is already there) --------
INSERT INTO invitations (slug, recipient_name, locale, status, is_active)
VALUES ('convite-full-x9y8z7', 'Ana', 'pt-BR', 'pending', 1)
ON CONFLICT(slug) DO NOTHING;

-- 2) Clean slate for THIS invitation's options + slots --------------------------
DELETE FROM availability_slots
WHERE invitation_id = (SELECT id FROM invitations WHERE slug = 'convite-full-x9y8z7');

DELETE FROM date_types
WHERE invitation_id = (SELECT id FROM invitations WHERE slug = 'convite-full-x9y8z7');
-- (date_type_translations rows are removed automatically via ON DELETE CASCADE)

-- 3) Insert the date-type options (base text = pt-BR) ---------------------------
INSERT INTO date_types (invitation_id, title, description, emoji, sort_order)
WITH opts(so, title, description, emoji) AS (
  VALUES
  (1,  'Restaurante',  'Um jantar tranquilo, comida boa e tempo para conversar.', '🍝'),
  (2,  'Samba',        'Música, alguma coisa para beber e talvez descobrir se sabemos dançar.', '🎶'),
  (3,  'Prainha',      'Praia, pôr do sol e alguma coisa para comer.', '🏖️'),
  (4,  'Em casa',      'Comida, filme, conversa e zero necessidade de enfrentar trânsito.', '🏠'),
  (5,  'Cinema',       'Um filme na telona e pipoca na medida certa.', '🎬'),
  (6,  'Café',         'Um café gostoso, algo doce e conversa sem pressa.', '☕'),
  (7,  'Bar de vinho', 'Uma taça de vinho e um brinde ao acaso.', '🍷'),
  (8,  'Show ao vivo', 'Música ao vivo e aquela energia de plateia.', '🎤'),
  (9,  'Parque',       'Um passeio ao ar livre, sol e tempo bom.', '🌳'),
  (10, 'Museu',        'Arte, história e uma desculpa pra andar de mãos dadas.', '🖼️'),
  (11, 'Trilha',       'Uma caminhada, natureza e uma vista no final.', '🥾'),
  (12, 'Sorveteria',   'Sorvete, calçada e conversa fiada.', '🍦')
)
SELECT
  (SELECT id FROM invitations WHERE slug = 'convite-full-x9y8z7'),
  title, description, emoji, so
FROM opts;

-- 4) Insert translations (pt-BR / en / it) keyed by sort_order ------------------
INSERT INTO date_type_translations (date_type_id, locale, title, description)
WITH tr(so, locale, title, description) AS (
  VALUES
  -- 1 Restaurante
  (1,  'pt-BR', 'Restaurante',  'Um jantar tranquilo, comida boa e tempo para conversar.'),
  (1,  'en',    'Restaurant',   'A relaxed dinner, good food and time to talk.'),
  (1,  'it',    'Ristorante',   'Una cena tranquilla, buon cibo e tempo per parlare.'),
  -- 2 Samba
  (2,  'pt-BR', 'Samba',        'Música, alguma coisa para beber e talvez descobrir se sabemos dançar.'),
  (2,  'en',    'Samba',        'Music, something to drink and maybe finding out if we can dance.'),
  (2,  'it',    'Samba',        'Musica, qualcosa da bere e magari scoprire se sappiamo ballare.'),
  -- 3 Prainha
  (3,  'pt-BR', 'Prainha',      'Praia, pôr do sol e alguma coisa para comer.'),
  (3,  'en',    'Beach',        'Beach, sunset and something to eat.'),
  (3,  'it',    'Spiaggia',     'Spiaggia, tramonto e qualcosa da mangiare.'),
  -- 4 Em casa
  (4,  'pt-BR', 'Em casa',      'Comida, filme, conversa e zero necessidade de enfrentar trânsito.'),
  (4,  'en',    'At home',      'Food, a movie, conversation and zero traffic to deal with.'),
  (4,  'it',    'A casa',       'Cibo, un film, chiacchiere e zero traffico da affrontare.'),
  -- 5 Cinema
  (5,  'pt-BR', 'Cinema',       'Um filme na telona e pipoca na medida certa.'),
  (5,  'en',    'Cinema',       'A film on the big screen and just the right popcorn.'),
  (5,  'it',    'Cinema',       'Un film sul grande schermo e popcorn quanto basta.'),
  -- 6 Café
  (6,  'pt-BR', 'Café',         'Um café gostoso, algo doce e conversa sem pressa.'),
  (6,  'en',    'Coffee',       'Nice coffee, something sweet and unhurried talk.'),
  (6,  'it',    'Caffè',        'Un buon caffè, qualcosa di dolce e chiacchiere senza fretta.'),
  -- 7 Bar de vinho
  (7,  'pt-BR', 'Bar de vinho', 'Uma taça de vinho e um brinde ao acaso.'),
  (7,  'en',    'Wine bar',     'A glass of wine and a toast to chance.'),
  (7,  'it',    'Enoteca',      'Un bicchiere di vino e un brindisi al caso.'),
  -- 8 Show ao vivo
  (8,  'pt-BR', 'Show ao vivo', 'Música ao vivo e aquela energia de plateia.'),
  (8,  'en',    'Live show',    'Live music and that crowd energy.'),
  (8,  'it',    'Concerto',     'Musica dal vivo e quell''energia da folla.'),
  -- 9 Parque
  (9,  'pt-BR', 'Parque',       'Um passeio ao ar livre, sol e tempo bom.'),
  (9,  'en',    'Park',         'An outdoor stroll, sun and good weather.'),
  (9,  'it',    'Parco',        'Una passeggiata all''aperto, sole e bel tempo.'),
  -- 10 Museu
  (10, 'pt-BR', 'Museu',        'Arte, história e uma desculpa pra andar de mãos dadas.'),
  (10, 'en',    'Museum',       'Art, history and an excuse to hold hands.'),
  (10, 'it',    'Museo',        'Arte, storia e una scusa per tenersi per mano.'),
  -- 11 Trilha
  (11, 'pt-BR', 'Trilha',       'Uma caminhada, natureza e uma vista no final.'),
  (11, 'en',    'Hike',         'A walk, nature and a view at the end.'),
  (11, 'it',    'Escursione',   'Una camminata, natura e una vista alla fine.'),
  -- 12 Sorveteria
  (12, 'pt-BR', 'Sorveteria',   'Sorvete, calçada e conversa fiada.'),
  (12, 'en',    'Ice cream',    'Ice cream, a stroll and easy chatter.'),
  (12, 'it',    'Gelateria',    'Gelato, due passi e chiacchiere leggere.')
)
SELECT dt.id, tr.locale, tr.title, tr.description
FROM tr
JOIN date_types dt
  ON dt.invitation_id = (SELECT id FROM invitations WHERE slug = 'convite-full-x9y8z7')
 AND dt.sort_order = tr.so;

-- 5) Insert LOTS of availability slots -----------------------------------------
--    Every 30 minutes from 12:00 to 20:00, for each day in the range.
--    To change: edit the day range ('2026-09-04' .. '2026-09-08') and/or the
--    step '+30' (use 60 for hourly) and the bounds 12*60 / 20*60.
INSERT INTO availability_slots (invitation_id, date, start_time, sort_order)
WITH RECURSIVE
  days(d) AS (
    SELECT '2026-09-04'
    UNION ALL
    SELECT date(d, '+1 day') FROM days WHERE d < '2026-09-08'
  ),
  mins(m) AS (
    SELECT 12 * 60            -- 12:00
    UNION ALL
    SELECT m + 30 FROM mins WHERE m + 30 <= 20 * 60   -- ...up to 20:00
  )
SELECT
  (SELECT id FROM invitations WHERE slug = 'convite-full-x9y8z7'),
  days.d,
  printf('%02d:%02d', mins.m / 60, mins.m % 60),
  (mins.m - 12 * 60) / 30
FROM days, mins
ORDER BY days.d, mins.m;

-- Done. Open the invitation at /invite/convite-full-x9y8z7
