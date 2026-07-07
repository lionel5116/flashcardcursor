const { pool } = require("../db/config");
const { asyncHandler } = require("../helpers/asyncHandler");

async function findOwnedDeck(deckId, ownerClerkId) {
  const { rows } = await pool.query(
    "SELECT * FROM decks WHERE id = $1 AND owner_clerk_id = $2",
    [deckId, ownerClerkId]
  );
  return rows[0] ?? null;
}

const createDeck = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }

  const { rows } = await pool.query(
    `INSERT INTO decks (owner_clerk_id, title, description)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [req.userId, title, description ?? null]
  );
  res.status(201).json(rows[0]);
});

const listDecks = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT d.*, COUNT(c.id)::int AS card_count
     FROM decks d
     LEFT JOIN cards c ON c.deck_id = d.id
     WHERE d.owner_clerk_id = $1
     GROUP BY d.id
     ORDER BY d.created_at DESC`,
    [req.userId]
  );
  res.json(rows);
});

const getDeck = asyncHandler(async (req, res) => {
  const deck = await findOwnedDeck(req.params.deckId, req.userId);
  if (!deck) return res.status(404).json({ error: "Deck not found" });
  res.json(deck);
});

const updateDeck = asyncHandler(async (req, res) => {
  const deck = await findOwnedDeck(req.params.deckId, req.userId);
  if (!deck) return res.status(404).json({ error: "Deck not found" });

  const title = req.body.title ?? deck.title;
  const description = req.body.description ?? deck.description;

  const { rows } = await pool.query(
    `UPDATE decks SET title = $1, description = $2, updated_at = now()
     WHERE id = $3
     RETURNING *`,
    [title, description, deck.id]
  );
  res.json(rows[0]);
});

const deleteDeck = asyncHandler(async (req, res) => {
  const deck = await findOwnedDeck(req.params.deckId, req.userId);
  if (!deck) return res.status(404).json({ error: "Deck not found" });

  await pool.query("DELETE FROM decks WHERE id = $1", [deck.id]);
  res.status(204).send();
});

module.exports = {
  findOwnedDeck,
  createDeck,
  listDecks,
  getDeck,
  updateDeck,
  deleteDeck,
};
