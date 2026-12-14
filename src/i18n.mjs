// Interface strings and route maps for every language.
// Editorial content lives in /content; these are UI labels only.

export const LOCALES = {
  en: { code: 'en', ogLocale: 'en_US', name: 'English', short: 'EN', numberLocale: 'en-US', home: '/' },
  es: { code: 'es', ogLocale: 'es_ES', name: 'Español', short: 'ES', numberLocale: 'es-ES', home: '/es' }
};

// Canonical paths of structural pages, per language.
export const ROUTES = {
  en: {
    home: '/', markets: '/markets', coins: '/coins', tools: '/tools', learn: '/learn', glossary: '/glossary',
    about: '/about', editorial: '/editorial-policy', contact: '/contact', privacy: '/privacy-policy',
    cookies: '/cookie-policy', terms: '/terms', disclaimer: '/disclaimer', legal: '/legal-notice'
  },
  es: {
    home: '/es', markets: '/es/mercado', coins: '/es/criptomonedas', tools: '/es/herramientas', learn: '/es/aprender', glossary: '/es/glosario',
    about: '/es/sobre-nosotros', editorial: '/es/politica-editorial', contact: '/es/contacto', privacy: '/es/privacidad',
    cookies: '/es/cookies', terms: '/es/terminos', disclaimer: '/es/aviso-de-riesgo', legal: '/es/aviso-legal'
  }
};

export const T = {
  en: {
    skip: 'Skip to content',
    tagline: 'Live crypto prices, charts and clear explanations',
    nav_markets: 'Markets', nav_coins: 'Coins', nav_tools: 'Tools', nav_learn: 'Learn', nav_glossary: 'Glossary',
    search_ph: 'Search coins, tools and guides', search_label: 'Search', theme: 'Switch light/dark theme', menu: 'Open menu', close: 'Close',
    currency: 'Currency', language: 'Language',
    home: 'Home', updated: 'Updated', published: 'Published', by: 'By', min_read: 'min read', on_this_page: 'On this page',
    related: 'Keep learning', related_tools: 'More free tools', related_coins: 'Other coins',
    ad_label: 'Advertisement',
    footer_about: 'Independent crypto market data and plain-language education. Nodari does not sell crypto, manage money or give personal investment advice.',
    footer_markets: 'Markets & tools', footer_learn: 'Learn', footer_company: 'Company', footer_legal: 'Legal',
    about: 'About Nodari', editorial: 'Editorial policy', contact: 'Contact', privacy: 'Privacy policy', cookies: 'Cookie policy',
    terms: 'Terms of use', disclaimer: 'Risk disclaimer', legal: 'Legal notice', privacy_settings: 'Privacy settings',
    all_coins: 'All coins', all_tools: 'All tools', all_guides: 'All guides',
    data_sources: 'Market data: CoinGecko, Binance, Coinbase, Kraken, mempool.space and Alternative.me. Prices are indicative, can be delayed and are not an offer to buy or sell.',
    risk_footer: 'Crypto-assets are highly volatile and you can lose all the money you put in. Nothing on this site is financial, investment, tax or legal advice.',
    rights: 'All rights reserved.',
    risk_box_title: 'Educational content, not advice',
    risk_box: 'This page explains how things work. It is not a recommendation to buy, sell or hold any asset. Crypto-assets are volatile, may be lightly regulated where you live and can lose all their value. Check the regulator in your country before using any platform.',
    sources: 'Sources',
    // live data
    price: 'Price', change_1h: '1h', change_24h: '24h', change_7d: '7d', market_cap: 'Market cap', volume_24h: 'Volume (24h)',
    circulating: 'Circulating supply', max_supply: 'Max supply', fdv: 'Fully diluted value', ath: 'All-time high', from_ath: 'from ATH',
    range_24h: '24h range', low: 'Low', high: 'High', rank: 'Rank', last_7d: 'Last 7 days', coin: 'Coin', no_limit: 'No fixed cap',
    live: 'Live', chart_line: 'Line', chart_candles: 'Candles',
    loading: 'Loading live data…',
    total_mcap: 'Total market cap', total_vol: '24h volume', btc_dom: 'BTC dominance', eth_dom: 'ETH dominance', fear_greed: 'Fear & Greed',
    top_coins: 'Top cryptocurrencies by market cap', view_all: 'View all 100 coins', gainers: 'Top gainers (24h)', losers: 'Top losers (24h)', trending: 'Trending searches',
    featured_chart: 'Live price chart', filter_ph: 'Filter by name or symbol',
    convert: 'Convert', convert_title: 'Price converter',
    // home
    home_h1: 'Crypto prices, live charts and plain-English guides',
    home_lead: 'Track the top 100 cryptocurrencies in real time, run the numbers with free calculators and learn how the market actually works — without hype and without paid rankings.',
    home_tools_h: 'Free crypto tools', home_tools_p: 'Calculators and trackers powered by live data. No sign-up, no tracking pixels from us.',
    home_learn_h: 'Learn the fundamentals', home_learn_p: 'Long-form guides that explain the mechanics, the risks and the questions to ask before you trust any platform or token.',
    home_trust_h: 'How Nodari works',
    home_trust_1t: 'Real data, clearly labelled', home_trust_1: 'Prices come from public market APIs and refresh automatically. When a source is down we say so instead of showing made-up numbers.',
    home_trust_2t: 'Education, not promotion', home_trust_2: 'We do not run paid listings, sell tokens or take affiliate fees from exchanges. Ads are served by Google and are clearly marked.',
    home_trust_3t: 'Sources you can check', home_trust_3: 'Guides cite primary documentation and regulators, show the date they were reviewed and are corrected when facts change.',
    read_guide: 'Read guide', open_tool: 'Open tool', see_price: 'Price & chart',
    lang_suggest: 'This page is also available in Spanish.', lang_suggest_cta: 'Leer en español',
    notfound_h: 'Page not found', notfound_p: 'The page you were looking for does not exist or has moved. Try the search box or one of these sections:',
    glossary_jump: 'Jump to letter',
    contact_form_name: 'Name', contact_form_email: 'Email', contact_form_msg: 'Message', contact_form_send: 'Send message',
    contact_form_note: 'We only use your details to reply to you. See the privacy policy.'
  },
  es: {
    skip: 'Saltar al contenido',
    tagline: 'Precios cripto en vivo, gráficos y explicaciones claras',
    nav_markets: 'Mercado', nav_coins: 'Monedas', nav_tools: 'Herramientas', nav_learn: 'Aprender', nav_glossary: 'Glosario',
    search_ph: 'Busca monedas, herramientas y guías', search_label: 'Buscar', theme: 'Cambiar tema claro/oscuro', menu: 'Abrir menú', close: 'Cerrar',
    currency: 'Moneda', language: 'Idioma',
    home: 'Inicio', updated: 'Actualizado', published: 'Publicado', by: 'Por', min_read: 'min de lectura', on_this_page: 'En esta página',
    related: 'Sigue aprendiendo', related_tools: 'Más herramientas gratis', related_coins: 'Otras monedas',
    ad_label: 'Publicidad',
    footer_about: 'Datos de mercado cripto y educación en lenguaje claro. Nodari no vende criptomonedas, no gestiona dinero y no ofrece asesoramiento de inversión personalizado.',
    footer_markets: 'Mercado y herramientas', footer_learn: 'Aprender', footer_company: 'Nodari', footer_legal: 'Legal',
    about: 'Sobre Nodari', editorial: 'Política editorial', contact: 'Contacto', privacy: 'Política de privacidad', cookies: 'Política de cookies',
    terms: 'Términos de uso', disclaimer: 'Aviso de riesgo', legal: 'Aviso legal', privacy_settings: 'Configuración de privacidad',
    all_coins: 'Todas las monedas', all_tools: 'Todas las herramientas', all_guides: 'Todas las guías',
    data_sources: 'Datos de mercado: CoinGecko, Binance, Coinbase, Kraken, mempool.space y Alternative.me. Los precios son orientativos, pueden llegar con retraso y no son una oferta de compra o venta.',
    risk_footer: 'Los criptoactivos son muy volátiles y puedes perder todo el dinero invertido. Nada de este sitio es asesoramiento financiero, de inversión, fiscal ni jurídico.',
    rights: 'Todos los derechos reservados.',
    risk_box_title: 'Contenido educativo, no asesoramiento',
    risk_box: 'Esta página explica cómo funcionan las cosas. No es una recomendación de comprar, vender o mantener ningún activo. Los criptoactivos son volátiles, pueden estar poco regulados y pueden perder todo su valor. Comprueba el supervisor de tu país antes de usar cualquier plataforma.',
    sources: 'Fuentes',
    price: 'Precio', change_1h: '1 h', change_24h: '24 h', change_7d: '7 d', market_cap: 'Capitalización', volume_24h: 'Volumen (24 h)',
    circulating: 'Suministro circulante', max_supply: 'Suministro máximo', fdv: 'Valoración totalmente diluida', ath: 'Máximo histórico', from_ath: 'desde el máximo',
    range_24h: 'Rango 24 h', low: 'Mín.', high: 'Máx.', rank: 'Puesto', last_7d: 'Últimos 7 días', coin: 'Moneda', no_limit: 'Sin límite fijo',
    live: 'En vivo', chart_line: 'Línea', chart_candles: 'Velas',
    loading: 'Cargando datos en vivo…',
    total_mcap: 'Capitalización total', total_vol: 'Volumen 24 h', btc_dom: 'Dominancia BTC', eth_dom: 'Dominancia ETH', fear_greed: 'Miedo y codicia',
    top_coins: 'Principales criptomonedas por capitalización', view_all: 'Ver las 100 monedas', gainers: 'Mayores subidas (24 h)', losers: 'Mayores caídas (24 h)', trending: 'Tendencias de búsqueda',
    featured_chart: 'Gráfico de precio en vivo', filter_ph: 'Filtra por nombre o símbolo',
    convert: 'Convertir', convert_title: 'Conversor de precio',
    home_h1: 'Precios cripto, gráficos en vivo y guías en español claro',
    home_lead: 'Sigue las 100 principales criptomonedas en tiempo real, haz números con calculadoras gratuitas y aprende cómo funciona de verdad el mercado, sin promesas y sin rankings pagados.',
    home_tools_h: 'Herramientas cripto gratis', home_tools_p: 'Calculadoras y monitores con datos en vivo. Sin registro.',
    home_learn_h: 'Aprende lo esencial', home_learn_p: 'Guías extensas que explican el funcionamiento, los riesgos y las preguntas que conviene hacerse antes de confiar en una plataforma o un token.',
    home_trust_h: 'Cómo trabaja Nodari',
    home_trust_1t: 'Datos reales y etiquetados', home_trust_1: 'Los precios proceden de APIs públicas de mercado y se actualizan solos. Si una fuente falla lo indicamos, nunca mostramos cifras inventadas.',
    home_trust_2t: 'Educación, no promoción', home_trust_2: 'No hay listados pagados, no vendemos tokens ni cobramos comisiones de exchanges. Los anuncios los sirve Google y están señalizados.',
    home_trust_3t: 'Fuentes comprobables', home_trust_3: 'Las guías citan documentación primaria y supervisores, muestran su fecha de revisión y se corrigen cuando cambian los hechos.',
    read_guide: 'Leer guía', open_tool: 'Abrir herramienta', see_price: 'Precio y gráfico',
    lang_suggest: 'Esta página también está disponible en inglés.', lang_suggest_cta: 'Read in English',
    notfound_h: 'Página no encontrada', notfound_p: 'La página que buscas no existe o se ha movido. Usa el buscador o visita una de estas secciones:',
    glossary_jump: 'Ir a la letra',
    contact_form_name: 'Nombre', contact_form_email: 'Email', contact_form_msg: 'Mensaje', contact_form_send: 'Enviar mensaje',
    contact_form_note: 'Solo usamos tus datos para responderte. Consulta la política de privacidad.'
  }
};

// Strings needed by the browser scripts (kept small on purpose).
export const CLIENT_T = {
  en: {
    loading: 'Loading…', unavailable: 'Live data is temporarily unavailable. Retrying automatically.', retry: 'Retry', line: 'Line', candles: 'Candles',
    updated: 'Updated', live: 'Live', delayed: 'Delayed', price: 'Price', open: 'Open', high: 'High', low: 'Low', close: 'Close', volume: 'Volume',
    no_results: 'No results', coins: 'Coins', pages: 'Pages', see_chart: 'Price chart', rank: 'Rank', market_cap: 'Market cap', volume_24h: 'Volume 24h',
    circulating: 'Circulating supply', no_limit: 'No fixed cap', open_page: 'Open full page', ago: 'ago', sec: 's',
    fng: { 'Extreme Fear': 'Extreme fear', 'Fear': 'Fear', 'Neutral': 'Neutral', 'Greed': 'Greed', 'Extreme Greed': 'Extreme greed' },
    days: 'days', hours: 'hours', minutes: 'minutes', seconds: 'seconds',
    invested: 'Total invested', value: 'Portfolio value', sent: 'Message sent. Thank you — we usually reply within a few working days.',
    not_configured: 'The contact form is not active yet. Please email us directly at', rate_limited: 'You have sent several messages in a row. Please try again later.',
    send_failed: 'The message could not be sent. Please email us directly at', offline: 'You seem to be offline. Please try again.', sending: 'Sending…',
    lang_suggest: 'Esta página también está disponible en español.', lang_cta: 'Leer en español'
  },
  es: {
    loading: 'Cargando…', unavailable: 'Los datos en vivo no están disponibles temporalmente. Reintentando automáticamente.', retry: 'Reintentar', line: 'Línea', candles: 'Velas',
    updated: 'Actualizado', live: 'En vivo', delayed: 'Con retraso', price: 'Precio', open: 'Apertura', high: 'Máximo', low: 'Mínimo', close: 'Cierre', volume: 'Volumen',
    no_results: 'Sin resultados', coins: 'Monedas', pages: 'Páginas', see_chart: 'Gráfico de precio', rank: 'Puesto', market_cap: 'Capitalización', volume_24h: 'Volumen 24 h',
    circulating: 'Suministro circulante', no_limit: 'Sin límite fijo', open_page: 'Abrir ficha completa', ago: 'hace', sec: 's',
    fng: { 'Extreme Fear': 'Miedo extremo', 'Fear': 'Miedo', 'Neutral': 'Neutral', 'Greed': 'Codicia', 'Extreme Greed': 'Codicia extrema' },
    days: 'días', hours: 'horas', minutes: 'minutos', seconds: 'segundos',
    invested: 'Total invertido', value: 'Valor de la cartera', sent: 'Mensaje enviado. Gracias; solemos responder en pocos días laborables.',
    not_configured: 'El formulario aún no está activo. Escríbenos directamente a', rate_limited: 'Has enviado varios mensajes seguidos. Inténtalo más tarde.',
    send_failed: 'No se pudo enviar el mensaje. Escríbenos directamente a', offline: 'Parece que no tienes conexión. Inténtalo de nuevo.', sending: 'Enviando…',
    lang_suggest: 'This page is also available in English.', lang_cta: 'Read in English'
  }
};
