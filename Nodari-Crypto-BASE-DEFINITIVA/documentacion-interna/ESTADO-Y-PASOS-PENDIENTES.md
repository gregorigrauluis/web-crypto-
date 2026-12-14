# Estado del paquete Nodari Crypto — 4 noviembre 2026

## Bloqueo: versión publicada distinta

La portada pública observada en `https://www.nodaricrypto.com/` no coincide con este ZIP: la versión publicada está en inglés, tiene posicionamiento para cinco mercados de alto poder adquisitivo, campos de precio en EUR, importes demo y un formulario de newsletter cuyo proveedor figura pendiente. Este ZIP tiene páginas en español, cotizaciones y gráficos previstos en USD y no contiene newsletter. No desplegar sustituyendo producción hasta comparar el repositorio de GitHub y decidir qué contenido conservar.

El dominio sin `www` redirige actualmente a `https://www.nodaricrypto.com/`; por coherencia, canonical, Open Graph y sitemap de este paquete se han alineado a `www`.

## Lo incorporado

- Moneda de mercado cambiada a USD en endpoints, cotizaciones normalizadas, tarjetas, ticker, modal, fichas, conversor y gráficos históricos.
- Retirada de `sessionStorage` de la caché del ticker; los datos se quedan en memoria de página.
- `.env.example` incluye `CONTACT_TO` y `CONTACT_FROM` con `contacto@nodarycripto.com`; la clave secreta se deja vacía.
- Borradores legales revisados con las respuestas del titular, bilingües y con marcadores solo para datos que no se han facilitado.
- Plantilla local para identidad privada y regla `.gitignore` para no subir el fichero rellenado.
- Política de cookies y privacidad actualizadas para describir el nuevo comportamiento del navegador.
- `ads.txt` permanece sin vendedores activos y sin IDs ficticios.

## Estado recibido del titular

- Persona física; identidad y dirección profesional preparadas; situación fiscal declarada como registrada. Los datos privados no se han compartido y no están insertados.
- Email: `contacto@nodarycripto.com`. Se conserva exactamente como facilitado. Su dominio no coincide con el dominio web `nodaricrypto.com`; hay que comprobar titularidad/control del dominio, entrega del buzón y autorización del remitente. No se autocorrige.
- Ingresos: ninguno; afiliación: no; patrocinios: previstos, no activos según el titular.
- AdSense: rechazado; publisher ID ausente y motivo de rechazo no facilitado. Sin script publicitario y sin CMP.
- Resend: dominio declarado como verificado; clave no confirmada y prueba no ejecutada. La verificación de envío no crea por sí sola un buzón receptor.
- Sin claves CMC/CG, sin Upstash. Search Console desconocido. Vercel/GitHub conectado y DNS Cloudflare operativo según el titular.
- No analítica ni newsletter.
- Moneda de la web: USD.
- Se declara español e inglés, pero esta copia tiene 26 páginas HTML `lang="es"` y no contiene rutas inglesas independientes.

## Pasos que dependen del titular

1. Copiar `LEGAL-DRAFTS/07-PLANTILLA-DATOS-PRIVADOS.local.example.txt` a `LEGAL-DRAFTS/datos-titular.local.txt` y rellenarlo localmente; no subirlo a GitHub.
2. Incorporar localmente el nombre legal y el domicilio profesional que corresponda a `LEGAL-DRAFTS/01-aviso-legal.md` y `02-politica-de-privacidad.md`. No se han añadido NIF/NIE ni datos fiscales privados.
3. Confirmar el correo y comprobar que `contacto@nodarycripto.com` recibe mensajes externos. Confirmar en Resend que esa dirección puede utilizarse como remitente.
4. En Vercel → Project → Settings → Environment Variables, añadir `RESEND_API_KEY` como secreto; revisar `CONTACT_TO` y `CONTACT_FROM`; crear un nuevo deployment y probar el formulario.
5. En AdSense, guardar el motivo exacto de rechazo y corregirlo antes de pedir otra revisión. No activar anuncios ni inventar publisher ID. La cuenta debe cumplir el requisito de edad de Google; si el editor es menor de 18, debe gestionarla un padre/madre/tutor con su propia cuenta.
6. Elegir e integrar una CMP certificada por Google + TCF de IAB antes de servir anuncios personalizados en el EEE/Reino Unido/Suiza; no mostrar un banner ficticio.
7. Comprobar Search Console y el sitemap.
8. Si el tráfico lo justifica, configurar Upstash para límites compartidos entre instancias. Sin él, el fallback rate limit es local a cada instancia.
9. Aportar la versión inglesa o las rutas correspondientes: no están en el ZIP actual.
10. Hacer el deployment desde GitHub y verificar las rutas/API en producción; no se ha ejecutado un deployment desde esta sesión.

## Variables de entorno

| Variable | Necesidad | Estado |
|---|---|---|
| `RESEND_API_KEY` | Obligatoria para el formulario | Pendiente de introducir en Vercel |
| `CONTACT_TO` | Buzón de recepción | Pre-rellenada en `.env.example`; probar |
| `CONTACT_FROM` | Remitente autorizado en Resend | Pre-rellenada; confirmar la dirección en Resend |
| `CMC_API_KEY` | Opcional | Sin clave; ruta pública Keyless |
| `COINGECKO_API_KEY` | Opcional/recomendable para acceso estable | Sin clave; puede haber límite público |
| `UPSTASH_REDIS_REST_URL` | Recomendable para rate limit compartido | No configurada |
| `UPSTASH_REDIS_REST_TOKEN` | Recomendable, secreto | No configurada |

## Verificación

No se ha editado GitHub ni Vercel remotamente. No se ha facilitado el enlace al repositorio y la copia pública es diferente, por lo que el despliegue queda bloqueado hasta reconciliarla. Las pruebas descritas en el informe adjunto se limitan a validaciones locales y simuladas; precios reales, formulario en vivo, cookies de producción, Lighthouse y Core Web Vitals siguen pendientes.
