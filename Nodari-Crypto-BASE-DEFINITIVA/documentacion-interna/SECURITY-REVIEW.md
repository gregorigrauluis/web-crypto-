# Revisión de seguridad — Nodari Crypto

**Fecha de revisión:** 30 octubre 2026  
**Objeto:** copia local del ZIP `nodari-pro-seo-country-plan.zip`, después de las modificaciones enumeradas en `AUDITORIA-Y-PENDIENTES.md`.

## Resultado ejecutivo

La estructura de seguridad del código es razonable para un prototipo estático con funciones serverless, pero **no debe considerarse una certificación ni una auditoría de penetración**. No se ha probado el dominio publicado, no se han ejecutado pruebas de carga ni se han verificado en vivo los proveedores de mercado. La protección real depende también de la configuración de Vercel, DNS, WAF, variables de entorno y proveedores.

## Controles que aparecen en el código

- Las credenciales de CoinMarketCap, CoinGecko, Upstash y Resend se leen desde variables de entorno del servidor. No se han detectado claves reales en el ZIP.
- `/api/market` y `/api/chart` aceptan solo `GET`, verifican parámetros/listas permitidas, limitan la respuesta, establecen tiempos máximos y no exponen errores internos de los proveedores.
- `/api/market` intenta CoinMarketCap Keyless v3 y después CoinGecko. Si no obtiene datos válidos devuelve `502`; no genera precios sintéticos.
- `/api/chart` restringe las monedas y ventanas temporales a listas explícitas. No atribuye al servidor una hora de consulta como si fuese la marca de tiempo de un proveedor.
- `/api/contact` acepta solo `POST`, compara el origen con el host, limita tamaño y frecuencia, valida campos, incluye honeypot y escapa contenido antes de formar el correo. El envío queda desactivado (`503`) hasta que estén configuradas las tres variables `RESEND_API_KEY`, `CONTACT_TO` y `CONTACT_FROM`.
- `api/_guard.js` utiliza Upstash para un contador compartido si están configuradas ambas variables. Si Redis falla o no está configurado, recurre a un mapa local por instancia; este respaldo **no es un límite global fiable** en serverless.
- `vercel.json` define CSP, HSTS, `nosniff`, `X-Frame-Options`, Referrer-Policy, Permissions-Policy, COOP/CORP y noindex para API.
- `.gitignore` excluye `.env`, variables locales de Vercel, dependencias y logs. `.env.example` contiene nombres de variables vacíos, no credenciales.

## Pruebas ejecutadas

- `node --check` para los scripts de interfaz y todas las funciones API.
- Pruebas controladas de API con `fetch` simulado: respuesta normal y rechazos por método/parámetros para mercado y gráficos; bloqueo de origen ajeno y `503` sin configuración de correo para contacto.
- Revisión estática de `vercel.json`, endpoints, contenido del ZIP y ficheros de configuración.

Las pruebas simuladas validan ramas de código concretas; **no demuestran** conectividad real, cuotas, latencia, entrega de emails ni funcionamiento del despliegue.

## Riesgos y acciones pendientes

1. **WAF y DDoS:** activar/revisar Vercel Firewall/WAF y las protecciones de plataforma. Un rate limit dentro de una función no puede evitar por sí solo un ataque volumétrico al dominio.
2. **Rate limit distribuido:** configurar Upstash Redis y probar su funcionamiento, límites y alertas. El fallback en memoria no coordina instancias.
3. **Proveedores:** después del despliegue, probar `/api/market` y `/api/chart`, revisar errores `429`/`502`, cuotas y condiciones de los proveedores.
4. **Correo:** configurar un remitente verificado, destinatario real y clave de Resend en Vercel; hacer pruebas de envío y recepción. No compartir secretos en el repositorio ni en chats.
5. **Cabeceras y dominio:** verificar en el dominio efectivo la CSP, HSTS, HTTPS, redirecciones `www`/apex y cabeceras de respuesta. No extender HSTS a subdominios sin confirmar que todos usan HTTPS.
6. **Entradas y abuso:** realizar pruebas de abuso y de carga externas, con límites y autorización del titular del hosting.
7. **Dependencias:** revisar periódicamente proveedores, runtime y documentación. La versión actual no declara un `package.json` ni dependencias npm instaladas.

## Límites de esta revisión

No se han realizado pentest, escaneo externo, prueba de carga, análisis de dependencias automatizado, revisión del panel Vercel ni verificación de DNS/TLS de producción. No se ha medido la disponibilidad real ni se garantiza que el sitio sea invulnerable. La seguridad no se consigue ocultando/minificando el JavaScript: cualquier código enviado al navegador puede inspeccionarse. Los secretos deben permanecer en el servidor.
