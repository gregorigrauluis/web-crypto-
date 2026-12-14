# Nodari Crypto — acciones concretas pendientes para producción

**Estado:** paquete actualizado localmente; el despliegue está bloqueado hasta reconciliar la versión publicada con el repositorio GitHub.

## 0. Antes de sustituir archivos — obligatorio

La web pública observada en `https://www.nodaricrypto.com/` no coincide con el paquete: producción muestra una home en inglés, enfoque de mercados US/Canada/UK/Australia/Germany, calculadoras con referencias a EUR, precios/demo rates y un módulo de newsletter cuyo proveedor aparece pendiente. Esta carpeta contiene 26 páginas HTML en español, precios y gráficos USD y no contiene newsletter.

**Envíame el enlace del repositorio GitHub conectado a Vercel** (solo URL pública o nombre de repo; nunca contraseña, token ni clave), o adjunta una exportación ZIP actual de ese repositorio. Hay que comparar archivos y preservar contenido de producción antes de publicar. No despliegues esta copia sobre la web actual todavía.

El dominio sin `www` redirige a `https://www.nodaricrypto.com/`; canonical, Open Graph y sitemap de este paquete se han alineado a `www`. Mantén la redirección y el host principal coherentes.

## 1. Confirmar el correo — bloqueo para el formulario

El correo facilitado tres veces es `contacto@nodarycripto.com`. El dominio del correo (`nodarycripto.com`) no coincide con el dominio web (`nodaricrypto.com`). No se cambió automáticamente.

1. Confirma que el dominio `nodarycripto.com` es tuyo o que tienes autorización y control sobre él. Si el dominio correcto pretendía ser `nodaricrypto.com`, corrígelo en Resend y en las variables de entorno; no basta con cambiar el texto visible.
2. Confirma con tu proveedor de correo que existe el buzón `contacto@nodarycripto.com` y que puede recibir un mensaje externo. Resend es el servicio de envío del formulario; verificar un dominio de envío no crea por sí solo un buzón de entrada.
3. En Resend, verifica que el dominio exacto del remitente está autorizado. El valor `CONTACT_FROM` debe pertenecer al dominio verificado en Resend.
4. En Vercel → Project → Settings → Environment Variables, añade `RESEND_API_KEY` como secreto para Production. Configura también `CONTACT_TO` y `CONTACT_FROM` con direcciones que realmente funcionen.
5. Guarda y crea un nuevo deployment. Las variables nuevas no se aplican a deployments ya creados.
6. Prueba el formulario en producción con un mensaje de prueba y confirma su llegada al buzón. Comprueba que la respuesta al remitente use `Reply-To` del visitante.

No pegues la clave API en el chat ni en GitHub.

## 2. Completar los datos legales localmente — bloqueo para publicar textos definitivos

En `LEGAL-DRAFTS/07-PLANTILLA-DATOS-PRIVADOS.local.example.txt`:

1. Haz una copia local con el nombre `datos-titular.local.txt`.
2. Completa en tu ordenador el nombre legal, dirección profesional o establecimiento que corresponda, datos registrales si aplican, y el correo definitivo.
3. No compartas aquí DNI/NIF, domicilio particular, documentos ni datos bancarios. No publiques identificadores fiscales por defecto; confirma con un profesional qué información debe aparecer públicamente para tu situación concreta.
4. Incorpora los datos aprobados a `01-aviso-legal.md` y `02-politica-de-privacidad.md` en tu copia local.
5. Antes de publicar, confirma con los contratos y paneles de los proveedores las entidades contratantes, subencargados, regiones de tratamiento/transferencias y los plazos o criterios reales de conservación de mensajes y logs. La situación fiscal se declara como registrada, pero no se ha revisado documentación ni se ofrece asesoramiento fiscal.
6. Pide una revisión jurídica de los textos finales para la actividad real. Los documentos incluidos son borradores y no deben presentarse como asesoramiento o certificación legal.

El nombre `datos-titular.local.txt` está incluido en `.gitignore`; no lo subas al repositorio.

## 3. CMP y cookies — bloqueo antes de activar anuncios

1. Elige una CMP de la lista vigente de plataformas certificadas por Google, compatible con IAB TCF.
2. Configura idioma y regiones donde se mostrarán anuncios; declara solo proveedores que realmente se usen.
3. La elección debe ofrecer aceptar y rechazar con visibilidad equivalente, gestionar preferencias y permitir cambiar o retirar el consentimiento.
4. Integra el código real de la CMP y su mecanismo de bloqueo previo. No utilices un banner HTML falso ni actives etiquetas no esenciales antes de que exista la base válida correspondiente.
5. Tras la integración, examina el sitio con un navegador limpio antes y después de elegir cada opción e inventaría cookies/local storage reales. Actualiza la política.

Google exige CMP certificada por Google integrada con IAB TCF para servir anuncios personalizados a usuarios del EEE, Reino Unido y Suiza. La certificación no garantiza por sí sola el cumplimiento completo de la normativa local.

## 4. AdSense — bloqueado por rechazo previo

1. En AdSense → Sitios / Policy Centre, copia el motivo exacto del rechazo y la página o política a la que se refiere. Comparte solo el texto del motivo, ocultando dirección, identificadores y datos de pago.
2. No vuelvas a solicitar revisión hasta haber corregido el problema y completado páginas legales, consentimiento, contenido y funcionamiento.
3. La cuenta se declara rechazada; no se facilitó publisher ID. Por eso `ads.txt` no incluye una línea de vendedor inventada ni se instala ningún script de anuncios.
4. Cuando Google proporcione un ID de editor válido y la web sea elegible, añade el registro `ads.txt` exactamente con la sintaxis que indique AdSense.
5. La titularidad de AdSense debe cumplir la edad mínima de Google (18 años). Si quien gestiona el sitio no cumple la edad mínima, la cuenta la debe registrar un padre, madre o tutor con su propia cuenta, y los pagos se abonan al adulto. No se debe falsear la edad ni la identidad.

Google pide contenido propio, original, útil y atractivo para una audiencia concreta. No añadas páginas en masa ni artículos genéricos para aumentar el volumen; resuelve los problemas de calidad editorial que motivaron el rechazo.

## 5. Mercado y gráficos — puede probarse sin claves, sujeto a límites de proveedor

- No es obligatorio crear `CMC_API_KEY` para la ruta Keyless Public que intenta ahora el servidor. Esta API pública comparte una bolsa de límites por IP y puede responder 429; en ese caso el código intenta CoinGecko.
- Para un uso más estable de CoinGecko, puedes generar una Demo API key y añadir `COINGECKO_API_KEY` en Vercel. Es opcional para la configuración inicial.
- El endpoint de históricos usa CoinGecko. Si hay límites o indisponibilidad, el gráfico mostrará error en lugar de inventar datos.
- Verifica después del deployment: `/api/market` y `/api/chart?id=bitcoin&days=30`. La respuesta del mercado debe contener `quote.USD`; no debe contener cotizaciones EUR usadas por la UI.

## 6. Límite de peticiones compartido (recomendado)

Upstash no está configurado. El código mantiene un fallback de rate limit en memoria por instancia; no coordina límites entre todas las funciones serverless.

Si quieres un límite compartido: crea una base Redis en Upstash y guarda `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` directamente en Vercel → Settings → Environment Variables. No copies el token en el repositorio. Crea un nuevo deployment y comprueba respuestas de la API.

## 7. Google Search Console

1. En Search Console, comprueba si está verificada la propiedad del dominio.
2. Si usas una propiedad de dominio, añade el registro TXT que Google te proporciona en Cloudflare → DNS → Records. No compartas el token de verificación.
3. Comprueba que el dominio preferido sea `www.nodaricrypto.com` o ajusta la redirección y canonical si eliges el apex.
4. Envía el sitemap `https://www.nodaricrypto.com/sitemap.xml` y revisa páginas excluidas o errores de rastreo.

## 8. Idiomas — discrepancia que hay que resolver

Las respuestas indican que el sitio debe estar completo en español e inglés. Este ZIP contiene 26 páginas `lang="es"` y no incluye rutas inglesas independientes; la portada pública observada está en inglés. Hace falta el repositorio actual para conservar y alinear ambas versiones. No se debe afirmar que el ZIP es bilingüe.

## 9. Pruebas finales en producción

- Home y todas las páginas cargan por HTTPS.
- `/api/market` devuelve datos recientes, fuente y `quote.USD` reales.
- `/api/chart?id=bitcoin&days=30` devuelve puntos válidos.
- Formulario envía y recibe correo real.
- Consentimiento se guarda y puede retirarse; no se cargan etiquetas que requieren consentimiento antes de la elección.
- No hay newsletter si no se ha configurado ni solicitado.
- `ads.txt` contiene solo el publisher ID real si procede.
- Verifica sitemap, robots, canonicals, redirecciones, 404, móvil, consola y Core Web Vitals.

La entrega actual no se ha desplegado en producción y no puede certificar estas comprobaciones externas.
