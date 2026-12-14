// Coins that have a dedicated, editorially written page.
// cg = CoinGecko id, sym = ticker, cb = Coinbase product (null when not listed there).
export const COINS = [
  { key: 'bitcoin', sym: 'BTC', cg: 'bitcoin', img: 'https://coin-images.coingecko.com/coins/images/1/small/bitcoin.png?1696501400', name: 'Bitcoin', color: '#F7931A', cb: 'BTC-USD', en: '/coins/bitcoin', es: '/es/criptomonedas/bitcoin' },
  { key: 'ethereum', sym: 'ETH', cg: 'ethereum', img: 'https://coin-images.coingecko.com/coins/images/279/small/ethereum.png?1696501628', name: 'Ethereum', color: '#627EEA', cb: 'ETH-USD', en: '/coins/ethereum', es: '/es/criptomonedas/ethereum' },
  { key: 'solana', sym: 'SOL', cg: 'solana', img: 'https://coin-images.coingecko.com/coins/images/4128/small/solana.png?1718769756', name: 'Solana', color: '#9945FF', cb: 'SOL-USD', en: '/coins/solana', es: '/es/criptomonedas/solana' },
  { key: 'xrp', sym: 'XRP', cg: 'ripple', img: 'https://coin-images.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png?1696501442', name: 'XRP', color: '#0085C0', cb: 'XRP-USD', en: '/coins/xrp', es: '/es/criptomonedas/xrp' },
  { key: 'bnb', sym: 'BNB', cg: 'binancecoin', img: 'https://coin-images.coingecko.com/coins/images/825/small/bnb-icon2_2x.png?1696501970', name: 'BNB', color: '#F0B90B', cb: null, en: '/coins/bnb', es: '/es/criptomonedas/bnb' },
  { key: 'cardano', sym: 'ADA', cg: 'cardano', img: 'https://coin-images.coingecko.com/coins/images/975/small/cardano.png?1696502090', name: 'Cardano', color: '#2A71D0', cb: 'ADA-USD', en: '/coins/cardano', es: '/es/criptomonedas/cardano' },
  { key: 'dogecoin', sym: 'DOGE', cg: 'dogecoin', img: 'https://coin-images.coingecko.com/coins/images/5/small/dogecoin.png?1696501409', name: 'Dogecoin', color: '#C2A633', cb: 'DOGE-USD', en: '/coins/dogecoin', es: null },
  { key: 'chainlink', sym: 'LINK', cg: 'chainlink', img: 'https://coin-images.coingecko.com/coins/images/877/small/Chainlink_Logo_500.png?1760023405', name: 'Chainlink', color: '#2A5ADA', cb: 'LINK-USD', en: '/coins/chainlink', es: null }
];

// Symbols shown in the live ticker strip.
export const TICKER = ['BTC', 'ETH', 'SOL', 'XRP', 'BNB', 'DOGE', 'ADA', 'LINK', 'TRX', 'AVAX', 'LTC', 'DOT'];

// Fiat currencies offered in selectors.
export const FIATS = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'CHF', 'JPY', 'MXN', 'BRL', 'INR'];

// Minimal stroke icons (24x24 viewBox) used on cards and covers.
export const ICONS = {
  bitcoin: '<path d="M9 6h5.5a3 3 0 0 1 0 6H9zm0 6h6.5a3 3 0 0 1 0 6H9zM9 4v16M12 4v2M12 18v2"/>',
  ethereum: '<path d="M12 2 5 12l7 4 7-4zM5 13.5 12 22l7-8.5-7 4z"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 13.5h2"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="m7 15 4-4 3 3 5-6"/>',
  candles: '<path d="M7 3v4M7 17v4M17 5v3M17 16v4"/><rect x="5" y="7" width="4" height="10" rx="1"/><rect x="15" y="8" width="4" height="8" rx="1"/>',
  scale: '<path d="M12 3v18M5 21h14M6 7h12M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>',
  coins: '<circle cx="9" cy="9" r="6"/><path d="M15.5 9.2A6 6 0 1 1 9.2 15.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
  calculator: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 18 4-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  fire: '<path d="M12 21c4 0 7-2.7 7-6.5 0-3.5-2.5-5.5-4-8-.5 2-1.5 3-3 3.5C12 7 11 4.5 9 3c0 3.5-4 6-4 11.5C5 18.3 8 21 12 21z"/>',
  swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
  cart: '<path d="M3 4h2l2.5 11h10L20 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  dog: '<circle cx="12" cy="12" r="9"/><path d="M9 8h3.5a4 4 0 0 1 0 8H9zM9 8v8M7.5 12h5"/>',
  hexagon: '<path d="m12 2 8.5 5v10L12 22l-8.5-5V7z"/><path d="m12 7 4.3 2.5v5L12 17l-4.3-2.5v-5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
};

export const icon = (name, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.book}</svg>`;

// Section accent colours for generated covers.
export const SECTION_COLORS = {
  learn: ['#3461FF', '#22D3EE'],
  coins: ['#F59E0B', '#EF4444'],
  tools: ['#10B981', '#3461FF'],
  research: ['#8B5CF6', '#EC4899'],
  company: ['#64748B', '#3461FF'],
  legal: ['#64748B', '#94A3B8']
};
