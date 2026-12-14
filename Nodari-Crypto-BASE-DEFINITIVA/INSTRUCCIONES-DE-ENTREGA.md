# NODARI CRYPTO — entrega de proyecto

## Estructura

- `website/`: **única carpeta que contiene el sitio desplegable**. Incluye `index.html`, `api/`, `pages/`, `assets/` y `vercel.json`.
- `documentacion-interna/`: auditorías, instrucciones, borradores legales y plantilla privada. **No subas esta carpeta al directorio público del sitio ni la configures como raíz de Vercel.**

## Bloqueo antes de desplegar

La portada que actualmente se observa en `https://www.nodaricrypto.com/` no coincide con esta versión. La producción está en inglés, presenta elementos y calculadoras en EUR, precios demo y una sección de newsletter pendiente; el paquete `website/` tiene 26 páginas `lang="es"`, presentación USD y no incluye newsletter. Antes de sustituir GitHub, compara el repositorio conectado a Vercel y conserva el contenido que no esté en esta versión. La URL del repositorio todavía no se ha facilitado.

## Cómo desplegar después de reconciliar

Opción A (recomendada si guardas ambas carpetas en el mismo repositorio): configura en Vercel **Root Directory = `website`**.

Opción B: copia únicamente el contenido de `website/` a la raíz del repositorio conectado a Vercel; mantén `documentacion-interna/` fuera de esa raíz.

No subas la carpeta `documentacion-interna/` a la raíz pública del sitio. No publiques los archivos `datos-titular.local.txt` ni ningún `.env` real.

## Pruebas y límites

Las comprobaciones locales, sintaxis y pruebas simuladas están recogidas en `documentacion-interna/RESULTADOS-DE-PRUEBAS.md`. No se ha desplegado a Vercel, no se han configurado secretos, no se ha probado un envío de Resend real, no hay CMP ni AdSense activo y no se han medido Core Web Vitals en un navegador real.
