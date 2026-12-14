# Nodari 2.0 — guía de puesta en marcha

Web bilingüe de datos cripto en vivo, herramientas gratuitas y guías, preparada para Google AdSense.

- **Inglés** en `/` (EE. UU., Reino Unido, Canadá, Australia: los países con mayor CPM).
- **Español** en `/es` (España y Latinoamérica), con tu contenido anterior migrado y ampliado.
- 87 páginas: 8 fichas de monedas, 7 herramientas, 29 guías, glosario de 50 términos, páginas legales completas en los dos idiomas.
- Precios en tiempo real por WebSocket (Binance → Coinbase → actualización cada 60 s), gráficos propios de línea y velas (1D, 7D, 1M, 3M, 1Y, 5Y) y 7 APIs propias con proveedores de respaldo automáticos.

---

## 1. Antes de publicar: 3 cosas que solo puedes hacer tú

### 1.1 Datos del titular (obligatorio por la LSSI en España)

Abre `site.config.json` y rellena:

```json
"owner": {
  "name": "Tu nombre y apellidos (o razón social)",
  "taxId": "Tu NIF",
  "address": "Calle, número, código postal, ciudad",
  "country": "Spain",
  "countryEs": "España"
}
```

El aviso legal, la política de privacidad, los términos y la página «Sobre nosotros» se rellenan solos con estos datos. Mientras estén vacíos, la web muestra una versión reducida y la compilación te avisa. **Google valora mucho que el titular sea identificable**: rellénalos antes de pedir la revisión de AdSense.

### 1.2 Un correo que funcione de verdad

La web usa `contacto@nodaricrypto.com`. Ahora mismo **ese dominio no tiene registros MX, así que ese correo no recibe nada**. Además, el correo de la versión anterior (`@nodarycripto.com`) apunta a un dominio que no existe.

Opción gratuita y sencilla: **Cloudflare Email Routing** (o el reenvío de correo de tu registrador de dominio) para reenviar `contacto@nodaricrypto.com` a tu correo personal. Si prefieres otra dirección, cámbiala en `contactEmail` de `site.config.json`.

### 1.3 Confirmar tu ID de AdSense

`site.config.json` → `adsense.client` contiene `ca-pub-5143164838210490`, que es el que había en tu web publicada. Si no es el tuyo, cámbialo (o usa la variable de entorno `ADSENSE_CLIENT`). El archivo `ads.txt` se genera solo a partir de este ID.

---

## 2. Publicar en Vercel

1. Sube **el contenido de esta carpeta** a un repositorio de GitHub (puede ser el mismo de antes; sustituye los archivos antiguos).
2. En Vercel: *Add New → Project → Import* ese repositorio.
   - *Framework Preset*: **Other**.
   - *Root Directory*: la carpeta donde está este `README.md`.
   - No toques *Build Command* ni *Output Directory*: los lee de `vercel.json` (`node scripts/build.mjs` → `public`).
3. *Settings → Environment Variables*: añade las del apartado 3 (las del formulario son las únicas importantes).
4. *Settings → Domains*: `www.nodaricrypto.com` como dominio principal y `nodaricrypto.com` redirigiendo a `www`.
5. Despliega. Si la compilación encuentra un error (enlace roto, página sin título, etc.) se detiene y te dice exactamente qué archivo corregir.

Las URLs antiguas (`/pages/...html`) redirigen automáticamente a las nuevas con redirecciones 301, así que no pierdes enlaces.

---

## 3. Variables de entorno (Vercel → Settings → Environment Variables)

| Variable | ¿Obligatoria? | Para qué |
|---|---|---|
| `RESEND_API_KEY` | Para el formulario | Clave de [resend.com](https://resend.com) (plan gratuito suficiente). |
| `CONTACT_TO` | Para el formulario | Correo donde quieres recibir los mensajes (puede ser tu Gmail). Varios, separados por comas. |
| `CONTACT_FROM` | Para el formulario | Remitente en un dominio verificado en Resend, p. ej. `Nodari <web@nodaricrypto.com>`. |
| `COINGECKO_API_KEY` | No | Clave *Demo* gratuita de CoinGecko: más margen de peticiones. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | No | Límite de peticiones compartido entre servidores (sin ellas se usa un límite en memoria). |
| `ADSENSE_CLIENT` | No | Sustituye el ID de AdSense de `site.config.json`. |
| `SITE_URL` | No | Sustituye la URL del sitio (por defecto `https://www.nodaricrypto.com`). |

Sin las tres variables del formulario, la web funciona igual y el formulario muestra tu correo para que te escriban directamente.

Tienes una plantilla en `.env.example`. **No subas nunca un archivo `.env` con claves reales a GitHub.**

---

## 4. Lista de comprobación para AdSense

Lo que ya está hecho en el código:

- [x] Código de AdSense en todas las páginas reales + metaetiqueta `google-adsense-account` (verificación del sitio).
- [x] `ads.txt` correcto en la raíz.
- [x] Sin bloqueos de seguridad que impidan cargar los anuncios (la versión anterior tenía una CSP que bloqueaba AdSense).
- [x] Contenido original y extenso: más de 50.000 palabras, cada página con un propósito claro y fecha de revisión.
- [x] Navegación clara, buscador, migas de pan, mapa del sitio (`/sitemap.xml`) y `robots.txt`.
- [x] Páginas obligatorias en los dos idiomas: sobre nosotros, contacto, política editorial, privacidad (con los textos que exige Google sobre cookies de terceros), cookies, términos, aviso de riesgo y aviso legal.
- [x] Enlace «Configuración de privacidad» en el pie de cada página para el gestor de consentimiento de Google.
- [x] Sin contenido prohibido, sin promesas de rentabilidad, sin enlaces de afiliado, avisos de riesgo en cada guía.
- [x] Diseño adaptado a móvil, rápido y sin dependencias externas pesadas.

Lo que tienes que hacer tú, en este orden:

1. Rellenar los datos del titular y activar el correo (apartado 1).
2. Publicar en Vercel y comprobar que `https://www.nodaricrypto.com/ads.txt` muestra la línea de Google.
3. **Google Search Console**: añade la propiedad del dominio y envía `https://www.nodaricrypto.com/sitemap.xml`.
4. **AdSense → Privacidad y mensajes**:
   - Crea el mensaje **RGPD** (Europa, Reino Unido y Suiza) con las tres opciones: *Consentir*, *Gestionar opciones* y *No consentir*. Es obligatorio para mostrar anuncios en Europa.
   - Crea también el mensaje de **normativas de estados de EE. UU.**
5. **AdSense → Sitios**: añade `nodaricrypto.com`, confirma que el código está instalado y pulsa *Solicitar revisión*.
6. Activa los **anuncios automáticos** (*Anuncios → Por sitio*).
7. Espera la respuesta (de unos días a unas semanas). Mientras tanto: no hagas clic en tus propios anuncios, no compres tráfico y sigue publicando o actualizando contenido.

### Anuncios manuales (opcional, después de la aprobación)

Si quieres bloques fijos además de los automáticos, crea tres bloques de anuncio en AdSense y pega su ID numérico en `site.config.json → adsense.slots` (`inArticle`, `afterContent`, `sidebar`). La web los coloca sola: dentro de los artículos (antes del tercer apartado), tras el contenido y en la barra lateral.

---

## 5. Probar en tu ordenador

Necesitas [Node.js](https://nodejs.org) 20 o superior. Sin instalar nada más:

```bash
npm run dev      # compila y abre la web en http://localhost:4321 (con las APIs funcionando)
npm run build    # solo compila y revisa errores
npm run check    # comprueba que todas las APIs de datos responden
```

---

## 6. Editar o añadir contenido

Todo el contenido está en `content/en/` y `content/es/`. Cada archivo es HTML con una cabecera JSON entre dos líneas `---`:

```html
---
{"title": "Título para Google (máx. ~60 caracteres)",
 "description": "Descripción para Google (70–160 caracteres)",
 "h1": "Título visible", "lead": "Entradilla",
 "layout": "article", "section": "learn",
 "alt": "/learn/what-is-bitcoin",
 "updated": "2026-12-14"}
---
<h2>Primer apartado</h2>
<p>Texto…</p>
```

- La URL sale de la ruta del archivo: `content/es/aprender/defi.html` → `/es/aprender/defi`.
- `alt` enlaza la versión en el otro idioma (hreflang). Si la pones en un lado, ponla también en el otro.
- `updated`: cámbiala cada vez que revises un artículo; aparece en la página y en el sitemap.
- Campos útiles: `featured` (sale en la portada), `order`, `kicker`, `related` (lista de URLs), `noAds`.
- Bloques con estilo ya preparados: `<div class="tldr">`, `<div class="callout">`, `<div class="faq"><details>…`, `<ol class="flow">`, `<figure class="fig"><div class="stats">`, tablas normales.
- Al compilar se comprueban enlaces rotos, imágenes sin `alt`, títulos duplicados y que cada página tenga un único `<h1>`.

---

## 7. De dónde salen los datos (y qué pasa si una fuente falla)

| Dato | Fuente principal | Respaldo |
|---|---|---|
| Precios, capitalización, volumen (top 100) | CoinGecko | CoinPaprika → CoinMarketCap |
| Precio en tiempo real | WebSocket de Binance | WebSocket de Coinbase → refresco cada 60 s |
| Velas de los gráficos | Binance | Coinbase → Kraken → CoinGecko |
| Historial diario (calculadora DCA) | Binance | Kraken → CoinGecko |
| Tipos de cambio | CoinGecko | Banco Central Europeo (Frankfurter) |
| Índice de miedo y codicia | Alternative.me | — |
| Red Bitcoin (comisiones, bloques, halving) | mempool.space | Blockstream |
| Gas de Ethereum | Nodo público publicnode | llamarpc → 1rpc → drpc |

Todas las APIs gratuitas, sin claves obligatorias. Las respuestas se guardan en la caché de Vercel (de 15 s a 6 h según el dato), así que la web aguanta mucho tráfico sin superar los límites de los proveedores. Si todos los proveedores de un dato fallan, la web lo indica en lugar de mostrar cifras inventadas.

---

## 8. Estructura del proyecto

```
api/            Funciones serverless de Vercel (market, global, candles, history, bitcoin, gas, contact)
content/en|es/  Páginas en inglés y español
scripts/        build.mjs (generador), dev-server.mjs (servidor local), check-api.mjs (prueba de APIs)
src/            Textos de la interfaz, monedas, glosario y widgets de las herramientas
static/         CSS, JavaScript, iconos e imágenes
site.config.json  Configuración: dominio, AdSense, correo, datos del titular
vercel.json     Compilación, redirecciones, cabeceras de seguridad y caché
```

## 9. Mantenimiento recomendado

- Revisa cada trimestre las guías de regulación, las fichas de monedas y las fechas `updated`.
- Si una moneda nueva entra con fuerza en el top 10, añade su ficha (`src/data.mjs` + `content/*/coins/`).
- Publica de forma constante: una guía útil al mes vale más que diez cortas.
