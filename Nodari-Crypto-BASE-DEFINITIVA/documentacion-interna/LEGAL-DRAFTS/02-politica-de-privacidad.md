# 02 — Política de privacidad / Privacy policy

> **BORRADOR INCOMPLETO. La información sobre proveedores, bases jurídicas, conservación y transferencias debe confirmarse con la configuración real antes de publicar.**

## ESPAÑOL

**Última revisión del borrador:** 4 de noviembre de 2026  
**Sitio:** https://www.nodaricrypto.com/

### 1. Responsable del tratamiento

- **Responsable:** `[PENDIENTE: nombre y apellidos completos del responsable real]`.
- **Domicilio o establecimiento:** `[PENDIENTE: dirección legal que corresponda]`.
- **Correo para privacidad y derechos:** `contacto@nodarycripto.com` (facilitado por el titular; recepción pendiente de prueba).
- **Delegado de protección de datos:** `[PENDIENTE: confirmar si se ha designado o si existe obligación legal de designarlo]`.

### 2. Datos y tratamientos identificados en la versión revisada

#### A. Formulario de contacto

El formulario solicita nombre, dirección de correo electrónico y mensaje. El código del servidor valida los campos y, si las variables de entorno están configuradas, envía el mensaje mediante Resend al destinatario definido por el titular. La función no contiene una base de datos propia para almacenar los mensajes.

El proveedor de correo puede tratar los datos necesarios para entregar el mensaje y mantener sus propios registros técnicos. El mensaje también puede quedar almacenado en el buzón del destinatario y en las copias de seguridad o sistemas de correo que este utilice.

**Finalidad:** responder consultas, propuestas editoriales, comunicaciones y avisos de corrección.  
**Base jurídica:** `[PENDIENTE: determinar y documentar la base aplicable a cada tipo de consulta. Puede ser la aplicación de medidas precontractuales solicitadas por la persona cuando proceda; para otras consultas, valorar el interés legítimo documentado en gestionar y responder comunicaciones. No marcar automáticamente una casilla de consentimiento como base para todos los casos.]`  
**Conservación:** `[PENDIENTE: establecer un plazo o criterio concreto para el buzón, las copias y los registros del proveedor]`.

No se solicita información especialmente sensible. No envíes datos de salud, documentos de identidad, claves privadas, frases de recuperación ni información financiera confidencial.

#### B. Seguridad y funcionamiento técnico

Las solicitudes a la web y a sus funciones pueden generar datos técnicos como dirección IP, fecha y hora, ruta solicitada, agente de usuario, código de respuesta y metadatos necesarios para entregar el sitio, detectar errores y limitar abusos.

El código de las API utiliza la IP del visitante para aplicar límites de frecuencia. Si se configura Upstash Redis, el contador puede tratarse mediante ese servicio; si no, el código utiliza un contador en memoria de la instancia. Debe confirmarse qué opción está activa en producción.

**Finalidad:** prestar el servicio, mantener su seguridad, limitar automatismos abusivos y diagnosticar fallos.  
**Base jurídica:** `[PENDIENTE: documentar la base aplicable, previsiblemente interés legítimo en la seguridad y funcionamiento, tras ponderar derechos y expectativas de los usuarios]`.  
**Conservación:** `[PENDIENTE: confirmar los periodos reales del proveedor de alojamiento, funciones, registros y, en su caso, Upstash]`.

#### C. Datos de mercado y uso del navegador

Las funciones del servidor consultan proveedores de datos de mercado, incluidos CoinMarketCap y CoinGecko; las consultas se normalizan y presentan en USD según el código revisado. El navegador solicita los datos a endpoints del propio sitio y el servidor consulta al proveedor externo.

En esta versión se ha eliminado la caché de mercado basada en `sessionStorage`. Los datos se mantienen en memoria JavaScript mientras la página está abierta y no se escriben en cookies ni Web Storage desde el código propio revisado. Esta conclusión debe comprobarse de nuevo en el dominio de producción, donde el hosting, la CMP u otros scripts futuros podrían añadir tecnologías de almacenamiento.

#### D. Analítica, newsletter y publicidad

Según la información facilitada por el titular, no se utiliza analítica, newsletter ni afiliación y todavía no se han generado ingresos. Los patrocinios se contemplan como posibilidad futura, no como actividad activa. En la copia ZIP revisada no se encontraron etiquetas de Google Analytics, script de newsletter ni código de AdSense. El titular informa de que la cuenta/sitio de AdSense fue rechazado; el motivo exacto debe comprobarse en la cuenta antes de valorar una nueva solicitud.

**Antes de añadir analítica, newsletter, publicidad u otros píxeles:** actualizar esta política, identificar finalidades, datos, proveedores, base jurídica, plazos y transferencias; implementar el mecanismo de consentimiento que corresponda; y comprobar que las etiquetas respetan la decisión del usuario.

### 3. Destinatarios y proveedores

En función de qué servicios estén realmente activos en producción, podrían intervenir:

- **Alojamiento y funciones del sitio:** `[PENDIENTE: confirmar proveedor, entidad contratante, región, registros y acuerdo de tratamiento. El proyecto usa configuración de Vercel, pero debe confirmarse que sigue siendo el hosting de producción.]`.
- **Envío de formularios:** Resend, según el código y la información facilitada. Confirmar el acuerdo de tratamiento, subencargados, región, conservación y posibles transferencias.
- **Límite de peticiones:** Upstash Redis solo si se han configurado sus variables de entorno.
- **Datos de mercado:** CoinMarketCap y CoinGecko; las consultas se normalizan y presentan en USD como proveedores consultados desde las funciones del servidor.
- **Otros:** `[PENDIENTE: CMP, AdSense u otros proveedores que se incorporen en el futuro]`.

No se debe afirmar que no existen transferencias internacionales hasta comprobar la entidad proveedora, subencargados, región y garantías contractuales aplicables. Si existen transferencias a terceros países, deben describirse y documentarse conforme al RGPD.

### 4. Plazos de conservación

Los plazos definitivos aún no se han facilitado. Deben establecerse por separado para:

- Mensajes de contacto y copias en el buzón.
- Registros técnicos e IP tratados por el alojamiento.
- Registros de seguridad y límites de peticiones, incluido Upstash si se activa.
- Preferencias de consentimiento y registros de la CMP, cuando se integre.

Los datos no deben conservarse indefinidamente. Se eliminarán o anonimizarán cuando dejen de ser necesarios, salvo conservación exigida para cumplir obligaciones legales o defender reclamaciones.

### 5. Derechos de las personas

Cuando resulte aplicable, se pueden ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad, así como retirar el consentimiento para tratamientos basados en él. Las solicitudes se enviarán a `contacto@nodarycripto.com` (facilitado por el titular; recepción aún no probada) e identificarán el derecho solicitado. Solo se podrá pedir información adicional razonable para verificar la identidad cuando sea necesario.

También se puede presentar una reclamación ante la Agencia Española de Protección de Datos: https://www.aepd.es/.

### 6. Seguridad

El titular aplicará medidas técnicas y organizativas apropiadas al riesgo. Las claves API deben permanecer en variables de entorno del servidor y nunca publicarse en el código cliente ni en el repositorio. El acceso a los proveedores y buzones debe limitarse a las personas autorizadas.

### 7. Cambios en esta política

Esta política deberá revisarse cuando se cambien los proveedores, se activen anuncios o analítica, se añada una newsletter, se modifique el formulario o se incorporen nuevas finalidades. La fecha de actualización se reflejará en la página.

### Referencias oficiales

- Reglamento (UE) 2016/679 (RGPD), especialmente arts. 5, 6, 12, 13, 28, 32 y 44 y siguientes: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Ley Orgánica 3/2018 (LOPDGDD): https://www.boe.es/eli/es/lo/2018/12/05/3/con
- Derechos de protección de datos (AEPD): https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos

---

## ENGLISH — Working translation

> **INCOMPLETE DRAFT. Hosting providers, legal bases, retention periods and international transfers must be confirmed against the live configuration before publication.**

**Draft review date:** 4 November 2026  
**Website:** https://www.nodaricrypto.com/

### 1. Data controller

- **Controller:** `[PENDING: full legal name of the actual controller]`.
- **Address or establishment:** `[PENDING: legally applicable address]`.
- **Privacy and data-rights email:** `contacto@nodarycripto.com` (provided by the operator; mailbox receipt not yet tested).
- **Data Protection Officer:** `[PENDING: confirm whether one has been appointed or is legally required]`.

### 2. Data and processing identified in the reviewed version

#### A. Contact form

The form requests a name, email address and message. The server-side code validates these fields and, when the relevant environment variables are configured, sends the message through Resend to the recipient selected by the operator. The function does not include its own database for storing messages.

The email provider may process the data required to deliver the message and maintain its own technical logs. The message may also be stored in the recipient's mailbox and in that mailbox provider's backups or mail systems.

**Purpose:** respond to enquiries, editorial proposals, communications and correction notices.  
**Legal basis:** `[PENDING: determine and document the lawful basis for each type of enquiry. This may be pre-contractual steps requested by the person where applicable; for other enquiries, assess a documented legitimate interest in handling and responding to communications. Do not automatically treat a checkbox as consent for every case.]`  
**Retention:** `[PENDING: set a specific period or criteria for the mailbox, copies and provider logs]`.

The form does not request special-category information. Do not send health data, identity documents, private keys, recovery phrases or confidential financial information.

#### B. Technical operation and security

Requests to the website and its functions may generate technical data such as IP address, date and time, requested path, user-agent, response code and metadata needed to deliver the site, detect errors and limit abuse.

The API code uses the visitor's IP address to apply request-rate limits. If Upstash Redis is configured, the counter may be processed through that service; otherwise, the code uses an in-memory counter for the running instance. The production configuration must be checked.

**Purpose:** provide the service, maintain security, limit abusive automation and diagnose failures.  
**Legal basis:** `[PENDING: document the applicable legal basis, likely a legitimate interest in security and operation after balancing users' rights and expectations]`.  
**Retention:** `[PENDING: verify the actual periods applied by the hosting provider, serverless functions, logs and Upstash if enabled]`.

#### C. Market data and browser storage

The server functions query market-data providers, including CoinMarketCap and CoinGecko according to the reviewed code. The browser requests data from the website's own endpoints and the server queries the external provider.

This version removes the market cache based on `sessionStorage`. Data remains in JavaScript memory while the page is open and the reviewed first-party code does not write it to cookies or Web Storage. This must be rechecked on the production domain, where hosting, a CMP or future third-party scripts may add storage technologies.

#### D. Analytics, newsletter and advertising

According to the information supplied by the operator, no analytics tool is used and no newsletter is offered. No Google Analytics tags, newsletter script or AdSense code were found in the reviewed ZIP. The operator reports that an AdSense account exists, but creating an account does not mean that ads are installed or that the website has been approved.

**Before adding analytics, newsletter, advertising or other tracking pixels:** update this policy, identify the purposes, data, providers, legal basis, retention periods and transfers; implement the applicable consent mechanism; and verify that tags respect the user's choice.

### 3. Recipients and service providers

Depending on which services are actually active in production, the following providers may be involved:

- **Website hosting and functions:** `[PENDING: confirm provider, contracting entity, region, logs and data-processing agreement. The project contains Vercel configuration, but the current production host must be confirmed.]`.
- **Contact-form delivery:** Resend, according to the code and information supplied. Confirm the data-processing agreement, subprocessors, region, retention and potential transfers.
- **Rate limiting:** Upstash Redis only if its environment variables are configured.
- **Market data:** CoinMarketCap and CoinGecko as providers queried by server-side functions.
- **Other providers:** `[PENDING: CMP, AdSense or other providers added in the future]`.

Do not state that no international transfers occur until the provider entity, subprocessors, processing region and applicable contractual safeguards have been checked. Any transfers to third countries must be described and documented under the GDPR.

### 4. Retention periods

Final retention periods have not yet been supplied. They must be set separately for:

- Contact messages and mailbox copies.
- Technical and IP logs processed by the hosting provider.
- Security and rate-limit records, including Upstash if enabled.
- Consent preferences and CMP logs once a CMP is integrated.

Data must not be kept indefinitely. It should be erased or anonymised when no longer necessary, unless retention is required to comply with legal duties or establish, exercise or defend legal claims.

### 5. Individual rights

Where applicable, individuals may exercise rights of access, rectification, erasure, objection, restriction and portability, and withdraw consent for processing based on consent. Requests should be sent to `contacto@nodarycripto.com` (provided by the operator; receipt not yet tested) and specify the right being exercised. Additional information may only be requested where reasonably necessary to verify identity.

A complaint may also be lodged with the Spanish Data Protection Agency (AEPD): https://www.aepd.es/.

### 6. Security

The controller will implement technical and organisational measures appropriate to the risk. API keys must remain in server-side environment variables and must never be exposed in client-side code or the repository. Access to providers and mailboxes must be restricted to authorised persons.

### 7. Changes to this policy

This policy must be reviewed whenever providers change, advertising or analytics are enabled, a newsletter is introduced, the form changes or new purposes are added. The update date will be shown on the page.

### Official references

- Regulation (EU) 2016/679 (GDPR): https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Spanish Organic Law 3/2018: https://www.boe.es/eli/es/lo/2018/12/05/3/con
- Data-protection rights (AEPD): https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos
