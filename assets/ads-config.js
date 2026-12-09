/* ==================================================================
   GAMENOVA WEBSITE ADS: THE ONLY FILE TO CHANGE WHEN ADS ARE ADDED.

   Right now ads are OFF. While "enabled" is false, or "client" is
   empty, the website shows no adverts, loads nothing from any ad
   company, and the ad places on the pages stay hidden and take no
   space.

   To turn website ads on later (only after the ad network has
   approved this website):
     1. set enabled to true
     2. put the publisher id in client   (AdSense looks like "ca-pub-1234567890123456")
     3. put each ad unit id in slots     (leave "" for a place you do not want)

   This is for adverts on the WEBSITE. Adverts inside the games
   (AdMob) are separate and are not controlled from here.
   ================================================================== */
window.GN_ADS = {
  enabled: false,
  network: "adsense",
  client: "",
  slots: {
    "home-top": "",        /* home page, under the hero */
    "home-bottom": "",     /* home page, above the footer */
    "game-top": "",        /* game page, under the hero */
    "game-bottom": "",     /* game page, above the footer */
    "download-top": "",    /* download page, top of the page */
    "download-bottom": ""  /* download page, below all the content */
  }
};
