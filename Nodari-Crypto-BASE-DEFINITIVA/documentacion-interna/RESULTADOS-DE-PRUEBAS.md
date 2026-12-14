# Nodari Crypto — resultados de pruebas locales

**Fecha:** 4 de noviembre de 2026

## Correcto en esta copia local

- `node --check` en `app.js`, `coin.js`, `contact.js`, `motion.js` y los archivos `api/*.js`: sin errores de sintaxis.
- `vercel.json` y `site.webmanifest`: JSON válido.
- 26 páginas HTML analizadas; 25 URLs en el sitemap y todas apuntan a archivos existentes.
- 19 bloques JSON-LD parsean correctamente.
- 223 enlaces/recursos locales verificados: 0 referencias rotas.
- 0 IDs HTML duplicados, 0 imágenes sin atributo `alt`, 0 páginas con anomalías de `title`/`h1` y 0 enlaces `target="_blank"` sin `noopener`/`noreferrer`.
- 26 páginas declaran `lang="es"`; el paquete no contiene rutas HTML independientes en inglés.
- El frontend no usa `quote.EUR` ni Web Storage para guardar la caché de mercado.
- Prueba simulada de `/api/market`: normalización `quote.USD` de CoinMarketCap Keyless.
- Prueba simulada de `/api/market`: fallback CoinGecko devuelve `quote.USD`.
- Prueba simulada de `/api/chart`: usa `vs_currency=usd` y rechaza parámetros no permitidos.
- Prueba simulada de `/api/contact`: sin `RESEND_API_KEY` devuelve `503 not_configured`; un origen externo devuelve `403`.
- Validación de método HTTP y query en endpoints: correcta.

## No probado / no disponible desde esta sesión

- No se ha ejecutado un `npm build`: el proyecto no contiene `package.json` ni un pipeline npm; es HTML/CSS/JS estático con funciones Vercel.
- No se han obtenido cotizaciones en vivo de proveedores desde las funciones desplegadas.
- No se ha enviado un correo real por Resend.
- No se han introducido secretos de Vercel ni se ha ejecutado un deployment.
- No se han inspeccionado cookies del navegador de producción ni se ha integrado CMP.
- No hay script de AdSense ni publisher ID; el estado que comunica el titular es rechazado.
- No se ha ejecutado Lighthouse ni medido LCP, INP, CLS/Core Web Vitals en un navegador real.
- No se ha podido leer por esta vía el estado de `/api/market`, `sitemap.xml` o `ads.txt` de la web publicada.
- La portada pública observada no coincide con este ZIP; no sobrescribir producción hasta reconciliar el repositorio GitHub.
