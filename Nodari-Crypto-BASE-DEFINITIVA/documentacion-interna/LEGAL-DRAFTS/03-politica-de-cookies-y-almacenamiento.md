# 03 — Política de cookies y almacenamiento / Cookies and storage policy

> **BORRADOR INCOMPLETO. Es una descripción del ZIP inspeccionado, no una auditoría de cookies del dominio en producción.**

## ESPAÑOL

**Última revisión del borrador:** 4 de noviembre de 2026  
**Sitio:** https://www.nodaricrypto.com/

### 1. Qué son las cookies y tecnologías similares

Las cookies son archivos o identificadores que pueden almacenarse o consultarse en el dispositivo de una persona. También existen tecnologías de almacenamiento o acceso similares, que deben evaluarse según su finalidad y funcionamiento aunque técnicamente no sean cookies.

### 2. Estado observado en la copia del proyecto

En el ZIP revisado:

- No se encontró un script de Google Analytics ni otra herramienta de analítica declarada.
- No se encontró código de AdSense ni etiquetas publicitarias activas.
- No se encontró una plataforma de gestión del consentimiento (CMP).
- No se observó código propio que escriba cookies mediante `document.cookie`.
- La caché de mercado se mantiene en memoria JavaScript mientras la página está abierta; el código propio revisado no escribe esa caché en cookies ni en Web Storage.

La ausencia de escrituras de almacenamiento en el código propio no demuestra que la infraestructura de producción no establezca cookies técnicas. El dominio publicado debe inspeccionarse con navegador limpio y antes/después de integrar proveedores adicionales.

La infraestructura de alojamiento, CDN, servicios externos o cambios posteriores del código pueden añadir tecnologías que no aparecen en esta copia. Por ello, esta sección no asegura que el dominio publicado no utilice cookies.

### 3. Inventario provisional

| Tecnología | Proveedor | Finalidad | Duración | Estado |
|---|---|---|---|---|
| Caché en memoria JavaScript | Código de Nodari en el navegador | Mantener datos de mercado mientras la página está abierta | Vida de la página | Detectada en código actualizado; solo memoria de página |
| Cookies técnicas del hosting/CDN | `[PENDIENTE: confirmar proveedor y cookies reales]` | `[PENDIENTE: documentar finalidad]` | `[PENDIENTE: verificar]` | No inventariadas en producción |
| Analítica | Ninguno declarado | No se declara medición analítica | No aplicable según la información facilitada | No detectada en el ZIP |
| Publicidad / AdSense | Ninguno activo detectado | No hay anuncios activos en el ZIP revisado | No aplicable en esa copia | Cuenta de AdSense declarada, código no detectado |
| CMP | Ninguna integrada detectada | Gestión de preferencias y consentimiento | No aplicable todavía | Pendiente de elegir e integrar |

Este inventario debe sustituirse por un inventario real obtenido al inspeccionar el dominio publicado, con nombre, dominio, proveedor, finalidad, categoría, duración y condición de primera o tercera parte para cada tecnología.

### 4. Consentimiento y preferencias

No se ha localizado una CMP integrada en la copia revisada. No debe mostrarse un banner que aparente obtener o gestionar consentimiento si no bloquea realmente las tecnologías sujetas a consentimiento y no conserva la elección.

Cuando se incorporen cookies o tecnologías no exentas, el mecanismo debe ofrecer información clara y permitir aceptar o rechazar con opciones equivalentes en la misma capa y con la misma visibilidad. Debe existir también una vía sencilla y permanente para revisar o retirar la decisión.

Si se utilizan productos publicitarios de Google para servir anuncios personalizados a personas del Espacio Económico Europeo, Reino Unido o Suiza, Google exige una CMP certificada por Google que se integre con el TCF de IAB. La certificación de Google no equivale por sí sola a una garantía de cumplimiento de toda la normativa de protección de datos.

### 5. Cómo cambiar o retirar la elección

`[PENDIENTE: una vez instalada la CMP, añadir el enlace o botón persistente que abra el panel de preferencias y permita retirar o cambiar la elección con facilidad equivalente a la aceptación.]`

### 6. Cambios

La política se actualizará antes de activar nuevas tecnologías, publicidad, analítica, vídeos incrustados, mapas, widgets o proveedores que accedan o almacenen información en el terminal.

### Referencias oficiales

- Artículo 22 de la Ley 34/2002 (LSSI): https://www.boe.es/eli/es/l/2002/07/11/34/con
- AEPD, Guía sobre el uso de las cookies (mayo de 2024): https://www.aepd.es/guias/guia-cookies.pdf
- Google AdSense, CMP certificadas y TCF: https://support.google.com/adsense/answer/13554116?hl=es

---

## ENGLISH — Working translation

> **INCOMPLETE DRAFT. This describes the reviewed ZIP, not a live cookie audit of the production domain.**

**Draft review date:** 4 November 2026  
**Website:** https://www.nodaricrypto.com/

### 1. Cookies and similar technologies

Cookies are files or identifiers that may be stored or accessed on a person's device. Similar storage or access technologies must also be assessed according to their purpose and operation, even where they are not technically cookies.

### 2. Status observed in the project copy

The reviewed ZIP:

- Does not contain Google Analytics tags or another declared analytics tool.
- Does not contain AdSense code or active advertising tags.
- Does not contain an integrated consent-management platform (CMP).
- Does not contain first-party code that writes cookies through `document.cookie`.
- Keeps the market-data cache in JavaScript memory while the page is open; the reviewed first-party code does not write this cache to cookies or Web Storage.

The absence of first-party storage writes in the code does not prove that production infrastructure sets no technical cookies. The live domain must be checked with a clean browser before and after any additional provider is integrated.

The hosting infrastructure, CDN, external services or later code changes may add technologies not present in this copy. This section therefore does not warrant that the published domain uses no cookies.

### 3. Provisional inventory

| Technology | Provider | Purpose | Duration | Status |
|---|---|---|---|---|
| JavaScript in-memory cache | Nodari client-side code | Temporary market data for the active page | Page lifetime | Found in updated ZIP; page memory only |
| Hosting/CDN technical cookies | `[PENDING: confirm provider and actual cookies]` | `[PENDING: document purpose]` | `[PENDING: verify]` | Not inventoried in production |
| Analytics | None declared | No analytics measurement declared | Not applicable according to information supplied | Not found in ZIP |
| Advertising / AdSense | No active provider detected | No active ads in the reviewed ZIP | Not applicable to that copy | AdSense account reported; code not found |
| CMP | None found | Preference and consent management | Not applicable yet | Selection and integration pending |

This inventory must be replaced with a real inventory from the live domain, listing each technology's name, domain, provider, purpose, category, duration and whether it is first- or third-party.

### 4. Consent and preferences

No CMP was found in the reviewed project copy. Do not display a banner that appears to obtain or manage consent unless it actually blocks technologies subject to consent and stores the user's choice.

When non-exempt cookies or similar technologies are introduced, the mechanism must provide clear information and allow acceptance or rejection through equivalent options on the same layer and with equal visibility. Users must also have a simple, persistent way to review or withdraw their choice.

When Google advertising products are used to serve personalised ads to people in the European Economic Area, the United Kingdom or Switzerland, Google requires a Google-certified CMP integrated with the IAB TCF. Google's certification alone is not a guarantee of compliance with all data-protection laws.

### 5. Changing or withdrawing a choice

`[PENDING: after the CMP is installed, add a persistent link or button that opens the preference panel and lets users change or withdraw their choice as easily as they gave it.]`

### 6. Changes

This policy must be updated before enabling new technologies, advertising, analytics, embedded videos, maps, widgets or providers that access or store information on a user's device.

### Official references

- Article 22 of Spanish Act 34/2002: https://www.boe.es/eli/es/l/2002/07/11/34/con
- AEPD, Cookies Guide (May 2024): https://www.aepd.es/guias/guia-cookies.pdf
- Google AdSense, certified CMPs and TCF: https://support.google.com/adsense/answer/13554116?hl=en
