// type: "solo" (1 player) or "party" (more players; playable alone once bots exist)
// players: "1", "2", "3", "4" or "1-4". Use small covers (SVG, or WebP about 400px wide).
// Each game's code lives in games/<id>/game.js and is added to index.html.
const GAMES = [
  {
    id: "snake", name: "Snake", type: "solo", players: ["1"], img: "games/snake/cover.svg",
    colors: { bg: "#dcfce7", line: "#22c55e", text: "#14532d", accent: "#16a34a" },
    howto: [
      { title: "Start", text: "Swipe in any direction to get moving.", video: "games/snake/start.mp4" },
      { title: "Turn", text: "Swipe up, down, left or right. You can’t turn straight back.", video: "games/snake/turn.mp4" },
      { title: "Eat", text: "Every apple gives you a point and makes you longer.", video: "games/snake/eat.mp4" },
      { title: "Stay alive", text: "Don’t hit the walls or your own body.", video: "games/snake/crash.mp4" },
      { title: "Difficulty", text: "Easy, Medium, Hard: the harder it is, the smaller the board.", video: "games/snake/boards.mp4" }
    ],
    options: [{ key: "difficulty", label: "Difficulty", values: ["Easy", "Medium", "Hard"], default: "Medium" }]
  }
];
