// type: "solo" (1 player) or "party" (more players; playable alone once bots exist)
// players: "1", "2", "3", "4" or "1-4". Use small covers (SVG, or WebP about 400px wide).
// Each game's code lives in games/<id>/game.js and is added to index.html.
const GAMES = [
  {
    id: "snake", name: "Snake", type: "solo", players: ["1"], img: "games/snake/cover.svg",
    colors: { bg: "#dcfce7", line: "#22c55e", text: "#14532d", accent: "#16a34a" },
    options: [{ key: "difficulty", label: "Difficulty", values: ["Easy", "Medium", "Hard"], default: "Medium" }]
  }
];
