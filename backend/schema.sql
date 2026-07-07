-- FlashCardCursorDB schema
-- Auth is handled by Clerk, so there is no local users table. Decks are
-- scoped to a user via `owner_clerk_id`, the Clerk user ID string.

CREATE TABLE IF NOT EXISTS decks (
  id SERIAL PRIMARY KEY,
  owner_clerk_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_decks_owner_clerk_id ON decks (owner_clerk_id);

-- e.g. deck "Spanish from English" -> card front "Dog", back "perro"
-- e.g. deck "British History" -> card front "When was the Battle of Hastings?", back "1066"
CREATE TABLE IF NOT EXISTS cards (
  id SERIAL PRIMARY KEY,
  deck_id INTEGER NOT NULL REFERENCES decks (id) ON DELETE CASCADE,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cards_deck_id ON cards (deck_id);
