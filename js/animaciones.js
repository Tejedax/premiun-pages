/* ============================================================
   animaciones.js — Etapa 6
   ------------------------------------------------------------
   1) Entrada de bloques al hacer scroll: IntersectionObserver
      añade la clase ".es-visible" una sola vez por elemento
      (fade + desplazamiento corto, solo opacity y transform).
   2) Barra de progreso de lectura: solo transform (scaleX),
      sin alterar el layout ni producir desbordes.
   ------------------------------------------------------------
   Seguridad del contenido: la regla CSS que oculta algo actúa
   solo sobre elementos con el atributo [data-animar], que pone
   ESTE módulo. Si JavaScript falla, no se oculta nada. Con
   prefers-reduced-motion tampoco se pone (y además hay una regla
   CSS de refuerzo en componentes.css).
   ============================================================ */

/** Bloques que pueden entrar con animación al aparecer en pantalla. */
const SELECTORES_ENTRADA = [
  '.hero__texto',
  '.hero__visual',
  '.seccion__cabecera',
  '.indicadores',
  '.tarjeta',
  '.paso',
  '.testimonio',
  '.faq__item'
].join(', ');

export function initAnimaciones() {
  const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!movimientoReducido) {
    // En el fotograma siguiente: comprobar qué bloques están en
    // pantalla exige medir el documento (primer layout). Hacerlo en
    // la tarea de carga bloqueaba el hilo principal (Etapa 11).
    // Al ejecutarse antes de pintar, no hay destello de contenido.
    window.requestAnimationFrame(() => {
      try {
        prepararEntradas();
      } catch (error) {
        // Ante cualquier fallo, nada debe quedar oculto.
        document.querySelectorAll('[data-animar]').forEach((el) => el.removeAttribute('data-animar'));
        console.warn('animaciones.js: animación de entrada desactivada.', error);
      }
    });
  }

  // La barra se prepara en el siguiente fotograma: crear el elemento y
  // medir el documento dentro de la tarea de inicio forzaba un cálculo
  // de layout completo (TBT alto en móvil, Etapa 11).
  window.requestAnimationFrame(prepararBarraProgreso);
}

/* ------------------------------------------------------------
   1) Aparición de bloques al hacer scroll
   ------------------------------------------------------------ */
function prepararEntradas() {
  if (!('IntersectionObserver' in window)) return;

  // Solo se anima lo que NO está en pantalla al cargar: lo ya
  // visible nunca se oculta, así no hay parpadeos ni destellos
  // si el navegador pinta antes de ejecutar este módulo.
  const objetivos = [...document.querySelectorAll(SELECTORES_ENTRADA)].filter(
    (elemento) => !estaEnPantalla(elemento)
  );
  if (!objetivos.length) return;

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;

        const elemento = entrada.target;
        observador.unobserve(elemento); // se anima una sola vez
        elemento.classList.add('es-visible');

        // Al terminar la transición se retira [data-animar]: el
        // elemento vuelve a su CSS normal y hover/active pueden
        // usar transform sin que las reglas de animación lo
        // impidan. transitionend burbujea desde los hijos, así que
        // solo se atiende cuando lo origina el propio elemento.
        function liberar() {
          window.clearTimeout(retraso);
          elemento.removeEventListener('transitionend', alTerminar);
          elemento.removeAttribute('data-animar');
          elemento.classList.remove('es-visible');
        }
        function alTerminar(evento) {
          if (evento.target === elemento) liberar();
        }
        elemento.addEventListener('transitionend', alTerminar);
        // Red de seguridad: si transitionend no llega (pestaña en
        // segundo plano, animación interrumpida), se libera igual.
        const retraso = window.setTimeout(liberar, 1200);
      });
    },
    {
      // Empieza a animar justo antes de entrar en pantalla
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.1
    }
  );

  objetivos.forEach((elemento) => {
    elemento.setAttribute('data-animar', '');
    observador.observe(elemento);
  });
}

/** ¿Está (al menos en parte) dentro de la pantalla ahora mismo? */
function estaEnPantalla(elemento) {
  const rect = elemento.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
}

/* ------------------------------------------------------------
   2) Barra de progreso de lectura (opcional, discreta)
   ------------------------------------------------------------ */
function prepararBarraProgreso() {
  const barra = document.createElement('div');
  barra.className = 'barra-progreso';
  // Decorativa: el avance de lectura ya lo conoce el usuario al
  // desplazarse, así que se oculta de los lectores de pantalla.
  barra.setAttribute('aria-hidden', 'true');
  document.body.appendChild(barra);

  let pendiente = false;
  const actualizar = () => {
    pendiente = false;
    const desplazable = document.documentElement.scrollHeight - window.innerHeight;
    const progreso =
      desplazable > 0 ? Math.min(1, Math.max(0, window.scrollY / desplazable)) : 0;
    // Solo transform: sin reflow ni posibilidad de desborde
    barra.style.transform = `scaleX(${progreso})`;
  };

  // Lectura de scroll limitada a un fotograma (rendimiento)
  const programar = () => {
    if (pendiente) return;
    pendiente = true;
    window.requestAnimationFrame(actualizar);
  };

  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('resize', programar, { passive: true });
  // Primera medición en el fotograma siguiente: tras crear la barra,
  // leer scrollHeight en el mismo instante forzaría un layout extra.
  programar();
}
