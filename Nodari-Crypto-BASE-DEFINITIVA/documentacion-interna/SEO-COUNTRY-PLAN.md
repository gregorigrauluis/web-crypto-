# Nodari Crypto — plan editorial y SEO de 90 días

**Situación de partida (30 octubre 2026):** el sitio y su contenido principal están en español (`lang="es"`). El plan debe seguir esa realidad: primero consolidar contenido útil en español y medir demanda real. No crear versiones por país o por idioma solo para multiplicar URLs.

## Prioridad geográfica y lingüística

- **Base editorial:** español, con foco inicial en lectores de España. Las menciones regulatorias deben distinguir el marco de la UE de la aplicación y supervisión en España.
- **Audiencia hispanohablante fuera de España:** ampliar solo cuando Search Console, consultas reales y capacidad editorial justifiquen una localización propia. No basta con cambiar referencias geográficas o traducir automáticamente.
- **Inglés o portugués:** no publicar versiones hasta disponer de traducción profesional, revisión por persona competente en ese idioma y fuentes/regulación relevantes para esos lectores.
- **Adopción de cripto no equivale a búsquedas:** el índice Chainalysis de 2026 sitúa a Brasil, Estados Unidos y Nigeria en los tres primeros puestos, pero mide actividad on-chain y flujos por metodología propia; no mide volumen de búsqueda ni demanda SEO.

## Semanas 1–2: base técnica y medición

1. Verificar el dominio canónico en Search Console y el certificado HTTPS.
2. Enviar `https://www.nodaricrypto.com/sitemap.xml` y comprobar cobertura e inspección de URLs.
3. Registrar una línea base de clics, impresiones, CTR, posición, consultas y país.
4. Corregir problemas de canonical, redirecciones o indexación antes de añadir contenido.
5. Probar los endpoints de mercado en producción por separado del SEO: una incidencia de API no debe bloquear las guías educativas.

## Semanas 3–4: reforzar guías que respondan preguntas reales

- Mejorar la guía para analizar una red: fuentes, oferta, liquidez, concentración, seguridad y regulación.
- Añadir ejemplos verificables y fechados a la guía de lectura de gráficos, sin convertir los indicadores en señales de compra o venta.
- Mantener la guía de seguridad de wallets centrada en custodia, phishing, permisos y prevención de fraude.
- Revisar cada enlace externo y sustituir referencias genéricas por documentación primaria específica.

## Semanas 5–8: ampliar clústeres con valor propio

- Comparativas técnicas entre redes que expliquen diferencias concretas, no rankings de «mejores monedas».
- Stablecoins: emisor, reservas, redención, riesgo de contraparte y marco MiCA.
- Capas 2, puentes y disponibilidad de datos: explicar quién opera cada componente y qué depende de terceros.
- Mercado: capitalización, volumen y liquidez, separando datos del proveedor e interpretación editorial.

Cada artículo debe responder una pregunta concreta, citar fuentes primarias cuando sea posible, indicar revisión editorial, reconocer incertidumbre y enlazar con otras guías relevantes. No publicar series de páginas casi idénticas ni texto generado en masa.

## Semanas 9–12: decidir según datos

- Consultar consultas y países en Search Console antes de abrir nuevas secciones geográficas.
- Localizar solo si existen consultas reales y capacidad para incluir contexto, fuentes y normativa local.
- No presentar datos de adopción como prueba de interés en búsquedas, ni Google Trends como volumen de búsquedas absoluto.
- Revisar páginas con impresiones pero baja interacción; mejorar la respuesta real, no añadir palabras clave repetidas.

## Indicadores de seguimiento

| Indicador | Frecuencia | Para qué sirve |
|---|---|---|
| Impresiones, clics y CTR orgánico | Semanal | Identificar páginas que reciben consultas y necesitan mejor respuesta o presentación |
| Consultas por URL y país | Semanal | Priorizar temas e idiomas a partir de demanda observada |
| Cobertura e indexación | Semanal | Detectar errores de rastreo, canonical o páginas excluidas |
| Enlaces rotos y fuentes desactualizadas | Mensual | Mantener referencias y datos verificables |
| Core Web Vitals | Tras despliegue y cambios | Medir experiencia real; no inferir resultados desde el código local |
| Ingresos publicitarios | Solo después de aprobación | Evaluar monetización cuando haya datos válidos; no es una promesa de ingresos |

## Fuentes

- Chainalysis, [2026 Global Crypto Adoption Index](https://www.chainalysis.com/blog/2026-global-crypto-adoption-index/): metodología, periodo y ranking; no es una fuente de keyword demand.
- Google Trends: https://trends.google.com/trends/
- Google Search Console, informe de rendimiento: https://support.google.com/webmasters/answer/7576553
- Google Search Central, políticas de spam: https://developers.google.com/search/docs/essentials/spam-policies
