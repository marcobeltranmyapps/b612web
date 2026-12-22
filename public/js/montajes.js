(() => {
  const dialogo = document.getElementById('detalle');
  const cuerpo = document.getElementById('detalle-cuerpo');

  document.querySelectorAll('[data-ver-detalle]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const afiche = boton.closest('.afiche');

      const estados = document.createElement('p');
      estados.className = 'botones';
      afiche.querySelectorAll('.estado').forEach((el) => estados.append(el.cloneNode(true)));

      const nombre = document.createElement('h2');
      nombre.id = 'detalle-nombre';
      nombre.textContent = afiche.querySelector('h3').textContent;

      cuerpo.replaceChildren(estados, nombre, afiche.querySelector('template').content.cloneNode(true));
      dialogo.showModal();
      dialogo.scrollTop = 0;
    });
  });

  dialogo.querySelector('.cerrar').addEventListener('click', () => dialogo.close());
})();
