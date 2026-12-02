(function () {
  'use strict';

  /* ---------- Language ----------
     Each language has its own address (/ and /en). Remember an explicit choice in a
     cookie so the automatic "English browsers get English" redirect on the home page
     (see vercel.json) never overrides it. */
  var langLinks = document.querySelectorAll('.lang a[data-lang]');
  for (var k = 0; k < langLinks.length; k++) {
    langLinks[k].addEventListener('click', function () {
      document.cookie = 'nb-lang=' + this.getAttribute('data-lang') + '; path=/; max-age=31536000; SameSite=Lax';
    });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('nav');
  if (!toggle || !menu) return;

  function closeMenu() {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  var links = menu.querySelectorAll('a');
  for (var m = 0; m < links.length; m++) links[m].addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', function () { if (window.innerWidth > 860) closeMenu(); });
})();
