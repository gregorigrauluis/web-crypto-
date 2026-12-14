# 06 — Campos y acciones pendientes de Nodari Crypto

**Actualizado:** 4 de noviembre de 2026

No incluyas secretos ni datos identificativos privados en el repositorio público ni en este chat. Esta lista separa lo que ya has declarado de lo que no se ha verificado técnicamente.

## A. Datos que ya has declarado

| Tema | Respuesta recibida | Estado de verificación |
|---|---|---|
| Titularidad | Persona física | Declarado; nombre legal no incluido aquí |
| Identidad legal | Datos preparados | No añadidos al proyecto; completar localmente |
| Dirección | Dirección profesional disponible | No añadida al proyecto; completar localmente |
| Situación fiscal | Registrado para la actividad correspondiente | Declarado; no se ha revisado documentación |
| Correo público / receptor / remitente | `contacto@nodarycripto.com` | Facilitado; buzón y autorización de remitente pendientes de prueba |
| Ingresos | Ninguno | Declarado por el titular |
| AdSense | Cuenta/sitio rechazado | Falta el motivo exacto de rechazo; publisher ID no facilitado |
| Resend | Dominio verificado | Declarado; variable y envío real pendientes |
| Analítica / newsletter | Ninguna | Declarado y no detectado en la copia |
| CMP | Ninguna | No detectada en la copia |
| CoinMarketCap / CoinGecko | Sin claves API | El código puede usar endpoints públicos; límites de uso externos |
| Upstash | No existe | El rate limit usa fallback local por instancia |
| Search Console | Desconocido | Pendiente de comprobar |
| Vercel / GitHub | Conectados | Declarado; no se ha desplegado desde aquí |
| Cloudflare DNS | Funciona | Declarado; no se ha consultado el panel |
| Idiomas | Español e inglés completos | **No confirmado en este ZIP:** las 26 páginas HTML usan `lang="es"` y no hay rutas inglesas separadas |
| Afiliación | No | Declarado |
| Patrocinios | Previstos | No activos según la respuesta |
| Moneda | USD | Aplicada en API, tarjetas, ticker y gráficos del paquete actualizado |

## B. Campos privados que debes completar localmente

1. Nombre y apellidos legales del titular.
2. Dirección profesional o domicilio/establecimiento que deba figurar conforme a la LSSI.
3. Identificador fiscal solo si, tras revisión jurídica/fiscal, corresponde incluirlo en la información pública.
4. Datos registrales solo si existen o son exigibles.
5. Si se ha designado DPD o si existe obligación de hacerlo.

La plantilla `07-PLANTILLA-DATOS-PRIVADOS.local.example.txt` puede copiarse como `LEGAL-DRAFTS/datos-titular.local.txt`. Ese nombre está incluido en `.gitignore`; no subas la copia rellenada a GitHub. Los documentos no se consideran definitivos hasta que los campos necesarios se incorporen localmente y se revisen.

## C. Correo y Resend

- El correo recibido es `contacto@nodarycripto.com`. Usa un dominio distinto de `nodaricrypto.com`; no se ha corregido porque se ha facilitado dos veces.
- Comprueba que tienes acceso al buzón y que recibe un mensaje desde una cuenta externa. El correo usa `nodarycripto.com`, no `nodaricrypto.com`; verifica que ese dominio te pertenece o que tienes autorización y control sobre él.
- En el panel de Resend, verifica que el dominio del remitente aparece como verificado y que esa dirección concreta está autorizada como `From`.
- `RESEND_API_KEY` no está confirmada. Añádela solo a Vercel → Project → Settings → Environment Variables, con entorno Production (y Preview si procede).
- `CONTACT_TO` y `CONTACT_FROM` están pre-rellenadas en `.env.example` con el correo facilitado. Ajusta esos valores si el panel de Resend confirma otra dirección.
- Tras crear un nuevo deployment, envía un mensaje desde `/pages/contacto.html` y confirma que llega al buzón. Mientras esto no pase, el formulario no se considera operativo.

## D. Mercado y controles técnicos

- No hace falta una clave CoinMarketCap para la ruta Keyless Public compatible; el proyecto puede recurrir a CoinGecko. Las llamadas públicas pueden tener límites compartidos y fallar temporalmente.
- Las variables opcionales para una cuenta autenticada son `CMC_API_KEY` y `COINGECKO_API_KEY`; introducirlas solo en Vercel, nunca en el navegador.
- Upstash no está configurado. Para un rate limit compartido entre instancias, crea una base Redis en Upstash y guarda `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` en Vercel. No es imprescindible para que el código funcione, pero el fallback en memoria no coordina instancias.
- Moneda de presentación: USD. El frontend ya no debe leer `quote.EUR`; la respuesta esperada es `quote.USD`.

## E. AdSense y consentimiento

- El estado declarado es rechazado. Descarga o copia el motivo exacto que aparece en AdSense Policy Center / Sites; no vuelvas a solicitar revisión antes de corregirlo.
- El ZIP no contiene un publisher ID real, el script de anuncios ni una línea activa de `ads.txt`; se mantienen sin inventar.
- La CMP sigue sin instalarse. Antes de servir anuncios personalizados a usuarios del EEE, Reino Unido o Suiza, Google exige CMP certificada por Google e integrada con IAB TCF. Comprueba la lista oficial actualizada: https://support.google.com/adsense/answer/13554116?hl=es
- La cuenta de AdSense debe estar a nombre de una persona que cumpla los requisitos de edad de Google. Si el editor es menor de 18 años, Google indica que el padre, madre o tutor debe registrar su propia cuenta y recibirá los pagos: https://support.google.com/adsense/answer/14230?hl=es
- No instales un banner simulado. Cuando elijas una CMP certificada, se integrará el código real y un acceso persistente a preferencias/retirada.

## F. Privacidad, idioma y pruebas de producción

- No se usan cookies ni Web Storage para la caché de mercado en este paquete; los datos permanecen en memoria de la página. La producción aún debe inspeccionarse con navegador limpio y pestaña de almacenamiento.
- La privacidad debe identificar los encargados reales, región y transferencias, bases jurídicas y criterios de conservación de mensajes y logs. No se han inventado estos detalles.
- El usuario declara español e inglés completos, pero el paquete actual no incluye rutas HTML inglesas. Hay que proporcionar la versión inglesa o confirmar que el ZIP que se está desplegando no es el paquete bilingüe.
- Google Search Console: comprobar que `https://www.nodaricrypto.com/` está verificado y que el sitemap `/sitemap.xml` está enviado.
- Tras el despliegue, verificar `/api/market`, `/api/chart?id=bitcoin&days=30`, `/api/contact` y el estado HTTP de las 26 páginas. No asumir que el funcionamiento local prueba el dominio real.

## G. Fuentes oficiales

- LSSI, Ley 34/2002: https://www.boe.es/eli/es/l/2002/07/11/34/con
- RGPD: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- AEPD, guía de cookies: https://www.aepd.es/guias/guia-cookies.pdf
- Google AdSense, CMP certificadas: https://support.google.com/adsense/answer/13554116?hl=es
- Google AdSense, elegibilidad de edad: https://support.google.com/adsense/answer/14230?hl=es
- CoinMarketCap Keyless API: https://coinmarketcap.com/api/documentation/pro-api-reference/keyless-public-api
- CoinGecko Demo API: https://support.coingecko.com/articles/9471335603-user-guide-how-to-sign-up-for-coingecko-demo-api-and-generate-an-api-key
- Vercel environment variables: https://vercel.com/docs/environment-variables
