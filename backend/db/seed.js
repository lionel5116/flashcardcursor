require("dotenv").config();
const { pool } = require("./config");

const OWNER_CLERK_ID = "user_3G9bl3MOb9JtOZ91OdKGFQDD0pZ";

const DECKS = [
  {
    title: "Spanish from English",
    description: "Learn basic Spanish vocabulary from English",
    cards: [
      ["Dog", "Perro"],
      ["Cat", "Gato"],
      ["House", "Casa"],
      ["Water", "Agua"],
      ["Bread", "Pan"],
      ["Book", "Libro"],
      ["Friend", "Amigo"],
      ["Love", "Amor"],
      ["Sun", "Sol"],
      ["Moon", "Luna"],
      ["Table", "Mesa"],
      ["Chair", "Silla"],
      ["School", "Escuela"],
      ["Family", "Familia"],
      ["Good morning", "Buenos días"],
    ],
  },
  {
    title: "British History",
    description: "Questions and answers about key events in British history",
    cards: [
      ["When was the Battle of Hastings?", "1066"],
      ["Who was the first Tudor king?", "Henry VII"],
      ["In which year did the Great Fire of London occur?", "1666"],
      ["Who signed the Magna Carta in 1215?", "King John"],
      [
        "Which queen ruled during the defeat of the Spanish Armada?",
        "Elizabeth I",
      ],
      ["When did World War I end?", "1918"],
      [
        "Who was Prime Minister for most of World War II?",
        "Winston Churchill",
      ],
      ["In what year was the Act of Union with Scotland signed?", "1707"],
      ["Which king was executed in 1649?", "Charles I"],
      ["When did Roman rule in Britain effectively end?", "410 AD"],
      [
        "Which Hanoverian king reigned during the American Revolution?",
        "George III",
      ],
      [
        "In what year did (some) women in Britain first get the right to vote?",
        "1918",
      ],
      ["Which royal house ruled England from 1154 to 1216?", "Plantagenet"],
      ["When did the Battle of Britain take place?", "1940"],
      ["In what year did Queen Victoria's reign begin?", "1837"],
    ],
  },
];

async function seed() {
  for (const deck of DECKS) {
    await pool.query("DELETE FROM decks WHERE owner_clerk_id = $1 AND title = $2", [
      OWNER_CLERK_ID,
      deck.title,
    ]);

    const {
      rows: [{ id: deckId }],
    } = await pool.query(
      `INSERT INTO decks (owner_clerk_id, title, description)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [OWNER_CLERK_ID, deck.title, deck.description]
    );

    for (const [front, back] of deck.cards) {
      await pool.query(
        `INSERT INTO cards (deck_id, front, back) VALUES ($1, $2, $3)`,
        [deckId, front, back]
      );
    }

    console.log(`Seeded "${deck.title}" (${deck.cards.length} cards)`);
  }
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
