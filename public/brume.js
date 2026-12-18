// Active les styles de l'éditeur (classe « brume » sur <html>, repère des pages du site).
(function () {
  "use strict";
  var html = document.documentElement;
  html.classList.add("brume");
  document.addEventListener("DOMContentLoaded", function () {
    if (document.body.classList.contains("site")) html.classList.add("site-page");
  });
})();
