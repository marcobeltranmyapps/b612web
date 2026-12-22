(() => {
  const form = document.getElementById('cotizar-form');
  const valor = (id) => document.getElementById(id).value.trim();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const [anio, mes, dia] = valor('c-fecha').split('-');
    const cuerpo = [
      `Nombre: ${valor('c-nombre')}`,
      `Servicio: ${valor('c-servicio')}`,
      `Fecha tentativa: ${anio ? `${dia}/${mes}/${anio}` : 'Por definir'}`,
      '',
      valor('c-mensaje')
    ].join('\n');
    window.location.href = `mailto:renato.beltran@b612.org.pe?subject=${encodeURIComponent('Cotización audiovisual')}&body=${encodeURIComponent(cuerpo)}`;
  });
})();
