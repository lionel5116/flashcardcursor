const { pool } = require("../db/config");
const { asyncHandler } = require("../helpers/asyncHandler");
const { findOwnedDeck } = require("./decksController");

async function findOwnedCard(cardId, ownerClerkId) {
  const { rows } = await pool.query(
    `SELECT c.* FROM cards c
     JOIN decks d ON d.id = c.deck_id
     WHERE c.id = $1 AND d.owner_clerk_id = $2`,
    [cardId, ownerClerkId]
  );
  return rows[0] ?? null;
}

const createCard = asyncHandler(async (req, res) => {
  const deck = await findOwnedDeck(req.params.deckId, req.userId);
  if (!deck) return res.status(404).json({ error: "Deck not found" });

  const { front, back } = req.body;
  if (!front || !back) {
    return res.status(400).json({ error: "front and back are required" });
  }

  const { rows } = await pool.query(
    `INSERT INTO cards (deck_id, front, back)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [deck.id, front, back]
  );
  res.status(201).json(rows[0]);
});

const listCards = asyncHandler(async (req, res) => {
  const deck = await findOwnedDeck(req.params.deckId, req.userId);
  if (!deck) return res.status(404).json({ error: "Deck not found" });

  const { rows } = await pool.query(
    "SELECT * FROM cards WHERE deck_id = $1 ORDER BY created_at ASC",
    [deck.id]
  );
  res.json(rows);
});

const getCard = asyncHandler(async (req, res) => {
  const card = await findOwnedCard(req.params.cardId, req.userId);
  if (!card) return res.status(404).json({ error: "Card not found" });
  res.json(card);
});

const updateCard = asyncHandler(async (req, res) => {
  const card = await findOwnedCard(req.params.cardId, req.userId);
  if (!card) return res.status(404).json({ error: "Card not found" });

  const front = req.body.front ?? card.front;
  const back = req.body.back ?? card.back;

  const { rows } = await pool.query(
    `UPDATE cards SET front = $1, back = $2, updated_at = now()
     WHERE id = $3
     RETURNING *`,
    [front, back, card.id]
  );
  res.json(rows[0]);
});

const deleteCard = asyncHandler(async (req, res) => {
  const card = await findOwnedCard(req.params.cardId, req.userId);
  if (!card) return res.status(404).json({ error: "Card not found" });

  await pool.query("DELETE FROM cards WHERE id = $1", [card.id]);
  res.status(204).send();
});

module.exports = { createCard, listCards, getCard, updateCard, deleteCard };
