const express = require("express");
const decksController = require("../controllers/decksController");
const cardsController = require("../controllers/cardsController");
const { requireUserId } = require("../helpers/requireUserId");

const router = express.Router();

router.use(requireUserId);

router.post("/", decksController.createDeck);
router.get("/", decksController.listDecks);
router.get("/:deckId", decksController.getDeck);
router.patch("/:deckId", decksController.updateDeck);
router.delete("/:deckId", decksController.deleteDeck);

router.post("/:deckId/cards", cardsController.createCard);
router.get("/:deckId/cards", cardsController.listCards);

module.exports = router;
