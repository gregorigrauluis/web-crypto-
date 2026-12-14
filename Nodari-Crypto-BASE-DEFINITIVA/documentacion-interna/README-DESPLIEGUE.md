> **BLOQUEO ANTES DE DESPLEGAR (4 de noviembre de 2026):** la portada publicada en `https://www.nodaricrypto.com/` no coincide con esta carpeta. La versión pública observada sigue en inglés, presenta un posicionamiento de “high-income investors”, etiquetas/calculadoras en EUR, precios descritos como demo y un módulo de newsletter pendiente. Este paquete contiene 26 HTML en español, presentación USD y no incluye newsletter. No sobrescribas el repositorio conectado a producción hasta comparar su contenido con esta versión y conservar cualquier contenido exclusivo de la web publicada. La portada actual se ha observado en `https://www.nodaricrypto.com/`.

# Nodari — despliegue, datos y seguridad

## Desplegar

1. Importa esta carpeta en Vercel como proyecto y despliega desde la raíz que contiene `index.html`, `api/` y `vercel.json`. No abras `index.html` con `file://`: los endpoints `/api/*` necesitan ejecutarse en un hosting compatible, como Vercel.
2. Conecta `nodaricrypto.com` en Vercel y verifica que el dominio tenga configuración válida y HTTPS activo.
3. Las claves, si las usas, se configuran en **Vercel → Settings → Environment Variables** y nunca dentro de archivos JavaScript o HTML. Después de cambiar variables, vuelve a desplegar.

## Estado editorial y legal

Antes de publicar o solicitar AdSense, completa los datos reales del responsable y proveedores en el aviso legal y la política de privacidad. La integración de consentimiento no está implementada en este ZIP; no añadas scripts de publicidad ni analítica hasta elegir y configurar la solución de consentimiento aplicable. El archivo `LEGAL-CHECKLIST.txt` contiene los bloqueos y `AUDITORIA-Y-PENDIENTES.md` documenta el alcance de esta revisión.

El diseño utiliza tipografía del sistema. Spectral, Inter y Roboto Mono aparecen como preferencias opcionales de la pila tipográfica si están disponibles localmente; esta versión no descarga ni incorpora archivos de esas fuentes. Se han eliminado solicitudes a Google Fonts para reducir dependencias de terceros y peticiones innecesarias.

## Datos de mercado

- **Mercado (`/api/market`)**: CoinMarketCap en USD, usando `/public-api/v3/cryptocurrency/listings/latest` cuando no hay clave. Si falla, intenta el endpoint público y después CoinGecko como proveedor alternativo. La respuesta se cachea aproximadamente 60 s en la CDN; el navegador consulta periódicamente y conserva la última respuesta cuando los proveedores fallan.
- **Gráficos (`/api/chart`)**: histórico CoinGecko a 7, 30 o 90 días, con refresco de la interfaz cada 5 min y caché compartida de 5 min para evitar llamadas excesivas. El proveedor no ofrece ticks en tiempo real en este endpoint: los valores pueden retrasarse.
- `CMC_API_KEY` (opcional): API key de CoinMarketCap. Si se configura, el servidor intenta el endpoint autenticado; si no, usa el endpoint Keyless v3. Si el proveedor principal falla, prueba el endpoint Keyless y después CoinGecko.
- `COINGECKO_API_KEY` (opcional): clave Demo de CoinGecko para el histórico.
- Las claves deben añadirse solo como variables de entorno en Vercel. No las pongas en `app.js`, `motion.js`, el HTML ni en el repositorio.

Documentación de proveedores: [CoinMarketCap Keyless API](https://coinmarketcap.com/api/documentation/pro-api-reference/keyless-public-api) · [CoinGecko API](https://docs.coingecko.com/).

## Protección activa incluida en el código

- CSP estricta para scripts, `frame-ancestors 'none'`, HSTS, `nosniff`, política de referencia limitada, permisos de navegador restringidos y cabeceras contra incrustación.
- Endpoints de API limitados a los métodos necesarios, validación de parámetros, respuesta reducida y saneada, tiempo máximo de consulta a proveedores y límites de peticiones por IP.
- Límite compartido opcional mediante Upstash Redis: configura `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` en Vercel. Sin Redis, el fallback en memoria ayuda, pero no coordina los límites entre instancias serverless.
- El endpoint de contacto valida origen, tamaño y campos, limita envíos y escapa el contenido antes de mandar el email. Para activarlo configura `RESEND_API_KEY`, `CONTACT_TO` y `CONTACT_FROM` con un remitente del dominio verificado en Resend. No se usa un remitente de demostración por defecto.
- Las respuestas de API se cachean de forma limitada y no se devuelven mensajes de error internos del proveedor.

## Pasos de despliegue recomendados para resistir abuso

1. En Vercel, activa y revisa **Firewall / WAF**. Añade reglas de rate limiting a `/api/market`, `/api/chart` y `/api/contact`, especialmente al formulario. La protección DDoS de la plataforma y las reglas WAF son complementarias al código.
2. Configura Upstash Redis para aplicar límites coordinados entre funciones. Comprueba sus cuotas y alertas.
3. Activa alertas de uso, errores y consumo del proveedor. Vigila respuestas `429` y `502`; no intentes recuperarte reintentando en bucle.
4. Mantén el dominio principal y `www` configurados y con TLS válidos antes de ampliar HSTS a todos los subdominios.
5. Revisa los formularios y las políticas antes de habilitar servicios nuevos. Si más adelante integras AdSense, tendrás que actualizar la CSP solo con los dominios oficiales que realmente necesite.

## Límites importantes

Ningún cambio de código puede garantizar que una web sea imposible de tumbar. La disponibilidad depende también del hosting, DNS, proveedor de datos, cuotas, CDN y posibles ataques volumétricos. Esta configuración reduce riesgos, pero hay que complementarla con WAF, alertas y mantenimiento.

El código que se ejecuta en el navegador (`HTML`, CSS y JavaScript de interfaz) necesariamente se puede inspeccionar desde el navegador; minificarlo u ofuscarlo no lo convierte en secreto. Las claves privadas y la lógica sensible deben permanecer en las funciones de servidor y variables de entorno, como está planteado aquí.


## Actualización de configuración — 4 de noviembre de 2026

### Moneda de mercado

La presentación de mercado y los gráficos utilizan ahora USD: `api/market.js` devuelve `quote.USD` y `api/chart.js` solicita histórico en `vs_currency=usd`. Los componentes de la portada, ticker, modal y fichas leen ese mismo formato. No combines esta versión de los scripts con una API antigua que todavía devuelva `quote.EUR`.

### Proveedores de precios sin claves

El proyecto puede intentar primero el endpoint Keyless Public de CoinMarketCap (`/public-api/v3/cryptocurrency/listings/latest?convert=USD`) y recurrir a CoinGecko como alternativa. No es obligatorio tener claves para esa modalidad, pero el acceso público tiene límites compartidos y puede responder con `429` o quedar temporalmente indisponible. CoinGecko recomienda una Demo API key para disponer de un límite más estable. Nunca incluyas claves en el navegador ni en GitHub; introdúcelas solo como variables de entorno de Vercel si decides obtenerlas.

### Formulario Resend

El `.env.example` deja preparados `CONTACT_TO` y `CONTACT_FROM` con la dirección facilitada: `contacto@nodarycripto.com`. El titular indica que el dominio de envío de Resend está verificado, pero la clave `RESEND_API_KEY` no está confirmada y no se ha probado un envío real. Antes de activar el formulario, comprueba que esa dirección existe y recibe correo, que el remitente está autorizado en Resend y configura `RESEND_API_KEY` en Vercel.

Variables del formulario:

- `RESEND_API_KEY`: secreto de Resend, obligatorio para enviar.
- `CONTACT_TO`: buzón receptor; actualmente pre-rellenado en `.env.example`.
- `CONTACT_FROM`: remitente que Resend ha verificado; actualmente pre-rellenado en `.env.example`, pendiente de comprobar en el panel.

### Limitación de rate limiting

No se ha configurado Upstash. La API conserva el límite de peticiones local en memoria como fallback; no es un contador compartido entre instancias de Vercel. Para tráfico real, añade `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` desde el panel seguro de Vercel.

### Google AdSense y consentimiento

La cuenta/sitio se declara rechazado. No se inserta el script de AdSense ni se publica una línea de `ads.txt` ficticia. Hace falta leer el motivo exacto del rechazo en AdSense, corregirlo y esperar a tener un estado que permita configurar anuncios. Tampoco se integra una CMP de forma ficticia: actualmente no hay CMP, analítica ni publicidad en el código revisado. Antes de activar anuncios a usuarios del EEE, Reino Unido o Suiza, revisa los requisitos vigentes de Google sobre CMP certificada e integración TCF.

### Identidad y documentos legales

El titular se declara persona física y comunica que tiene preparados los datos de identificación, una dirección profesional y su situación fiscal regularizada. No ha incluido los valores privados en esta copia. Por tanto, los documentos siguen siendo borradores hasta que el titular complete localmente nombre legal, dirección y demás campos que correspondan. El correo facilitado es `contacto@nodarycripto.com` y usa un dominio distinto del dominio web `nodaricrypto.com`; debe probarse el buzón y confirmar que el titular controla ese dominio.

### Idiomas

Aunque el formulario declara español e inglés completos, la copia ZIP actual contiene 26 páginas HTML y todas declaran `lang="es"`; no hay una estructura de rutas inglesas independiente. La localización completa en inglés no queda demostrada por esta entrega y debe reconciliarse antes de anunciar la web como bilingüe.

### Despliegue

Vercel sigue indicado como conectado a GitHub y Cloudflare DNS como funcional por el titular. No se ha facilitado URL del repositorio ni se ha ejecutado un despliegue en producción desde este entorno. Tras editar variables de entorno, crea un nuevo deployment: Vercel aplica los cambios a nuevas implementaciones, no a deployments existentes.
