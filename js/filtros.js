/* ============================================================
   filtros.js — Filtro del portafolio por categoría (Etapa 7)
   ------------------------------------------------------------
   Botones de la sección #proyectos (todos/landing/tienda/
   corporativo). La categoría de cada tarjeta vive en su
   atributo data-categoria. Cada botón usa aria-pressed como
   conmutador (teclado y táctil de serie con <button>) y el
   resultado se anuncia con role="status" (lectores de pantalla).
   Con prefers-reduced-motion el cambio es instantáneo.
   Si JavaScript falla, todos los proyectos siguen visibles.
   ============================================================ */

const CLASE_SALIENDO = 'filtro-saliendo';
const CLASE_OCULTA = 'filtro-oculta';
const CLASE_ENTRANDO = 'filtro-entrando';
const DURACION_MS = 140; // ≈ --transicion-rapida (variables.css)

export function initFiltros() {
  const grupo = document.querySelector('.filtros');
  const rejilla = document.querySelector('#proyectos .rejilla');
  const estado = document.querySelector('.filtros__estado');
  if (!grupo || !rejilla) return;

  const botones = [...grupo.querySelectorAll('.filtro')];
  const tarjetas = [...rejilla.querySelectorAll('.tarjeta--proyecto[data-categoria]')];
  if (!botones.length || !tarjetas.length) return;

  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Un temporizador por tarjeta para poder cancelarlo si el
  // usuario cambia de filtro a mitad de la transición.
  const temporizadores = new Map();

  const anunciar = (visibles) => {
    if (estado) estado.textContent = `Mostrando ${visibles} de ${tarjetas.length} proyectos.`;
  };

  const cancelar = (tarjeta) => {
    const id = temporizadores.get(tarjeta);
    if (id !== undefined) {
      window.clearTimeout(id);
      temporizadores.delete(tarjeta);
    }
  };

  const ocultar = (tarjeta) => {
    if (tarjeta.classList.contains(CLASE_OCULTA)) return;
    cancelar(tarjeta);
    const terminar = () => {
      tarjeta.classList.remove(CLASE_SALIENDO);
      tarjeta.classList.add(CLASE_OCULTA);
      temporizadores.delete(tarjeta);
    };
    if (sinMovimiento) return terminar();
    tarjeta.classList.add(CLASE_SALIENDO);
    temporizadores.set(tarjeta, window.setTimeout(terminar, DURACION_MS));
  };

  const mostrar = (tarjeta) => {
    cancelar(tarjeta); // corta la salida en curso si la hay
    const estabaOculta = tarjeta.classList.contains(CLASE_OCULTA);
    tarjeta.classList.remove(CLASE_OCULTA, CLASE_SALIENDO);
    // Si no estaba oculta es que estaba SALIENDO a mitad de
    // transición: quitar las clases ya la recupera. Con movimiento
    // reducido la restauración es directa, sin animación.
    if (!estabaOculta || sinMovimiento) return;
    // Fade de entrada con keyframes (gana a cualquier opacity
    // pendiente de las animaciones de la Etapa 6 durante 140 ms).
    tarjeta.classList.add(CLASE_ENTRANDO);
    const limpiar = () => tarjeta.classList.remove(CLASE_ENTRANDO);
    tarjeta.addEventListener('animationend', limpiar, { once: true });
    window.setTimeout(limpiar, DURACION_MS + 160); // red de seguridad
  };

  const aplicar = (categoria) => {
    botones.forEach((boton) =>
      boton.setAttribute('aria-pressed', String(boton.dataset.filtro === categoria))
    );
    let visibles = 0;
    tarjetas.forEach((tarjeta) => {
      const coincide = categoria === 'todos' || tarjeta.dataset.categoria === categoria;
      if (coincide) {
        visibles += 1;
        mostrar(tarjeta);
      } else {
        ocultar(tarjeta);
      }
    });
    anunciar(visibles);
  };

  grupo.addEventListener('click', (evento) => {
    const boton = evento.target.closest('.filtro');
    if (!boton || !grupo.contains(boton)) return;
    aplicar(boton.dataset.filtro);
  });

  // Estado inicial coherente con el HTML (Todo pulsado, todo visible)
  anunciar(tarjetas.length);
}
