/* ============================================================
   formulario.js — Formulario de contacto y cotización (Etapa 8)
   ------------------------------------------------------------
   1) Prellenado (Etapa 7): al elegir un paquete se completan el
      tipo de proyecto y el mensaje, sin pisar lo que escriba
      el visitante.
   2) Validación en tiempo real en español: los atributos
      nativos (required, type=email, minlength, maxlength)
      permanecen en el HTML; con JS activo se añade novalidate
      para mostrar nuestros mensajes, y sin JS manda el navegador.
   3) Envío con estados cargando / éxito / error anunciados por
      aria-live, sanitización básica, trampa antispam (honeypot)
      y bloqueo de doble clic.
   ============================================================ */

/* Endpoint de envío: se lee del atributo action del <form>.
   Así funciona también sin JavaScript (envío nativo del navegador) y
   se cambia en un solo sitio del HTML, sin reconstruir el sitio.
   - Formspree: https://formspree.io/f/TU_ID (plan gratis)
   - Endpoint propio: cualquier URL que acepte POST JSON con
     cabecera CORS habilitada. */
const ACCION_POR_DEFECTO = 'https://formspree.io/f/mzegbkkb';

/* Paquete → valor del select "Tipo de proyecto" */
const SERVICIO_DEL_PAQUETE = {
  esencial: 'landing',          // Esencial = landing page de 1 página
  profesional: 'corporativo',   // Profesional = sitio de varias secciones
  negocio: 'tienda'             // Negocio = tienda online
};

/* Reglas de validación: cada "aviso" se muestra bajo su campo.
   "ok" recibe el valor (y el campo, para checkboxes). */
const REGLAS = [
  {
    id: 'nombre',
    aviso: 'Escribe tu nombre (mínimo 2 letras).',
    ok: (valor) => valor.trim().length >= 2
  },
  {
    id: 'email',
    aviso: 'Escribe un correo válido, por ejemplo: juan@negocio.com',
    ok: (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim())
  },
  {
    id: 'telefono',
    aviso: 'Escribe un teléfono válido (7 dígitos o más), por ejemplo: 809-491-5427.',
    ok: (valor) => /^[\d\s()+.-]+$/.test(valor.trim()) && valor.replace(/\D/g, '').length >= 7
  },
  {
    id: 'servicio',
    aviso: 'Selecciona el tipo de proyecto.',
    ok: (valor) => valor !== ''
  },
  {
    id: 'presupuesto',
    aviso: 'Selecciona un rango de presupuesto.',
    ok: (valor) => valor !== ''
  },
  {
    id: 'mensaje',
    aviso: 'Cuéntame un poco más sobre tu proyecto (mínimo 10 caracteres).',
    ok: (valor) => valor.trim().length >= 10
  },
  {
    id: 'consentimiento',
    aviso: 'Debes aceptar el aviso de privacidad para continuar.',
    ok: (valor, campo) => campo.checked
  }
];

/* ------------------------------------------------------------
   Utilidades de estado por campo
   ------------------------------------------------------------ */
const avisoDe = (campo) => document.getElementById(`${campo.id}-error`);

function mostrarError(campo, texto) {
  campo.setAttribute('aria-invalid', 'true');
  const aviso = avisoDe(campo);
  if (aviso) {
    aviso.textContent = texto;
    aviso.hidden = false;
  }
}

function limpiarError(campo) {
  campo.removeAttribute('aria-invalid');
  const aviso = avisoDe(campo);
  if (aviso) {
    aviso.textContent = '';
    aviso.hidden = true;
  }
}

function limpiarTodosLosErrores(formulario) {
  formulario.querySelectorAll('[aria-invalid]').forEach(limpiarError);
}

/* Validación de un campo según su regla; devuelve si es válido. */
function validarCampo(campo, regla) {
  const valor = campo.type === 'checkbox' ? '' : campo.value;
  const valido = regla.ok(valor, campo);
  if (valido) limpiarError(campo);
  else mostrarError(campo, regla.aviso);
  return valido;
}

/* Valida todos los campos; devuelve el primero inválido (para
   enfocarlo) o null si todo está listo. */
function validarTodo(formulario) {
  let primeroInvalido = null;
  for (const regla of REGLAS) {
    const campo = formulario.querySelector(`#${regla.id}`);
    if (!campo) continue;
    if (!validarCampo(campo, regla) && !primeroInvalido) primeroInvalido = campo;
  }
  return primeroInvalido;
}

/* ------------------------------------------------------------
   Sanitización básica
   Quita etiquetas HTML y signos sueltos de marcado, normaliza
   espacios (saltos de línea solo en el mensaje) y recorta.
   El resto del texto del visitante se conserva tal cual.
   ------------------------------------------------------------ */
function sanitizar(valor, multilinea) {
  let texto = String(valor).replace(/<[^>]*>/g, '').replace(/[<>]/g, '');
  texto = multilinea
    ? texto.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n')
    : texto.replace(/\s+/g, ' ');
  return texto.trim();
}

/* ------------------------------------------------------------
   Región de estado (cargando / éxito / error)
   role="status" + aria-live="polite" anuncia el cambio de texto.
   ------------------------------------------------------------ */
function mostrarEstado(estado, tipo, texto) {
  estado.className = `formulario__estado${tipo ? ` is-${tipo}` : ''}`;
  estado.textContent = texto;
}

/* ------------------------------------------------------------
   1) Prellenado por paquete (Etapa 7, sin cambios de comportamiento)
   ------------------------------------------------------------ */
function prepararPrefill(select, mensaje) {
  // En cuanto el visitante escribe, el mensaje deja de ser
  // "automático" y este módulo ya no lo vuelve a tocar.
  mensaje.addEventListener('input', () => {
    delete mensaje.dataset.rellenoAutomatico;
  });

  document.querySelectorAll('a[data-paquete]').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      const servicio = SERVICIO_DEL_PAQUETE[enlace.dataset.paquete];
      if (servicio) select.value = servicio;

      // Nombre y precio se leen de la tarjeta para que, si se
      // cambian los precios, el mensaje quede al día.
      const tarjeta = enlace.closest('.paquete');
      const nombre = tarjeta ? tarjeta.querySelector('h3') : null;
      const precio = tarjeta ? tarjeta.querySelector('.paquete__precio span:last-child') : null;

      const vacio = !mensaje.value.trim();
      const nuestro = mensaje.dataset.rellenoAutomatico === 'true';
      if (vacio || nuestro) {
        const detalle = precio ? ` (desde ${precio.textContent.trim()})` : '';
        mensaje.value = `Me interesa el paquete ${nombre ? nombre.textContent.trim() : ''}${detalle}. ¿Cuál es el siguiente paso?`;
        mensaje.dataset.rellenoAutomatico = 'true';
      }

      // Si el campo venía marcado como inválido y ahora cumple, se limpia.
      if (select.value) limpiarError(select);
      if (mensaje.value.trim().length >= 10) limpiarError(mensaje);

      // El foco se aplica en el siguiente ciclo: la navegación por
      // ancla a #contacto (acción por defecto del enlace) se ejecuta
      // después de este listener y el navegador devuelve el foco al
      // documento; con setTimeout queda sobre el select ya llegado.
      // preventScroll evita pelear con el desplazamiento suave.
      setTimeout(() => select.focus({ preventScroll: true }), 0);
    });
  });
}

/* ------------------------------------------------------------
   2) Validación en tiempo real
   ------------------------------------------------------------ */
function prepararValidacion(formulario) {
  // Con JS activo mostramos nuestros mensajes en español;
  // sin JS no se toca y manda la validación nativa del navegador.
  formulario.noValidate = true;

  for (const regla of REGLAS) {
    const campo = formulario.querySelector(`#${regla.id}`);
    if (!campo) continue;

    // Al salir del campo se valida siempre; mientras se corrige
    // un error ya mostrado, se revalida en cada pulsación (nunca
    // se reclama al usuario la primera vez que escribe).
    campo.addEventListener('blur', () => validarCampo(campo, regla));
    const revalidar = () => {
      if (campo.getAttribute('aria-invalid') === 'true') validarCampo(campo, regla);
    };
    campo.addEventListener('input', revalidar);
    campo.addEventListener('change', revalidar);
  }
}

/* ------------------------------------------------------------
   3) Envío con estados + antispam
   ------------------------------------------------------------ */
function prepararEnvio(formulario) {
  const boton = document.getElementById('formulario-enviar');
  const estado = document.getElementById('formulario-estado');
  const trampa = document.getElementById('empresa-web');
  if (!boton || !estado) return;

  const accion = formulario.getAttribute('action') || ACCION_POR_DEFECTO;
  let enviando = false;

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (enviando) return; // doble clic o doble envío: solo uno en vuelo

    // a) Nada se envía sin pasar toda la validación
    const primeroInvalido = validarTodo(formulario);
    if (primeroInvalido) {
      mostrarEstado(estado, '', 'Revisa los campos marcados antes de enviar.');
      primeroInvalido.focus();
      return;
    }

    // b) Trampa antispam: las personas no la ven; si está rellena
    //    es un bot → se finge el éxito sin tocar la red.
    if (trampa && trampa.value.trim() !== '') {
      mostrarEstado(estado, 'exito', '¡Listo! Tu mensaje se envió correctamente. Te respondo hoy mismo.');
      formulario.reset();
      return;
    }

    // c) Recopilación + sanitización (el campo trampa no viaja)
    const datos = {};
    for (const [clave, valor] of new FormData(formulario)) {
      if (clave === 'empresa_web') continue;
      datos[clave] = sanitizar(valor, clave === 'mensaje');
    }

    // d) Estado: cargando (bloquea el botón mientras hay envío)
    enviando = true;
    const textoOriginal = boton.textContent;
    boton.disabled = true;
    boton.classList.add('is-cargando');
    boton.textContent = 'Enviando…';
    mostrarEstado(estado, 'cargando', 'Enviando tu mensaje…');

    let exito = false;
    try {
      const respuesta = await fetch(accion, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(datos)
      });
      if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);

      exito = true;
      mostrarEstado(estado, 'exito', '¡Listo! Tu mensaje se envió correctamente. Te respondo hoy mismo.');
      formulario.reset();
      limpiarTodosLosErrores(formulario);
      // Página de cierre con la alternativa por WhatsApp
      setTimeout(() => window.location.assign('gracias.html'), 1400);
    } catch {
      // e) Error de red o del servidor: los datos se conservan
      //    para que la persona solo tenga que reintentar.
      mostrarEstado(estado, 'error', 'No se pudo enviar tu mensaje. Revisa tu conexión e inténtalo de nuevo');
      const enlace = document.querySelector('a[href*="wa.me"]');
      if (enlace) {
        const otro = enlace.cloneNode(true);
        otro.textContent = 'o escríbeme directo por WhatsApp';
        estado.append(' ', otro, '.');
      } else {
        estado.append('.');
      }
    } finally {
      enviando = false;
      boton.classList.remove('is-cargando');
      boton.textContent = textoOriginal;
      // Tras el éxito se espera la redirección: no se reenvía.
      if (!exito) boton.disabled = false;
    }
  });
}

/* ------------------------------------------------------------
   Inicio
   ------------------------------------------------------------ */
export function initFormulario() {
  const formulario = document.getElementById('formulario-contacto');
  if (!formulario) return;

  const select = formulario.querySelector('#servicio');
  const mensaje = formulario.querySelector('#mensaje');
  if (select && mensaje) prepararPrefill(select, mensaje);

  prepararValidacion(formulario);
  prepararEnvio(formulario);
}
