/* Formularios de presupuesto (intranets y web institucional).
   Se envían con Web3Forms, que los reenvía al correo de María. La clave es pública por diseño: solo
   sirve para mandar mensajes a ese correo. Si el envío falla, se muestra la solicitud para copiarla.
   Si cambias de servicio, actualiza también privacidad.html. */
var FORM_ENDPOINT = 'https://api.web3forms.com/submit';
var ACCESS_KEY = 'e4b9f057-8c95-4ef4-a5b3-532f3707f344';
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
  box.innerHTML = '<p>Para no perder lo que has escrito, copia la solicitud y envíala a <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>, o llámame al <a href="tel:+34620484113">620 484 113</a>.</p>' +
    '<textarea readonly rows="8" aria-label="Texto de la solicitud"></textarea><button type="button" class="key"><kbd>⧉</kbd>Copiar solicitud</button>';
  form.appendChild(box);
  var boton = form.querySelector('button[type=submit]');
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

    var lines = ETIQUETAS.filter(function (c) { return data.has(c[0]); })
      .map(function (c) { return c[1] + ': ' + (data.get(c[0]) || '-'); });
    lines.push('', data.get('mensaje') || '');
    var texto = lines.join('\n');
    var envio = { access_key: ACCESS_KEY, subject: subject, from_name: 'Web garram.studio', name: data.get('nombre'), email: data.get('email'), message: texto };

    boton.disabled = true;
    say('', 'Enviando…');
    fetch(FORM_ENDPOINT, { method: 'POST', body: JSON.stringify(envio), headers: { 'Content-Type': 'application/json', Accept: 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(j.message); }); })
      .then(function () { form.reset(); say('ok', 'Recibido. Te escribo lo antes posible.'); })
      .catch(function () {
        copia.value = 'Asunto: ' + subject + '\n\n' + texto;
        box.hidden = false;
        say('err', 'No se ha podido enviar.');
      })
      .then(function () { boton.disabled = false; });
  });
})();
