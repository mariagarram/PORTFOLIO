/* Formularios de presupuesto (intranets y web institucional).
   FORM_ENDPOINT: URL de un servicio de formularios (Web3Forms, Formspree, una Cloudflare Pages Function…).
   Mientras esté vacío, se abre el correo de quien escribe con la solicitud ya redactada y, por si no
   tiene programa de correo, se muestra el texto para copiarlo.
   Al conectar un servicio, añádelo también a la lista de proveedores de privacidad.html. */
var FORM_ENDPOINT = '';
var CONTACT_EMAIL = 'mgarram02@gmail.com';

(function () {
  var form = document.getElementById('quote-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var asunto = form.dataset.asunto || 'Presupuesto';
  var ETIQUETAS = [['nombre', 'Nombre'], ['empresa', 'Organización'], ['email', 'Email'], ['telefono', 'Teléfono'], ['sector', 'Tipo de organización'], ['personas', 'Personas'], ['web_actual', 'Web actual'], ['secciones', 'Secciones'], ['herramientas', 'Herramientas actuales']];
  function say(cls, txt) { status.className = 'status' + (cls ? ' ' + cls : ''); status.textContent = txt; }

  var box = document.createElement('div');
  box.className = 'fallback';
  box.hidden = true;
  box.innerHTML = '<p>¿No se ha abierto? Copia la solicitud y envíala a <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>, o llámame al <a href="tel:+34620484113">620 484 113</a>.</p>' +
    '<textarea readonly rows="8" aria-label="Texto de la solicitud"></textarea><button type="button" class="key"><kbd>⧉</kbd>Copiar solicitud</button>';
  form.appendChild(box);
  var copia = box.querySelector('textarea');
  box.querySelector('button').addEventListener('click', function () {
    copia.select();
    var hecho = function () { say('ok', 'Copiada. Pégala en un correo a ' + CONTACT_EMAIL + '.'); };
    if (navigator.clipboard) navigator.clipboard.writeText(copia.value).then(hecho, function () { say('', 'Pulsa Ctrl + C para copiar el texto seleccionado.'); });
    else say('', 'Pulsa Ctrl + C para copiar el texto seleccionado.');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    say('', '');
    box.hidden = true;
    if (form.web.value) return;
    if (!form.nombre.value.trim() || !form.email.value.trim() || !form.email.checkValidity()) { say('err', 'Escribe tu nombre y un email válido.'); return; }
    if (!form.privacidad.checked) { say('err', 'Falta aceptar la política de privacidad.'); return; }

    var data = new FormData(form);
    data.set('secciones', data.getAll('secciones').join(', '));
    var subject = asunto + ' · ' + (data.get('empresa') || data.get('nombre'));

    if (FORM_ENDPOINT) {
      data.set('subject', subject);
      fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(); form.reset(); say('ok', 'Recibido. Te escribo lo antes posible.'); })
        .catch(function () { say('err', 'No se ha podido enviar. Escríbeme a ' + CONTACT_EMAIL + '.'); });
      return;
    }

    var lines = ETIQUETAS.filter(function (c) { return data.has(c[0]); })
      .map(function (c) { return c[1] + ': ' + (data.get(c[0]) || '-'); });
    lines.push('', data.get('mensaje') || '');
    var texto = lines.join('\n');
    copia.value = 'Asunto: ' + subject + '\n\n' + texto;
    box.hidden = false;
    say('ok', 'Se abre tu correo con la solicitud. Falta que pulses enviar allí.');
    window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(texto);
  });
})();
