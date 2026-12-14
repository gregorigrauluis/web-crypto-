# ALERTA DE DESPLIEGUE — Nodari Crypto

**Fecha:** 4 de noviembre de 2026

## No sobrescribir producción sin reconciliar el repositorio

Se ha abierto la portada pública `https://www.nodaricrypto.com/`. La versión visible es distinta de la carpeta de proyecto entregada:

- **Producción observada:** portada en inglés; posicionamiento orientado a EE. UU., Canadá, Reino Unido, Australia y Alemania; campos de precio en EUR; textos de “demo rates/demo pricing”; y un bloque de newsletter que indica que el proveedor sigue pendiente.
- **Carpeta de trabajo:** 26 páginas HTML, todas con `lang="es"`; mercado y gráficos normalizados a USD; no hay bloque/newsletter implementado; formulario de contacto mediante función Resend pendiente de clave y prueba real.

La portada publicada confirma estas diferencias en el contenido visible. No se ha podido leer desde esta herramienta el estado de `/api/market`, `sitemap.xml` ni `ads.txt` del dominio, por lo que no se afirma que esos endpoints fallen.

**Acción obligatoria:** facilita el enlace del repositorio de GitHub que está conectado a Vercel, o exporta un ZIP nuevo desde esa rama. No envíes contraseñas ni tokens. Hay que comparar los archivos y decidir qué contenidos de la web inglesa se conservan antes de sustituirla.

## Host canónico

La URL sin `www` redirige a `https://www.nodaricrypto.com/`. Por eso este paquete lleva los campos canonical, Open Graph y sitemap normalizados a `www`. Si quieres que el host principal sea el dominio sin `www`, habría que cambiar la redirección y volver a alinear esos campos antes de desplegar.

## No publicar los documentos internos

El paquete final separa `website/` (archivos que se pueden desplegar) de `documentacion-interna/` (auditoría, instrucciones y borradores legales). Solo se debe desplegar el contenido de `website/`. Los borradores legales no son texto definitivo y conservan campos pendientes.
