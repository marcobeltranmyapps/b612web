(() => {
  const normasCard = document.getElementById('reg-normas');
  const acepto = document.getElementById('acepto-normas');
  const continuar = document.getElementById('continuar');
  const form = document.getElementById('reg-form');
  const ok = document.getElementById('reg-ok');
  const errorBox = document.getElementById('reg-error');
  const enviar = document.getElementById('enviar');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reduceMotion ? 'auto' : 'smooth';

  const hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.elements.nacimiento.max = hoy;

  // A los mayores de edad no se les piden datos de apoderado: el teléfono pasa a ser el suyo.
  const limiteMayoria = `${Number(hoy.slice(0, 4)) - 18}${hoy.slice(4)}`;
  const esMayor = () => {
    const fecha = form.elements.nacimiento.value;
    // El mínimo descarta los años a medio escribir (p. ej. 0002), que parecerían de un adulto.
    return fecha >= form.elements.nacimiento.min && fecha <= limiteMayoria;
  };
  const ajustarPorEdad = () => {
    const mayor = esMayor();
    document.getElementById('apoderado-titulo').textContent = mayor ? 'Datos de contacto' : 'Datos del apoderado';
    for (const campo of form.querySelectorAll('[data-solo-menor]')) {
      campo.hidden = mayor;
      campo.querySelector('input').disabled = mayor;
    }
  };
  form.elements.nacimiento.addEventListener('input', ajustarPorEdad);
  form.elements.nacimiento.addEventListener('change', ajustarPorEdad);
  ajustarPorEdad();

  acepto.addEventListener('change', () => {
    continuar.disabled = !acepto.checked;
  });

  continuar.addEventListener('click', () => {
    acepto.disabled = true;
    continuar.disabled = true;
    continuar.textContent = 'Normas aceptadas';
    form.hidden = false;
    form.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
    form.elements.nombres.focus({ preventScroll: true });
  });

  const mostrarError = (mensaje) => {
    errorBox.textContent = mensaje;
    errorBox.hidden = false;
  };

  const mostrarExito = () => {
    normasCard.hidden = true;
    form.hidden = true;
    ok.hidden = false;
    ok.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
    ok.focus({ preventScroll: true });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    // Campo trampa: los bots lo completan, las personas no lo ven.
    if (form.elements.empresa.value) {
      mostrarExito();
      return;
    }

    const cfg = window.REGISTRO_CONFIG;
    if (!cfg || cfg.action.includes('REEMPLAZAR')) {
      mostrarError('El registro aún no se encuentra disponible. Por favor, inténtelo más tarde.');
      return;
    }

    const valor = (nombre) => form.elements[nombre].value.trim();
    const [anio, mes, dia] = valor('nacimiento').split('-');
    const usuarioInstagram = valor('instagram').replace(/^@/, '');

    const valores = {
      normas: 'Aceptadas (incluye autorización de uso de imagen)',
      nombres: valor('nombres'),
      apellidos: valor('apellidos'),
      nacimiento: `${dia}/${mes}/${anio}`,
      // Un valor explícito evita que Google rechace en silencio un campo vacío si la pregunta es obligatoria.
      instagram: usuarioInstagram ? '@' + usuarioInstagram : 'No indica',
      // El formulario de Google exige estas respuestas, así que no pueden ir vacías.
      apoderadoNombre: esMayor() ? 'No aplica (mayor de edad)' : valor('apoderadoNombre'),
      parentesco: esMayor() ? 'No aplica (mayor de edad)' : valor('parentesco'),
      apoderadoTelefono: valor('apoderadoTelefono'),
      talentos: form.elements.talentos.checked ? 'Sí' : 'No'
    };

    const cuerpo = new URLSearchParams();
    for (const [campo, entrada] of Object.entries(cfg.fields)) {
      cuerpo.append(entrada, valores[campo]);
    }

    enviar.disabled = true;
    enviar.textContent = 'Enviando…';

    try {
      // Google Forms no devuelve CORS: la respuesta es opaca y solo se detectan fallos de red.
      await fetch(cfg.action, { method: 'POST', mode: 'no-cors', body: cuerpo });
      mostrarExito();
    } catch {
      mostrarError('No se pudo enviar el registro. Verifique su conexión e inténtelo nuevamente.');
      enviar.disabled = false;
      enviar.textContent = 'Enviar registro';
    }
  });
})();
