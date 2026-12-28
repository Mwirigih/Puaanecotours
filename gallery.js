// Gallery animation: a fading slideshow on top, and grid tiles that trade photos.
// Photos come from the <figure> list in gallery.html, so adding a figure there is still all it takes.
(function () {
  var gal = document.querySelector('.gal');
  if (!gal) return;

  var SLIDE_MS = 5000; // time each large photo stays
  var SWAP_MS = 2500;  // time between tile swaps
  var FADE_MS = 700;   // must match the CSS transition

  var photos = [].map.call(gal.querySelectorAll('img'), function (img) {
    return { src: img.getAttribute('src'), alt: img.alt };
  });
  if (photos.length < 2) return;

  var show = document.createElement('div');
  show.className = 'show';
  show.innerHTML = '<img class="on" alt=""><img alt=""><button type="button"></button>';
  gal.parentNode.insertBefore(show, gal);
  gal.classList.add('live');

  var layers = show.querySelectorAll('img');
  var button = show.querySelector('button');
  var front = 0, index = 0, busy = false, lastTile = null;
  var paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  layers[0].src = photos[0].src;
  layers[0].alt = photos[0].alt;

  function load(src, done) {
    var img = new Image();
    img.onload = function () { done(false); };
    img.onerror = function () { done(true); };
    img.src = src;
  }

  function nextSlide() {
    if (paused || document.hidden || busy) return;
    busy = true;
    index = (index + 1) % photos.length;
    var photo = photos[index];
    load(photo.src, function (failed) {
      busy = false;
      if (failed) return;
      var back = 1 - front;
      layers[back].src = photo.src;
      layers[back].alt = photo.alt;
      layers[back].classList.add('on');
      layers[front].classList.remove('on');
      layers[front].alt = '';
      front = back;
    });
  }

  function onScreen(el) {
    var box = el.getBoundingClientRect();
    return box.bottom > 0 && box.top < window.innerHeight;
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  // Two tiles trade places, so every photo stays in the grid exactly once.
  function swapTiles() {
    if (paused || document.hidden) return;
    var all = [].filter.call(gal.querySelectorAll('img'), function (i) { return i !== lastTile; });
    var seen = all.filter(onScreen);
    if (!seen.length || all.length < 2) return;
    var a = pick(seen);
    var b = pick(all.filter(function (i) { return i !== a; }));
    lastTile = a;
    var aPhoto = { src: a.getAttribute('src'), alt: a.alt };
    var bPhoto = { src: b.getAttribute('src'), alt: b.alt };
    load(bPhoto.src, function (failed) {
      if (failed) return;
      a.classList.add('fade');
      b.classList.add('fade');
      setTimeout(function () {
        a.src = bPhoto.src; a.alt = bPhoto.alt;
        b.src = aPhoto.src; b.alt = aPhoto.alt;
        a.classList.remove('fade');
        b.classList.remove('fade');
      }, FADE_MS);
    });
  }

  function label() {
    button.textContent = paused ? 'Play' : 'Pause';
    button.setAttribute('aria-label', paused ? 'Play photo animation' : 'Pause photo animation');
  }

  button.addEventListener('click', function () {
    paused = !paused;
    label();
  });
  label();

  setInterval(nextSlide, SLIDE_MS);
  setInterval(swapTiles, SWAP_MS);
})();
