/* ============================================================
   main.js — Punto de entrada del sitio
   Importa e inicializa cada módulo. Al añadir lógica nueva en
   etapas posteriores, se agrega aquí su import e inicialización.
   ============================================================ */

import { initNavegacion } from './navegacion.js';
import { initAnimaciones } from './animaciones.js';
import { initAcordeon } from './acordeon.js';
import { initModal } from './modal.js';
import { initFiltros } from './filtros.js';
import { initFormulario } from './formulario.js';
import { initWhatsapp } from './whatsapp.js';
import { initVolverArriba } from './volver-arriba.js';

// Espera a que el HTML esté listo antes de tocar el DOM
document.addEventListener('DOMContentLoaded', () => {
  initNavegacion();
  initAnimaciones();
  initAcordeon();
  initModal();
  initFiltros();
  initFormulario();
  initWhatsapp();
  initVolverArriba();
});
