const express = require("express");
const cardsController = require("../controllers/cardsController");
const { requireUserId } = require("../helpers/requireUserId");

const router = express.Router();

router.use(requireUserId);

router.get("/:cardId", cardsController.getCard);
router.patch("/:cardId", cardsController.updateCard);
router.delete("/:cardId", cardsController.deleteCard);

module.exports = router;
