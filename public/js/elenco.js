(() => {
  // Solo datos publicables. Nunca poner aquí teléfono, correo, redes ni fecha de nacimiento:
  // este archivo lo puede leer cualquiera.
  const MUSICALES = [
    { id: 'mamma', nombre: 'Mamma Mía, ¡mis quince!', presentado: true },
    { id: 'enredados', nombre: 'Una Aventura Enredada', presentado: true },
    { id: 'frozen', nombre: 'Una Aventura Congelada', presentado: true },
    // Al presentarse, cambiar a presentado: true para que sume una estrella.
    { id: 'aladdin', nombre: 'Aladdin y la lámpara maravillosa', presentado: false },
    { id: 'moana', nombre: 'Moana', presentado: false },
    { id: 'bella', nombre: 'La Bella y la Bestia', presentado: false },
    { id: 'normal', nombre: 'Next to Normal', presentado: false, soloMayores: true }
  ];
  const GRUPOS = ['Niños', 'Adolescentes', 'Jóvenes adultos'];
  const MAYORES = 'Jóvenes adultos';
  const DISCIPLINAS = ['Canto', 'Danza', 'Interpretación'];

  const EJEMPLO = 'Texto de ejemplo: aquí irá el testimonio, publicado solo con autorización.';
  const PERFILES = [
    { id: 'a', nombre: 'Perfil A', grupo: 'Niños', disciplinas: ['Canto', 'Danza'], musicales: ['frozen'], color: '#2a6f97', testimonios: [] },
    { id: 'b', nombre: 'Perfil B', grupo: 'Adolescentes', disciplinas: ['Interpretación', 'Canto'], musicales: ['enredados', 'frozen'], color: '#6d3bbd', testimonios: [{ texto: EJEMPLO, autor: 'Apoderado' }] },
    { id: 'c', nombre: 'Perfil C', grupo: 'Jóvenes adultos', disciplinas: ['Canto', 'Interpretación'], musicales: ['mamma', 'enredados', 'frozen'], color: '#b8860b', testimonios: [{ texto: EJEMPLO, autor: 'Quien trabajó con esta persona' }] },
    { id: 'd', nombre: 'Perfil D', grupo: 'Niños', disciplinas: ['Danza'], musicales: [], color: '#c2477f', testimonios: [] },
    { id: 'e', nombre: 'Perfil E', grupo: 'Adolescentes', disciplinas: ['Danza', 'Interpretación'], musicales: ['mamma'], color: '#0f8b8d', testimonios: [] },
    { id: 'f', nombre: 'Perfil F', grupo: 'Jóvenes adultos', disciplinas: ['Canto', 'Danza', 'Interpretación'], musicales: ['mamma', 'frozen'], color: '#3d4a63', testimonios: [] }
  ];

  const $ = (id) => document.getElementById(id);
  const lista = $('elenco');
  const ficha = $('ficha');
  const solicitud = $('solicitud');
  const elegidos = new Set();

  const crear = (etiqueta, clase, texto) => {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  };

  // Los musicales que cuentan para una persona: los ya presentados y abiertos a su edad.
  const disponibles = (p) => MUSICALES.filter((m) => m.presentado && (!m.soloMayores || p.grupo === MAYORES));

  const estrellas = (p) => {
    const todos = disponibles(p);
    const hechos = todos.filter((m) => p.musicales.includes(m.id));
    const ul = crear('ul', 'estrellas');
    ul.setAttribute('aria-label', `${hechos.length} de ${todos.length} musicales de B612`);
    todos.forEach((m) => {
      const hecho = p.musicales.includes(m.id);
      const li = crear('li', hecho ? 'llena' : '', hecho ? '★' : '☆');
      li.title = m.nombre;
      li.setAttribute('aria-hidden', 'true');
      ul.append(li);
    });
    return ul;
  };

  const retrato = (p) => {
    const el = crear('div', 'retrato', p.nombre.slice(-1));
    el.style.setProperty('--c1', p.color);
    el.setAttribute('aria-hidden', 'true');
    return el;
  };

  const abrirSolicitud = () => {
    const nombres = PERFILES.filter((p) => elegidos.has(p.id)).map((p) => p.nombre);
    $('solicitud-quienes').textContent = `Sobre: ${nombres.join(', ')}`;
    solicitud.showModal();
  };

  const actualizarBarra = () => {
    $('barra').hidden = elegidos.size === 0;
    $('barra-texto').textContent = elegidos.size === 1 ? '1 integrante elegido' : `${elegidos.size} integrantes elegidos`;
  };

  const abrirFicha = (p) => {
    const cerrar = crear('button', 'cerrar', '×');
    cerrar.type = 'button';
    cerrar.setAttribute('aria-label', 'Cerrar');
    cerrar.addEventListener('click', () => ficha.close());

    const nombre = crear('h2', '', p.nombre);
    nombre.id = 'ficha-nombre';

    const fotos = crear('div', 'fotobook');
    [1, 2, 3, 4].forEach((n) => fotos.append(crear('div', '', `Foto ${n}`)));

    const experiencia = crear('ul', 'lista-musicales');
    disponibles(p).forEach((m) => {
      const hecho = p.musicales.includes(m.id);
      experiencia.append(crear('li', hecho ? 'llena' : '', `${hecho ? '★' : '☆'} ${m.nombre}`));
    });

    const partes = [
      cerrar,
      crear('span', 'muestra', 'Perfil de muestra'),
      nombre,
      crear('p', '', `${p.grupo} · ${p.disciplinas.join(', ')}`),
      crear('h3', '', 'Fotobook'), fotos,
      crear('h3', '', 'Sobre mí'), crear('p', '', 'Aquí irá una presentación corta.'),
      crear('h3', '', 'Experiencia en B612'), estrellas(p), experiencia,
      crear('h3', '', 'Video'), crear('div', 'reel', 'Aquí irá su video o reel, si tiene')
    ];

    if (p.testimonios.length) {
      partes.push(crear('h3', '', 'Testimonios'));
      p.testimonios.forEach((t) => {
        const cita = crear('blockquote', '', t.texto);
        cita.append(crear('cite', '', t.autor));
        partes.push(cita);
      });
    }

    const pedir = crear('button', 'btn', 'Solicitar información');
    pedir.type = 'button';
    pedir.addEventListener('click', () => {
      elegidos.add(p.id);
      pintar();
      ficha.close();
      abrirSolicitud();
    });
    const pie = crear('p');
    pie.append(pedir);
    partes.push(pie);

    ficha.replaceChildren(...partes);
    ficha.showModal();
    ficha.scrollTop = 0;
  };

  const tarjeta = (p) => {
    const art = crear('article', elegidos.has(p.id) ? 'ficha esta-elegida' : 'ficha');
    const texto = crear('div', 'ficha-texto');

    const ver = crear('button', 'btn btn-sm', 'Ver ficha');
    ver.type = 'button';
    ver.addEventListener('click', () => abrirFicha(p));

    const elegir = crear('button', 'btn btn-outline btn-sm', elegidos.has(p.id) ? 'Elegido ✓' : 'Elegir');
    elegir.type = 'button';
    elegir.setAttribute('aria-pressed', String(elegidos.has(p.id)));
    elegir.addEventListener('click', () => {
      const ahora = !elegidos.has(p.id);
      if (ahora) elegidos.add(p.id); else elegidos.delete(p.id);
      art.classList.toggle('esta-elegida', ahora);
      elegir.textContent = ahora ? 'Elegido ✓' : 'Elegir';
      elegir.setAttribute('aria-pressed', String(ahora));
      actualizarBarra();
    });

    const botones = crear('div', 'botones');
    botones.append(ver, elegir);
    texto.append(crear('h3', '', p.nombre), crear('p', '', `${p.grupo} · ${p.disciplinas.join(', ')}`), estrellas(p), botones);
    art.append(retrato(p), texto);
    return art;
  };

  const pintar = () => {
    const grupo = $('f-grupo').value;
    const disciplina = $('f-disciplina').value;
    const musical = $('f-musical').value;
    const visibles = PERFILES.filter((p) =>
      (!grupo || p.grupo === grupo) &&
      (!disciplina || p.disciplinas.includes(disciplina)) &&
      (!musical || p.musicales.includes(musical)));
    lista.replaceChildren(...visibles.map(tarjeta));
    $('sin-resultados').hidden = visibles.length > 0;
    actualizarBarra();
  };

  GRUPOS.forEach((g) => $('f-grupo').append(new Option(g, g)));
  DISCIPLINAS.forEach((d) => $('f-disciplina').append(new Option(d, d)));
  MUSICALES.filter((m) => m.presentado).forEach((m) => $('f-musical').append(new Option(m.nombre, m.id)));
  ['f-grupo', 'f-disciplina', 'f-musical'].forEach((id) => $(id).addEventListener('change', pintar));

  $('pedir').addEventListener('click', abrirSolicitud);
  solicitud.querySelector('[data-cerrar]').addEventListener('click', () => solicitud.close());

  $('solicitud-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cuerpo = [
      $('solicitud-quienes').textContent,
      `Nombre: ${$('s-nombre').value}`,
      `Empresa o proyecto: ${$('s-proyecto').value}`,
      `Contacto: ${$('s-contacto').value}`,
      '',
      $('s-mensaje').value
    ].join('\n');
    window.location.href = `mailto:renato.beltran@b612.org.pe?subject=${encodeURIComponent('Solicitud de información del elenco')}&body=${encodeURIComponent(cuerpo)}`;
  });

  pintar();
})();
