/* ============================================================
   whatsapp.js — Número y mensaje únicos de WhatsApp (Etapa 7)
   ------------------------------------------------------------
   El número se lee de <body data-whatsapp="...">, de modo que se
   puede cambiar desde el HTML sin reconstruir el sitio.
   A cada enlace se le conserva su propio mensaje (?text=...), así
   el CTA del portafolio sigue diciendo "quiero ser el primero".
   Sin JavaScript siguen funcionando los enlaces tal como están
   escritos en el HTML (mejora progresiva).
   ============================================================ */

/* Respaldo si el HTML no trae el atributo */
const NUMERO = '18094915427';
/* Mensaje predeterminado solo si el enlace no trae ?text= */
const MENSAJE = 'Hola Alvin, quiero una cotización para mi negocio.';

export function initWhatsapp() {
  const numero = (document.body.dataset.whatsapp || NUMERO).replace(/\D/g, '');
  if (!numero) return;

  document.querySelectorAll('a[href*="wa.me/"]').forEach((enlace) => {
    let texto = MENSAJE;
    try {
      texto = new URL(enlace.href).searchParams.get('text') || MENSAJE;
    } catch {
      /* href inválido: se usa el mensaje predeterminado */
    }
    enlace.href = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  });
}

