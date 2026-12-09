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
  }
];
