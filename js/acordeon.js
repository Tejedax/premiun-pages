/* ============================================================
   acordeon.js — Preguntas frecuentes (Etapa 7)
   ------------------------------------------------------------
   El HTML usa <details>/<summary>, que ya es accesible con
   teclado de forma nativa (Espacio/Enter abren y cierran) y
   funciona sin JavaScript. Este módulo solo añade el refuerzo
   de mantener abierta UNA pregunta a la vez: al abrir una, las
   demás se cierran. Sin JS cada pregunta se abre por separado
   (también válido, sin contenido oculto).
   ============================================================ */

export function initAcordeon() {
  const items = [...document.querySelectorAll('.faq details.faq__item')];
  if (!items.length) return;

  items.forEach((item) => {
    item.addEventListener('toggle', () => {
      // Solo actúa al ABRIR: al cerrar no se toca nada más.
      if (!item.open) return;
      items.forEach((otro) => {
        if (otro !== item && otro.open) otro.open = false;
      });
    });
  });
}
