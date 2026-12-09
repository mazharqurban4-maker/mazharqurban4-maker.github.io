/* ============================================================
   LIST OF GAMES AND APPS SHOWN ON THE HOME PAGE.
   To add a new one: copy one { ... } block, change the values,
   put a comma between blocks. See ADD-A-GAME.txt for the steps.
   Only list things that really exist. No fake numbers.
   ============================================================ */
window.GAMES = [
  {
    name: "Bantay Sort",
    kind: "Puzzle game · Android",
    icon: "img/icon-192.png",
    shots: ["img/shot-play.jpg", "img/shot-home.jpg", "img/shot-spin.jpg"],
    text: "A calm colour marble puzzle. Move the marbles until every tube holds one colour. Four modes, a daily challenge and a lucky spin. Works offline.",
    page: "bantay-sort.html",              // the game's own page
    download: "downloads/BantaySort-v1.0.apk", // leave "" if there is no file yet
    downloadLabel: "Download APK · 5.3 MB",
    play: "play/index.html"                // leave "" if it cannot be played in a browser
  },
  {
    name: "Ludo Yaari",
    kind: "Board game · Android",
    icon: "img/ludo-icon-192.png",
    shots: ["img/ludo-shot-match.jpg", "img/ludo-shot-team.jpg", "img/ludo-shot-win.jpg"],
    text: "Classic Ludo against the computer or with 2 to 4 friends on one phone. Classic, Quick and Team 2 v 2 modes. Works offline. No online play.",
    page: "ludo-yaari.html",
    download: "downloads/LudoYaari-v1.3.apk",
    downloadLabel: "Download APK · 5.4 MB",
    play: ""
  }
];
