# Auditoría Nodari Crypto — 30 octubre 2026

## Alcance y límites
Se ha inspeccionado `nodari-pro-seo-country-plan.zip` (70 entradas, aprox. 308 KB descomprimidos). Es un sitio estático HTML/CSS/JavaScript con funciones serverless de Vercel: `api/market.js`, `api/chart.js` y `api/contact.js`. No hay `package.json`, gestor de dependencias ni proceso de compilación. La revisión es estática sobre el ZIP; no equivale a un pentest, a una revisión legal profesional ni a una prueba del dominio desplegado.

## Hallazgos principales

### Verde — presente y razonablemente bien planteado
- Las claves de proveedores se leen en el servidor mediante variables de entorno; no se han encontrado claves reales en el ZIP.
- `/api/market` valida método y parámetros, reduce los campos devueltos, utiliza tiempos máximos, caché y fallback entre proveedores. CoinMarketCap documenta actualmente el endpoint Keyless usado por el proyecto.
- `/api/chart` restringe IDs y periodos mediante listas blancas y aplica timeout/caché.
- `/api/contact` limita tamaño, valida origen y campos, incluye honeypot y escapa contenido antes del email. El envío no está activo sin configuración de Resend.
- `vercel.json` contiene CSP, HSTS, `nosniff`, política de referencia, permisos de navegador restringidos y bloqueo de iframes.
- Las páginas tienen títulos, descripciones, canonical y un sitemap; no se han encontrado enlaces locales rotos en el escaneo del ZIP.

### Amarillo — requiere configuración o prueba de producción
- La disponibilidad real de CoinMarketCap/CoinGecko no pudo probarse desde el entorno de edición (resolución DNS externa no disponible). Deben probarse `/api/market` y `/api/chart` tras desplegar.
- Upstash es opcional. Sin él, el rate limit en memoria no coordina contadores entre instancias serverless. Configurar Redis y WAF de Vercel.
- El formulario requiere `RESEND_API_KEY`, `CONTACT_TO` y remitente validado `CONTACT_FROM`. Confirmar también que el email público existe.
- No se ha podido probar el dominio real, HTTPS, redirecciones de `www`, caché, cabeceras efectivas ni el comportamiento de producción.
- En la copia inicial se detectó una caché temporal en `sessionStorage`; se retiró en la actualización del 4 de noviembre de 2026. La producción aún debe revisarse con un navegador limpio.
- Los nombres de autor, responsable y datos de contacto no están suficientemente identificados. No se han inventado.

### Rojo — no preparado para AdSense / publicación comercial
- `ads.txt` contiene únicamente una instrucción y un publisher ID de ejemplo comentado; falta el ID real.
- No existe código publicitario de AdSense ni integración CMP. No servir anuncios hasta completar la configuración y las obligaciones de consentimiento.
- La política de privacidad y aviso legal siguen incompletos porque faltan datos reales del responsable y de los proveedores.
- La cookie policy necesita contraste con el inventario real del dominio desplegado.

## Cambios aplicados en esta revisión
- Reorientación visual a un sistema navy `#0A0E17`, contraste más claro, paneles con capas sutiles y tipografía de sistema con fallbacks Spectral/Inter/Roboto Mono; se eliminaron peticiones de fuentes remotas de Google Fonts.
- Se añadió navegación móvil desplegable y controles de mercado accesibles con teclado.
- Se corrigió la indicación de hora de cotización para no sustituir una marca de tiempo ausente por la hora del dispositivo.
- Se amplió contenido de guías de análisis, lectura de gráficas, riesgo y tokenomics.
- Se sustituyeron los bloques repetidos de las seis fichas por análisis específicos de BTC (UTXO/minería), ETH (quema, staking y L2), BNB (PoSA y validadores), ADA (Ouroboros/delegación), SOL (Alpenglow/comisiones) y XRP (XRPL/consenso/reservas), con referencias oficiales.
- Se rehízo en español el artículo del índice de adopción 2026, documentando periodo, factores y limitaciones, sin convertir el ranking en recomendación.
- Se retiró texto genérico de disclaimer de páginas legales/contacto donde era irrelevante y se hicieron explícitos los datos legales que faltan.
- Se completó metadata social Open Graph/Twitter en páginas canónicas.
- Se actualizó la ficha de Solana: Alpenglow está activo en Mainnet desde el 21 de octubre de 2026; el valor de ~150 ms se describe como objetivo publicado por Solana Foundation, no como garantía permanente.
- Se eliminó de la respuesta del histórico un `updatedAt` generado por el servidor que podía confundirse con la hora de actualización del proveedor.

## Pruebas ejecutadas en la copia editada
- `node --check` en todos los scripts JavaScript: sin errores de sintaxis.
- JSON de `vercel.json` válido.
- XML de sitemap y webmanifest parseables.
- Escaneo de enlaces locales: sin destinos locales inexistentes.
- Verificación de cada URL del sitemap contra archivos locales.
- Comprobación de metadatos title/description/canonical/H1: 26 documentos HTML, 26 títulos únicos, 26 descripciones únicas y un H1 por página.
- Las 25 URLs del sitemap tienen archivo local y canonical coincidente; las 19 estructuras JSON-LD encontradas se pueden parsear.
- Escaneo de enlaces internos, fragmentos, imágenes `alt`, IDs duplicados, enlaces `_blank` y scripts de terceros: 0 incidencias estáticas detectadas.
- Pruebas simuladas de API: `/api/market` responde en mock con datos válidos, rechaza método/parámetros, recurre a CoinGecko si falla CMC y devuelve error genérico si fallan los proveedores; `/api/chart` responde en mock y rechaza monedas no permitidas; `/api/contact` bloquea origen ajeno y devuelve `503` sin configuración.
- Los proveedores externos no se pudieron consultar desde el entorno: no se afirma que precios, gráficos o formulario funcionen en producción.
- No se ha podido completar una validación visual fiable en navegador ni ejecutar Lighthouse; Core Web Vitals no medidos.
- No se ha ejecutado pentest, escaneo externo ni prueba de carga.

## Pendientes que requieren al titular
1. Nombre/denominación legal y dirección/domicilio del responsable; identificador fiscal y datos registrales cuando procedan.
2. Confirmar correo de contacto que realmente funciona y dirección de recepción del formulario.
3. Decidir proveedor de correo y configurar variables de entorno.
4. Seleccionar CMP certificada de Google/TCF para el escenario publicitario previsto y realizar pruebas de consentimiento.
5. Publisher ID de AdSense real y configuración publicitaria posterior a la aprobación.
6. Variables de Upstash y reglas de WAF/alertas.
7. Acceso/prueba en producción para verificar DNS, TLS, endpoints, cookies, almacenamiento, rendimiento y consola del navegador.

## Referencias técnicas revisadas en esta entrega
- Solana Foundation, Alpenglow activo en Mainnet desde 21 octubre 2026 y objetivo aproximado de 150 ms: https://solana.com/upgrades/alpenglow
- Solana, estado de actualizaciones de red: https://solana.com/es/upgrades
- BNB Chain, conjunto de validadores de BNB Smart Chain: https://docs.bnbchain.org/bnb-smart-chain/validator/overview/
- Cardano Docs, operadores de stake pools: https://docs.cardano.org/stake-pool-operators/guidelines-for-large-spos
- Ethereum.org, prueba de participación: https://ethereum.org/es/developers/docs/consensus-mechanisms/pos/
- Solana Docs, comisiones: https://solana.com/docs/core/fees
- XRPL, costes de transacción: https://xrpl.org/docs/concepts/transactions/transaction-cost

## Fuentes normativas y de plataforma
- Google AdSense, requisitos CMP para EEE/Reino Unido/Suiza: https://support.google.com/adsense/answer/13554116
- AEPD, Guía sobre el uso de cookies (mayo 2024): https://www.aepd.es/es/documento/guia-cookies.pdf
- BOE, Ley 34/2002, artículo 10 (información general del prestador): https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758
- Google Search Central, política de abuso de contenido escalado: https://developers.google.com/search/docs/essentials/spam-policies
- Vercel, cabeceras de petición (incluye `x-real-ip`): https://vercel.com/docs/headers/request-headers


## Adenda de configuración — 4 noviembre 2026

### Respuestas del titular incorporadas

- Titular: persona física; los datos identificativos y la dirección profesional están preparados, pero no se han compartido ni insertado en archivos. El titular declara estar registrado para la actividad; no se ha revisado soporte documental.
- Correo facilitado para contacto, receptor y remitente: `contacto@nodarycripto.com`. Usa un dominio distinto del dominio web `nodaricrypto.com`; se conserva literalmente hasta que el titular confirme su funcionamiento y control.
- No hay ingresos, no se utilizan enlaces de afiliación, no hay analítica ni newsletter. Los patrocinios se contemplan como posibilidad futura.
- AdSense: sitio/cuenta rechazado; falta el motivo exacto. No hay publisher ID, script activo ni línea de `ads.txt`.
- Resend: dominio informado como verificado, pero la clave y prueba real son desconocidas.
- CoinMarketCap/CoinGecko: sin claves API declaradas. Los endpoints públicos actuales permiten probar el servicio sin clave, sujetos a los límites de los proveedores.
- Upstash: no configurado; el límite local por instancia sigue activo como fallback.
- Search Console: estado desconocido. Vercel-GitHub y Cloudflare DNS se declaran operativos, pero no fueron inspeccionados externamente.
- Moneda de visualización cambiada a USD en normalización de APIs, ticker, tarjetas, modal, fichas y gráficos.
- Se eliminó `sessionStorage` del código del ticker. La caché permanece en memoria de página, reduciendo los datos de navegador que deben inventariarse.
- La versión ZIP contiene 26 páginas HTML, todas `lang="es"`. El estado bilingüe inglés/español indicado en el formulario no queda demostrado por el árbol de archivos actual.

### Riesgos y bloqueos pendientes

- Completar datos del responsable y domicilio profesional directamente en local; el ZIP sigue teniendo placeholders legales.
- Confirmar que `contacto@nodarycripto.com` recibe correo y que es el remitente verificado en Resend; configurar `RESEND_API_KEY` en Vercel.
- Resolver el rechazo de AdSense con el motivo concreto antes de una nueva revisión. No se ha instalado CMP ni anuncios.
- Verificar la producción y el inventario real de cookies/almacenamiento en navegador limpio.
- Confirmar rutas de idioma inglés o corregir la declaración de web bilingüe.
- No se ha ejecutado deployment ni se ha podido probar proveedores reales desde el entorno de edición.


## Verificación adicional de la portada pública — 4 de noviembre de 2026

La portada accesible en `https://www.nodaricrypto.com/` no coincide con el ZIP de trabajo. La versión pública visible se presenta en inglés, se posiciona para EE. UU., Canadá, Reino Unido, Australia y Alemania, muestra campos de calculadora en euros, describe algunos precios como demo y contiene un módulo de newsletter que indica que el proveedor aún está pendiente. El ZIP actualizado tiene 26 HTML en español, precios/gráficos en USD y no contiene newsletter.

Conclusión: no sobrescribir el repositorio actual ni desplegar esta carpeta sobre producción sin comparar el repositorio GitHub conectado a Vercel. Hace falta su URL o un ZIP recién exportado de esa rama para reconciliar las versiones y conservar contenido útil.

El dominio `https://nodaricrypto.com/` redirige a `https://www.nodaricrypto.com/`; por consistencia, canonical, Open Graph y sitemap de este paquete se normalizaron al host `www`. Verificar que Vercel/Cloudflare mantengan esa preferencia tras el despliegue.
