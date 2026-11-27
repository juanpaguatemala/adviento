/* Adviento · BienCatólicos — patrocinadores.
   Para cambiar un banner, edita la imagen (img) o el enlace (url).
   Para quitar uno, ponle activo: false. */
(function () {
  'use strict';
  var ADV = window.ADV;

  ADV.PATROCINIO = {
    nombre: 'Librería Loyola',
    superior: { activo: true, img: 'https://bit.ly/49psood', url: 'https://linktr.ee/librerialoyola', ancho: 1000, alto: 125 },
    medio:    { activo: true, img: 'https://bit.ly/49oqSTi', url: 'https://linktr.ee/librerialoyola', ancho: 1200, alto: 400 },
    lateral:  { activo: true, img: 'https://bit.ly/3Xury72', url: 'https://linktr.ee/librerialoyola', ancho: 736, alto: 805 }
  };

  function html(clave, clase) {
    var b = ADV.PATROCINIO[clave];
    if (!b || !b.activo) return '';
    return '<aside class="patro ' + clase + '" aria-label="Patrocinador">' +
      '<span class="patro-etq">Patrocinador</span>' +
      '<a href="' + ADV.esc(b.url) + '" target="_blank" rel="sponsored noopener">' +
      '<img src="' + ADV.esc(b.img) + '" width="' + b.ancho + '" height="' + b.alto + '" alt="' + ADV.esc(ADV.PATROCINIO.nombre) + '" loading="lazy" ' +
      'onerror="this.closest(\'.patro\').style.display=\'none\'"></a></aside>';
  }

  /** Banner de 1200×400 para poner entre secciones o artículos. */
  ADV.bannerMedio = function () { return html('medio', 'patro-medio'); };

  // Banner superior y lateral: se colocan una sola vez en la página.
  var sup = document.getElementById('patro-superior');
  if (sup) sup.innerHTML = html('superior', 'patro-superior');
  var lat = document.getElementById('patro-lateral');
  if (lat) lat.innerHTML = html('lateral', 'patro-lateral');
})();
