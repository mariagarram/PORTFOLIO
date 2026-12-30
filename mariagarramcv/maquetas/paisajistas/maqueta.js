/* Maqueta navegable: menú del móvil, enlaces de muestra y aviso de concepto */
(function () {
  var destinos = {
    'Colegiarme': 'colegiacion', 'Colegiación': 'colegiacion', 'Quiénes somos': 'colegio', 'Junta de Gobierno': 'colegio',
    'Comisiones': 'colegio', 'Formación': 'formacion', 'Buscar paisajista': 'profesionales', 'Ventanilla única': 'ventanilla',
    'Verificar un documento': 'ventanilla', 'Reclamar': 'ventanilla', 'Reclamaciones': 'ventanilla', 'Avisos': 'actualidad'
  };
  var aviso = document.createElement('div');
  aviso.className = 'mq';
  aviso.innerHTML = '<span role="status">Maqueta de un colegio ficticio</span><a href="../../paisajistas.html">Volver al proyecto</a>';
  document.body.appendChild(aviso);
  var texto = aviso.firstChild, reloj;
  function muestra() {
    texto.textContent = 'Esta parte es solo de muestra';
    clearTimeout(reloj);
    reloj = setTimeout(function () { texto.textContent = 'Maqueta de un colegio ficticio'; }, 3500);
  }

  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    var t = (a.querySelector('h3') || a).textContent.trim();
    if (destinos[t]) a.href = destinos[t] + '.html';
  });

  var boton = document.querySelector('.menu'), cab = document.querySelector('.cab');
  var panel = document.createElement('div');
  panel.className = 'mp';
  panel.id = 'menu-panel';
  panel.hidden = true;
  document.querySelectorAll('.nav a:not(.bt)').forEach(function (a) { panel.appendChild(a.cloneNode(true)); });
  cab.appendChild(panel);
  boton.setAttribute('aria-controls', 'menu-panel');
  function abre(si) { panel.hidden = !si; boton.setAttribute('aria-expanded', si); boton.textContent = si ? 'Cerrar' : 'Menú'; }
  boton.addEventListener('click', function () { abre(panel.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { abre(false); boton.focus(); } });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"]'), b = e.target.closest('button:not(.menu)');
    if (a || b) { e.preventDefault(); muestra(); }
  });
  document.addEventListener('submit', function (e) { e.preventDefault(); muestra(); });
})();
