# NODARI CRYPTO — Paquete legal y estado de configuración

**Actualizado:** 4 de noviembre de 2026  
**Dominio web:** `https://www.nodaricrypto.com/`  
**Titularidad declarada:** persona física  
**Estado:** BORRADORES DE TRABAJO — NO PUBLICAR COMO VERSIÓN DEFINITIVA

## Documentos

1. `01-aviso-legal.md` — identificación del prestador y naturaleza del sitio.
2. `02-politica-de-privacidad.md` — tratamientos identificados en el código y datos por verificar.
3. `03-politica-de-cookies-y-almacenamiento.md` — almacenamiento del navegador, cookies, CMP y publicidad.
4. `04-terminos-de-uso.md` — reglas de uso del contenido y herramientas.
5. `05-publicidad-y-afiliacion.md` — transparencia sobre publicidad, patrocinios y afiliación.
6. `06-campos-privados-pendientes.md` — estado y acciones requeridas.
7. `07-PLANTILLA-DATOS-PRIVADOS.local.example.txt` — plantilla para completar solo localmente; no contiene datos reales.

Cada documento legal contiene español y una traducción de trabajo al inglés. Debe revisarse profesionalmente antes de publicación.

## Respuestas recibidas

- Email facilitado para contacto, recepción y remitente: `contacto@nodarycripto.com`. Se conserva exactamente como se indicó. El dominio del correo difiere del dominio web `nodaricrypto.com`; buzón y control del dominio no se han verificado desde aquí.
- Ingresos declarados: ninguno.
- AdSense: cuenta/sitio rechazado; motivo exacto no facilitado. No hay publisher ID ni script de anuncios en el ZIP.
- Resend: el titular declara dominio verificado; la variable `RESEND_API_KEY` y una prueba real no están confirmadas.
- Analítica: ninguna. Newsletter: no. CMP: ninguna.
- CoinMarketCap y CoinGecko: sin claves declaradas; se han conservado los endpoints públicos y el fallback.
- Upstash: no configurado; rate limit local por instancia.
- Search Console: estado desconocido.
- Vercel conectado a GitHub y Cloudflare DNS operativo, según declaración del titular. No se facilitó URL del repositorio y no se desplegó desde este entorno.
- Idiomas: el formulario declara ES/EN completos, pero esta copia incluye 26 páginas `lang="es"` y no contiene rutas inglesas separadas.
- Afiliación: no. Patrocinios: previstos, no declarados como activos.
- Moneda de mercado: USD.

## No se han inventado

Nombre legal, dirección, NIF/NIE, plazos de conservación, base jurídica definitiva, regiones de tratamiento, transferencias internacionales, datos de DPD, publisher ID, CMP ni claves API.

**No compartas por chat** documentos identificativos, NIF/NIE, dirección particular, contraseñas, API keys, tokens o datos bancarios. El nombre legal y la dirección que correspondan deben añadirse localmente al documento legal por el titular. La plantilla privada no debe subirse a GitHub.

## Controles normativos y publicidad

- La información identificativa del prestador debe revisarse frente al artículo 10 LSSI.
- La política de privacidad debe describir exactamente el tratamiento real, los proveedores, bases jurídicas y conservación.
- No se ha instalado una CMP ficticia. Si se sirven anuncios personalizados a usuarios del EEE, Reino Unido o Suiza, Google exige una CMP certificada que se integre con IAB TCF. La certificación de Google no equivale a una auditoría de cumplimiento legal completa.
- AdSense figura como rechazado. No activar anuncios ni volver a solicitar revisión hasta revisar el motivo exacto y corregirlo. La cuenta debe cumplir los requisitos de edad de Google; no se debe falsear identidad o edad.
- `ads.txt` no incluye una línea de ejemplo activa ni un publisher ID inventado.

## Antes de publicar

1. Completar nombre legal y dirección que deban figurar en el aviso; revisar si hay datos registrales/fiscales que deban mostrarse.
2. Confirmar que `contacto@nodarycripto.com` existe, recibe mensajes y está autorizado como remitente en Resend.
3. Añadir `RESEND_API_KEY` como secreto en Vercel y probar el formulario real.
4. Revisar con asesoría el tratamiento de datos, bases jurídicas, conservación, proveedores y transferencias.
5. Reconciliar el estado bilingüe: las rutas inglesas no están presentes en esta copia.
6. Confirmar Search Console y sitemap en el dominio publicado.
7. Conocer y resolver el motivo exacto de rechazo de AdSense antes de activar publicidad.
8. Elegir e integrar una CMP certificada adecuada antes de anuncios que requieran consentimiento.
9. Añadir Upstash para rate limiting compartido si el tráfico/escala lo justifica.
10. Desplegar y verificar con navegador real en `https://www.nodaricrypto.com/`.

## Fuentes oficiales

- LSSI: https://www.boe.es/eli/es/l/2002/07/11/34/con
- RGPD: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- AEPD, guía de cookies: https://www.aepd.es/guias/guia-cookies.pdf
- Google AdSense CMP: https://support.google.com/adsense/answer/13554116?hl=es
- Google AdSense edad: https://support.google.com/adsense/answer/14230?hl=es
