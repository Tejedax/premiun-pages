/* ============================================================
   modal.js — Vista ampliada de cada proyecto (Etapa 7)
   ------------------------------------------------------------
   Usa el <dialog id="modal-proyecto"> del HTML con showModal():
   - Escape cierra (nativo del diálogo) y el foco vuelve al botón.
   - Clic en el fondo (::backdrop) cierra.
   - Tab queda atrapado dentro del diálogo (refuerzo del foco
     nativo del diálogo modal).
   Los datos del proyecto se leen de su tarjeta (una sola fuente
   de verdad): categoría, nombre, imagen y resultado. La lista de
   detalles es contenido de servicio, no dato sustituible.
   Sin JavaScript los botones "Ver detalle" no hacen nada y el
   sitio sigue mostrando el resumen de cada tarjeta.
   ============================================================ */

/** Detalles comunes mostrados en todos los proyectos. */
const DETALLES = [
  'Diseño a medida alineado con la marca del negocio.',
  'Estructura pensada para convertir visitas en consultas.',
  'Pruebas en móvil y escritorio, y entrega lista para que la publiques en tu propio hosting.'
];

export function initModal() {
  const dialogo = document.getElementById('modal-proyecto');
  if (!dialogo || typeof dialogo.showModal !== 'function') return;

  const botonCerrar = dialogo.querySelector('.modal__cerrar');
  const imagen = dialogo.querySelector('#modal-imagen');
  const etiqueta = dialogo.querySelector('#modal-etiqueta');
  const titulo = dialogo.querySelector('#modal-titulo');
  const descripcion = dialogo.querySelector('#modal-descripcion');
  const lista = dialogo.querySelector('#modal-lista');
  if (!botonCerrar || !imagen || !titulo) return;

  let desencadenante = null; // botón que abrió el diálogo

  const abrir = (boton) => {
    const tarjeta = boton.closest('.tarjeta--proyecto');
    if (!tarjeta) return;
    const imgTarjeta = tarjeta.querySelector('.proyecto__imagen');
    const texto = (selector) => {
      const el = tarjeta.querySelector(selector);
      return el ? el.textContent.trim() : '';
    };

    desencadenante = boton;
    if (imgTarjeta) {
      // currentSrc respeta el srcset/WebP elegido por la tarjeta
      imagen.src = imgTarjeta.currentSrc || imgTarjeta.src;
      imagen.alt = imgTarjeta.alt;
    }
    if (etiqueta) etiqueta.textContent = texto('.etiqueta');
    titulo.textContent = texto('h3');
    if (descripcion) descripcion.textContent = texto('.resultado');
    if (lista) {
      lista.replaceChildren(
        ...DETALLES.map((linea) => {
          const li = document.createElement('li');
          li.textContent = linea;
          return li;
        })
      );
    }

    dialogo.showModal();
    botonCerrar.focus();
  };

  // Delegación: todos los botones con data-proyecto de la página
  document.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-proyecto]');
    if (boton) abrir(boton);
  });

  botonCerrar.addEventListener('click', () => dialogo.close());

  // Clic en el fondo: el evento llega con target === <dialog> y las
  // coordenadas fuera de su rectángulo (el área interna vacía no cierra).
  dialogo.addEventListener('click', (evento) => {
    if (evento.target !== dialogo) return;
    const rectangulo = dialogo.getBoundingClientRect();
    const fuera =
      evento.clientX < rectangulo.left ||
      evento.clientX > rectangulo.right ||
      evento.clientY < rectangulo.top ||
      evento.clientY > rectangulo.bottom;
    if (fuera) dialogo.close();
  });

  // Escape y cierre: el foco regresa al botón que abrió
  dialogo.addEventListener('close', () => {
    if (desencadenante) {
      desencadenante.focus();
      desencadenante = null;
    }
  });

  // Atrapamiento de foco: Tab y Shift+Tab giran dentro del diálogo
  dialogo.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Tab') return;
    const focables = [
      ...dialogo.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ].filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
    if (!focables.length) {
      evento.preventDefault();
      return;
    }
    const primero = focables[0];
    const ultimo = focables[focables.length - 1];
    const actual = document.activeElement;

    if (evento.shiftKey && (actual === primero || !dialogo.contains(actual))) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && (actual === ultimo || !dialogo.contains(actual))) {
      evento.preventDefault();
      primero.focus();
    }
  });
}
