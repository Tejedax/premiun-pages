/* ============================================================
   navegacion.js — Menú móvil (hamburguesa) de la cabecera
   El panel está oculto por CSS en móvil (.nav sin .is-abierto);
   aquí se alterna con el botón y se cierra en los casos habituales.
   ============================================================ */

export function initNavegacion() {
  const boton = document.querySelector('.nav__boton');
  const nav = document.getElementById('nav-principal');
  if (!boton || !nav) return;

  const esEscritorio = window.matchMedia('(min-width: 768px)');

  // La altura real de la cabecera cambia con el zoom o el tamaño de
  // texto (WCAG 1.4.4). Se publica como variable CSS para que los
  // anclajes (#seccion) dejen el destino justo debajo, sin taparlo
  // (WCAG 2.4.12). Con ResizeObserver se actualiza sin coste al
  // redimensionar o al cambiar la tipografía del sistema.
  const cabecera = document.querySelector('.header');
  if (cabecera) {
    const medirCabecera = () => {
      const alto = Math.round(cabecera.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--alto-cabecera', `${alto}px`);
    };
    // La primera medición espera a que el navegador esté libre: leer la
    // cabecera y escribir la variable en la tarea de carga obligaba a
    // calcular el layout completo de la página antes del primer pintado
    // (TBT en móvil, Etapa 11). Mientras tanto, layout.css ya define
    // valores correctos por punto de ruptura, así que los anclajes
    // funcionan desde el primer instante.
    const medirPronto = () => {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(medirCabecera, { timeout: 2000 });
      } else {
        window.requestAnimationFrame(medirCabecera);
      }
    };
    medirPronto();
    if ('ResizeObserver' in window) {
      new ResizeObserver(medirCabecera).observe(cabecera);
    }
    // Respaldo: algunos navegadores en segundo plano no disparan el
    // observer; al redimensionar la ventana se vuelve a medir.
    window.addEventListener('resize', medirCabecera);
  }

  const cerrar = () => {
    nav.classList.remove('is-abierto');
    boton.setAttribute('aria-expanded', 'false');
  };

  // Abrir / cerrar con el botón
  boton.addEventListener('click', () => {
    const abierto = nav.classList.toggle('is-abierto');
    boton.setAttribute('aria-expanded', String(abierto));
  });

  // Cerrar al elegir cualquier enlace del menú
  nav.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) cerrar();
  });

  // Cerrar con Escape (y devolver el foco al botón)
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && nav.classList.contains('is-abierto')) {
      cerrar();
      boton.focus();
    }
  });

  // Cerrar al pulsar fuera del menú
  document.addEventListener('click', (evento) => {
    if (!nav.classList.contains('is-abierto')) return;
    if (nav.contains(evento.target) || boton.contains(evento.target)) return;
    cerrar();
  });

  // Al pasar a escritorio, dejar el menú en su estado natural
  esEscritorio.addEventListener('change', (evento) => {
    if (evento.matches) cerrar();
  });

  // Etapa 6: resaltar en el menú la sección que se está viendo
  resaltarSeccionActiva(nav);
}

/* ------------------------------------------------------------
   Resaltado de la sección activa según el scroll (Etapa 6)
   Marca con .is-activo (y aria-current="location") el último
   enlace del menú cuya sección ya superó el 30 % superior de la
   pantalla. Así, al llegar al pie sigue marcada la última
   sección (contacto) y en la portada no hay ninguna marcada.
   Si JavaScript falla, simplemente no hay resaltado.
   ------------------------------------------------------------ */
function resaltarSeccionActiva(nav) {
  const enlaces = [...nav.querySelectorAll('.nav__lista a[href^="#"]')];
  const secciones = enlaces
    .map((enlace) => document.querySelector(enlace.getAttribute('href')))
    .filter(Boolean);
  if (!secciones.length) return;

  const marcar = (id) => {
    enlaces.forEach((enlace) => {
      const activo = enlace.getAttribute('href') === `#${id}`;
      enlace.classList.toggle('is-activo', activo);
      if (activo) enlace.setAttribute('aria-current', 'location');
      else enlace.removeAttribute('aria-current');
    });
  };

  let pendiente = false;
  const calcular = () => {
    pendiente = false;
    const umbral = window.innerHeight * 0.3;
    let activa = null;
    // Las secciones siguen el orden del menú: gana la última
    // cuyo inicio ya pasó el umbral.
    for (const seccion of secciones) {
      if (seccion.getBoundingClientRect().top <= umbral) activa = seccion;
    }
    marcar(activa ? activa.id : '');
  };

  // Lectura de scroll limitada a un fotograma (rendimiento)
  const programar = () => {
    if (pendiente) return;
    pendiente = true;
    window.requestAnimationFrame(calcular);
  };

  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('resize', programar, { passive: true });
  // Estado inicial en el fotograma siguiente (no en la tarea de carga):
  // leer 9 secciones fuerza el primer layout completo y retrasa el
  // primer pintado (TBT en móvil, Etapa 11). Sigue ocurriendo antes
  // de pintar, así que no hay parpadeo del enlace activo.
  programar();
}
