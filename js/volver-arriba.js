/* ============================================================
   volver-arriba.js — Botón "Volver arriba" (Etapa 7)
   ------------------------------------------------------------
   Mejora progresiva: el botón lo crea JavaScript (sin JS no
   existe, y el sitio sigue completo con el scroll normal).
   - Aparece a partir de 600px de desplazamiento y se oculta
     al llegar arriba.
   - Clic/Enter: vuelve al inicio con el scroll suave del CSS
     (con prefers-reduced-motion es instantáneo, porque se usa
     scrollTo(0, 0) sin behavior y manda el scroll-behavior).
   - Al ocultarse con el foco puesto, el foco pasa al logo para
     que quien navega con teclado no lo pierda en el vacío.
   ============================================================ */

const UMBRAL_PX = 600;

export function initVolverArriba() {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'volver-arriba';
  boton.textContent = 'Volver arriba';
  // Vive junto al WhatsApp flotante, dentro del landmark de acciones
  // fijas (si existe); sin él, al final del documento.
  const acciones = document.querySelector('.acciones-fijas');
  (acciones || document.body).appendChild(boton);

  let visible = false;
  let medicionPendiente = false;

  const sincronizar = () => {
    medicionPendiente = false;
    const debeVerse = window.scrollY > UMBRAL_PX;
    if (debeVerse === visible) return;
    visible = debeVerse;
    boton.classList.toggle('is-visible', visible);

    if (!visible && document.activeElement === boton) {
      // visibility:hidden sacaría el foco al cuerpo: se traslada al
      // logo (siempre visible en la cabecera fija) sin mover el scroll.
      const logo = document.querySelector('.logo');
      if (logo) logo.focus({ preventScroll: true });
    }
  };

  // Medición única por frame con scroll pasivo (patrón de navegacion.js)
  window.addEventListener(
    'scroll',
    () => {
      if (medicionPendiente) return;
      medicionPendiente = true;
      window.requestAnimationFrame(sincronizar);
    },
    { passive: true }
  );

  boton.addEventListener('click', () => {
    // Sin opciones: aplica html { scroll-behavior } del CSS
    // (suave; instantáneo con movimiento reducido).
    window.scrollTo(0, 0);
  });

  sincronizar(); // estado inicial (por si el navegador restaura el scroll)
}
