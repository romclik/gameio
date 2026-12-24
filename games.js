// type: "solo" (1 player) or "party" (more players; playable alone once bots exist)
// players: "1", "2", "3", "4" or "1-4". Use small covers (SVG, or WebP about 400px wide).
// Each game's code lives in games/<id>/game.js and is added to index.html.
const GAMES = [
  {
    id: "snake", name: "Snake", type: "solo", players: ["1"], img: "games/snake/cover.svg",
    colors: { bg: "#dcfce7", line: "#22c55e", text: "#14532d", accent: "#16a34a" },
    howto: [
      "Swipe in any direction to start moving.",
      "Swipe up, down, left or right to turn. You can’t turn straight back.",
      "Eat apples. Each one gives you a point and makes you longer.",
      "Don’t hit the walls or your own body.",
      "Harder difficulties have a smaller board."
    ],
    options: [{ key: "difficulty", label: "Difficulty", values: ["Easy", "Medium", "Hard"], default: "Medium" }]
  }
];
