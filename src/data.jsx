// ─────────────────────────────────────────────────────────────
// BOBO — data model: locations, catalog, seed orders, courier route
// ─────────────────────────────────────────────────────────────
// React hooks — declared once, shared across all babel scripts on the page
const { useState, useEffect, useRef } = React;

const LOCATIONS = [
  { id: 'shoreditch', name: 'Shoreditch', addr: '5 Rivington St, EC2A' },
  { id: 'clapham',    name: 'Clapham',    addr: '21 The Pavement, SW4' },
  { id: 'stalbans',   name: 'St. Albans', addr: '8 Market Pl, AL3' },
  { id: 'chigwell',   name: 'Chigwell',   addr: '92 High Rd, IG7' },
  { id: 'stratford',  name: 'Stratford',  addr: '1 Westfield Ave, E20' },
  { id: 'swoodford',  name: 'South Woodford', addr: '114 George Ln, E18' },
  { id: 'wanstead',   name: 'Wanstead',   addr: '60 High St, E11' },
];

// category meta — tile tint + accent for the placeholder thumbnails
const CATS = {
  bread:  { id: 'bread',  label: 'Kitchen bread',        from: 'kitchen', tile: '#e7e9e2', ink: '#4f5a44' },
  smoked: { id: 'smoked', label: 'Smoked · meat · prep', from: 'kitchen', tile: '#e9e0d8', ink: '#6f4a36' },
  pastry: { id: 'pastry', label: 'Pastry · retail bakery', from: 'bakery', tile: '#dde9e1', ink: '#14503c' },
};

// unit: 'item' = per item (stepper of 1), 'kg' = per kg (stepper of 0.25), note = allow note
function mk(id, name, cat, price, unit, opts) {
  return { id, name, cat, price, unit, note: !!(opts && opts.note), short: (opts && opts.short) || name };
}

const CATALOG = [
  // ── Kitchen bread (per item) ──
  mk('sourdough',  'Sourdough Bread', 'bread', 4.20, 'item', { short: 'Sourdough' }),
  mk('focaccia',   'Focaccia',        'bread', 3.80, 'item'),
  mk('burgerbun',  'Burger Bun',      'bread', 0.90, 'item', { short: 'Burger Bun' }),

  // ── Smoked / meat / prep (per kg) ──
  mk('s_lamb',     'Smoked Lamb',     'smoked', 28.00, 'kg', { short: 'Smoked Lamb' }),
  mk('s_brisket',  'Smoked Brisket',  'smoked', 24.00, 'kg', { short: 'Smoked Brisket' }),
  mk('s_chicken',  'Smoked Chicken',  'smoked', 16.00, 'kg', { short: 'Smoked Chicken' }),
  mk('h_bacon',    'Halal Bacon',     'smoked', 18.00, 'kg', { short: 'Halal Bacon' }),
  mk('h_sausage',  'Halal Sausage',   'smoked', 14.00, 'kg', { short: 'Halal Sausage' }),
  mk('pickled',    'Pickled Goods',   'smoked', 9.00,  'kg', { note: true, short: 'Pickled Goods' }),

  // ── Pastry / retail bakery (per item) ──
  mk('cbun_plain', 'Plain Cruffin Buns',          'pastry', 3.20, 'item', { short: 'Plain C.Buns' }),
  mk('rasp_choco', 'Raspberry & White Choc',      'pastry', 3.60, 'item', { short: 'Rasp · White Choc' }),
  mk('cbun_pist',  'Pistachio Cruffin Buns',      'pastry', 3.80, 'item', { short: 'Pist. C.Buns' }),
  mk('cbun_apple', 'Apple Cruffin Buns',          'pastry', 3.40, 'item', { short: 'Apple C.Buns' }),
  mk('alm_crois',  'Almond Croissant',            'pastry', 3.40, 'item', { short: 'Almond Croissant' }),
  mk('pist_pain',  'Pistachio Pain au Chocolat',  'pastry', 3.90, 'item', { short: 'Pist. Pain au Choc' }),
  mk('dark_crois', 'Dark Croissants',             'pastry', 3.00, 'item', { short: 'Dark Croissants' }),
  mk('croissant',  'Croissants',                  'pastry', 2.80, 'item', { short: 'Croissants' }),
  mk('pain_choc',  'Pain au Chocolat',            'pastry', 3.10, 'item', { short: 'Pain au Choc' }),
  mk('pista_susie','Pista / Choco Pain au Suisse','pastry', 3.90, 'item', { short: 'Pain au Suisse' }),
  mk('the_bow',    'The Bow · Dulce',             'pastry', 4.20, 'item', { short: 'The Bow · Dulce' }),
  mk('brownie',    'Brownie',                     'pastry', 2.90, 'item', { short: 'Brownie' }),
  mk('pain_raisin','Pain au Raisin',              'pastry', 3.10, 'item', { short: 'Pain au Raisin' }),
  mk('apr_danish', 'Apricot & Almond Danish',     'pastry', 3.50, 'item', { short: 'Apricot Danish' }),
  mk('walnut_ck',  'Walnut & Chocolate Cookie',   'pastry', 2.60, 'item', { short: 'Walnut Cookie' }),
  mk('choco_ck',   'Chocolate Cookies',           'pastry', 2.40, 'item', { short: 'Choco Cookies' }),
  mk('honey_cake', 'Honey Cake',                  'pastry', 4.50, 'item', { short: 'Honey Cake' }),
  mk('toffee_cake','Toffee Cake',                 'pastry', 4.50, 'item', { short: 'Toffee Cake' }),
  mk('snicker',    'Snicker Round',               'pastry', 3.30, 'item', { short: 'Snicker Round' }),
  mk('apple_tart', 'Apple Tart',                  'pastry', 3.70, 'item', { short: 'Apple Tart' }),
  mk('ret_focac',  'Retail Focaccia',             'pastry', 4.00, 'item', { short: 'Ret. Focaccia' }),
  mk('ret_sourd',  'Retail Sourdough',            'pastry', 4.60, 'item', { short: 'Ret. Sourdough' }),
];

const CATALOG_BY_ID = Object.fromEntries(CATALOG.map(i => [i.id, i]));
const CAT_ORDER = ['bread', 'smoked', 'pastry'];

const DAYS = [
  { id: 'mon', short: 'MON', long: 'Monday',    date: 2 },
  { id: 'tue', short: 'TUE', long: 'Tuesday',   date: 3 },
  { id: 'wed', short: 'WED', long: 'Wednesday', date: 4 },
  { id: 'thu', short: 'THU', long: 'Thursday',  date: 5 },
  { id: 'fri', short: 'FRI', long: 'Friday',    date: 6 },
  { id: 'sat', short: 'SAT', long: 'Saturday',  date: 7, weekend: true },
  { id: 'sun', short: 'SUN', long: 'Sunday',    date: 8, weekend: true },
];

// Real product photography (Unsplash, verified-loading IDs)
const UNSPLASH = {
  sourdough: '1586444248902-2f64eddc13df', focaccia: '1509440159596-0249088772ff', burgerbun: '1598373182133-52452f7691ef',
  s_lamb: '1432139555190-58524dae6a55', s_brisket: '1544025162-d76694265947', s_chicken: '1607116667981-ff148a14e975',
  h_bacon: '1528607929212-2636ec44253e', h_sausage: '1607116667981-ff148a14e975', pickled: '1589010588553-46e8e7c21788',
  cbun_plain: '1612203985729-70726954388c', rasp_choco: '1565958011703-44f9829ba187', cbun_pist: '1612203985729-70726954388c',
  cbun_apple: '1612203985729-70726954388c', alm_crois: '1623334044303-241021148842', pist_pain: '1530610476181-d83430b64dcd',
  dark_crois: '1623334044303-241021148842', croissant: '1623334044303-241021148842', pain_choc: '1530610476181-d83430b64dcd',
  pista_susie: '1551024601-bec78aea704b', the_bow: '1571115177098-24ec42ed204d', brownie: '1590080875515-8a3a8dc5735e',
  pain_raisin: '1530610476181-d83430b64dcd', apr_danish: '1623334044303-241021148842', walnut_ck: '1558961363-fa8fdf82db35',
  choco_ck: '1583743089695-4b816a340f82', honey_cake: '1571115177098-24ec42ed204d', toffee_cake: '1606890737304-57a1ca8a5b62',
  snicker: '1590080875515-8a3a8dc5735e', apple_tart: '1551024601-bec78aea704b', ret_focac: '1509440159596-0249088772ff',
  ret_sourd: '1586444248902-2f64eddc13df',
};
const photoUrl = (item, px = 150) => {
  const id = UNSPLASH[item.id]; if (!id) return null;
  return 'https://images.unsplash.com/photo-' + id + '?w=' + px + '&h=' + px + '&fit=crop&q=72';
};

// Seed: Monday draft from the bakery (matches the reference)
const SEED_ORDER = {
  mon: { croissant: 20, pain_choc: 15, alm_crois: 8, sourdough: 6, s_brisket: 2.5, pickled: 1.5 },
  tue: { croissant: 18, pain_choc: 12, brownie: 10 },
  wed: { croissant: 22, pain_choc: 14, s_chicken: 3 },
  thu: { croissant: 18, pain_choc: 12 },
  fri: { croissant: 30, pain_choc: 20, honey_cake: 4, s_lamb: 4 },
  sat: { croissant: 40, pain_choc: 28, alm_crois: 16, rasp_choco: 12, sourdough: 10, s_brisket: 4, honey_cake: 6 },
  sun: { croissant: 36, pain_choc: 24, apr_danish: 12, choco_ck: 14, ret_sourd: 8, s_lamb: 3 },
};
const SEED_NOTES = { mon_pickled: 'Cornichons + pink onions' };

// ── Courier route (today) ──
const ROUTE = [
  { n: 1, loc: 'Shoreditch', addr: '5 Rivington St, EC2A', items: 57, lines: 5, status: 'delivered', time: '06:42' },
  { n: 2, loc: 'Stratford',  addr: '1 Westfield Ave, E20',  items: 64, lines: 5, status: 'delivered', time: '07:18' },
  { n: 3, loc: 'Wanstead',   addr: '60 High St, E11',       items: 38, lines: 4, status: 'enroute',   time: null  },
  { n: 4, loc: 'South Woodford', addr: '114 George Ln, E18', items: 41, lines: 4, status: 'pending', time: null },
  { n: 5, loc: 'Chigwell',   addr: '92 High Rd, IG7',       items: 29, lines: 3, status: 'pending',  time: null  },
];

const fmtGBP = (n) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtQty = (item, v) => item.unit === 'kg' ? (v % 1 === 0 ? v + ' kg' : v.toFixed(2).replace(/0$/, '') + ' kg') : String(v);

Object.assign(window, {
  LOCATIONS, CATS, CATALOG, CATALOG_BY_ID, CAT_ORDER, DAYS,
  SEED_ORDER, SEED_NOTES, ROUTE, fmtGBP, fmtQty, UNSPLASH, photoUrl,
});
