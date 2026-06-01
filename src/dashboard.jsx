// ─────────────────────────────────────────────────────────────
// BOBO — Owner / HQ dashboard app
// ─────────────────────────────────────────────────────────────
const OWNER_TABS = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'locations', label: 'Locations', icon: 'pin' },
  { id: 'production', label: 'Production', icon: 'box' },
  { id: 'me', label: 'Me', icon: 'user' },
];

const LOC_NAME = Object.fromEntries(LOCATIONS.map(l => [l.id, l]));

// today's per-location order status (£ sums to hero total)
const LOC_STATUS = [
  { id: 'stratford',  items: 64, value: 256.10, status: 'confirmed' },
  { id: 'shoreditch', items: 57, value: 228.40, status: 'confirmed' },
  { id: 'clapham',    items: 48, value: 198.50, status: 'confirmed' },
  { id: 'stalbans',   items: 41, value: 176.80, status: 'confirmed' },
  { id: 'wanstead',   items: 38, value: 164.20, status: 'draft' },
  { id: 'swoodford',  items: 33, value: 141.30, status: 'confirmed' },
  { id: 'chigwell',   items: 29, value: 122.60, status: 'draft' },
];

// aggregated production for today (across all locations)
const PRODUCTION = [
  ['croissant', 218], ['pain_choc', 156], ['choco_ck', 96], ['alm_crois', 64],
  ['brownie', 40], ['rasp_choco', 36], ['apr_danish', 28], ['honey_cake', 9],
  ['burgerbun', 60], ['sourdough', 48], ['focaccia', 22],
  ['s_chicken', 9], ['s_brisket', 14], ['s_lamb', 6], ['h_bacon', 5], ['pickled', 6],
];

const WEEK_REV = [
  ['Mon', 1288, true], ['Tue', 1140], ['Wed', 1320], ['Thu', 1180],
  ['Fri', 1610], ['Sat', 2240], ['Sun', 1980],
];

const dashTotals = () => {
  const value = LOC_STATUS.reduce((a, b) => a + b.value, 0);
  const items = LOC_STATUS.reduce((a, b) => a + b.items, 0);
  const confirmed = LOC_STATUS.filter(l => l.status === 'confirmed').length;
  const drafts = LOC_STATUS.filter(l => l.status === 'draft').length;
  return { value, items, confirmed, drafts };
};
const qtyText = (id, qty) => CATALOG_BY_ID[id].unit === 'kg' ? qty + ' kg' : String(qty);

function StatTile({ val, lab, warn }) {
  return (
    <div className="stat">
      <div className={'stat-val' + (warn ? ' warn' : '')}>{val}</div>
      <div className="stat-lab">{lab}</div>
    </div>
  );
}

function OverviewScreen({ onNav }) {
  const t = dashTotals();
  const maxRev = Math.max(...WEEK_REV.map(r => r[1]));
  const topBakes = PRODUCTION.filter(([id]) => CATALOG_BY_ID[id].unit === 'item').slice(0, 5);
  const maxBake = Math.max(...topBakes.map(b => b[1]));
  const topLocs = LOC_STATUS.slice(0, 4);

  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">BOBO HQ · Owner</div><h1 className="display">Today</h1></header>

        <div className="hero">
          <div className="hero-lab">Orders today · across 7 locations</div>
          <div className="hero-val">{fmtGBP(t.value)}</div>
          <div className="hero-row">
            <span className="hero-delta">▲ 12% vs last Mon</span>
            <span className="hero-sub">{t.items} items to fulfil</span>
          </div>
        </div>

        <div className="stat-grid">
          <StatTile val={t.items} lab="Items to make today" />
          <StatTile val={t.confirmed + '/7'} lab="Locations confirmed" />
          <StatTile val="2/5" lab="Delivery stops done" />
          <StatTile val={t.drafts} lab="Drafts still open" warn={t.drafts > 0} />
        </div>

        <div className="sec-hd"><span className="sec-title">This week · revenue</span><span className="sec-link">{fmtGBP(WEEK_REV.reduce((a, b) => a + b[1], 0))}</span></div>
        <div className="chart">
          <div className="bars">
            {WEEK_REV.map(([d, v, today]) => (
              <div key={d} className={'bcol' + (today ? ' today' : '')}>
                <div className="bar" style={{ height: (v / maxRev * 100) + '%' }} />
                <div className="bday">{d}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="sec-hd"><span className="sec-title">Top bakes today</span><span className="sec-link" onClick={() => onNav('production')}>See all</span></div>
        <div className="cat-list">
          {topBakes.map(([id, qty]) => {
            const item = CATALOG_BY_ID[id];
            return (
              <div key={id} className="prod">
                <Thumb item={item} size={42} />
                <div className="prod-mid">
                  <div className="prod-name">{item.short}</div>
                  <div className="prod-bar"><div className="prod-fill" style={{ width: (qty / maxBake * 100) + '%' }} /></div>
                </div>
                <div className="prod-qty">{qty}</div>
              </div>
            );
          })}
        </div>

        <div className="sec-hd"><span className="sec-title">Locations</span><span className="sec-link" onClick={() => onNav('locations')}>See all 7</span></div>
        <div className="cat-list">
          {topLocs.map(l => <LocRow key={l.id} l={l} />)}
        </div>
        <div style={{ height: 12 }} />
      </div>
    </div>
  );
}

function LocRow({ l }) {
  const loc = LOC_NAME[l.id];
  return (
    <div className="loc-row">
      <span className="loc-dot" style={{ background: l.status === 'confirmed' ? 'var(--sage)' : '#c79433' }} />
      <div className="loc-mid">
        <div className="loc-name">BOBO {loc.name}</div>
        <div className="loc-sub">{loc.addr}</div>
      </div>
      <div className="loc-right">
        <div className="loc-items">{l.items} items</div>
        <StatusPill kind={l.status === 'confirmed' ? 'confirmed' : 'draft'} />
      </div>
    </div>
  );
}

function LocationsScreen() {
  const t = dashTotals();
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">BOBO HQ · Owner</div><h1 className="display">Locations</h1></header>
        <div className="banner ok" style={{ marginTop: 4 }}>
          <span className="bnr-ic"><Icon name="pin" size={15} sw={1.8} stroke="#14503c" /></span>
          <div><strong>{t.confirmed} of 7 confirmed.</strong> {t.drafts} still on draft — they reopen if edited.</div>
        </div>
        <div className="cat-list" style={{ marginTop: 16 }}>
          {LOC_STATUS.map(l => <LocRow key={l.id} l={l} />)}
        </div>
      </div>
    </div>
  );
}

function ProductionScreen() {
  const groups = [
    { from: 'bakery', label: 'Bakery · pastry & bread' },
    { from: 'kitchen', label: 'Kitchen · smoked & prep' },
  ];
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">BOBO HQ · Owner</div><h1 className="display">Production</h1></header>
        <div className="banner ok" style={{ marginTop: 4 }}>
          <span className="bnr-ic"><Icon name="box" size={15} sw={1.8} stroke="#14503c" /></span>
          <div><strong>Today's make list.</strong> Everything 7 locations need, aggregated.</div>
        </div>
        {groups.map(g => {
          const rows = PRODUCTION.filter(([id]) => CATS[CATALOG_BY_ID[id].cat].from === g.from);
          return (
            <section key={g.from} className="cat">
              <div className="cat-hd"><span className="cat-name">{g.label}</span><span className="cat-from">{rows.length} lines</span></div>
              <div className="cat-list">
                {rows.map(([id, qty]) => {
                  const item = CATALOG_BY_ID[id];
                  return (
                    <div key={id} className="prod">
                      <Thumb item={item} size={42} />
                      <div className="prod-mid"><div className="prod-name">{item.short}</div><div className="prod-sub" style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>{item.unit === 'kg' ? 'per kg' : 'per item'}</div></div>
                      <div className="prod-qty">{qtyText(id, qty)}</div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
        <div style={{ height: 12 }} />
      </div>
    </div>
  );
}

function OwnerMe() {
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">BOBO HQ · Owner</div><h1 className="display">Me</h1></header>
        <div className="profile">
          <div className="profile-av">HQ</div>
          <div><div className="profile-name">BOBO HQ</div><div className="profile-sub">Owner · 7 locations · 1 kitchen · 1 bakery</div></div>
        </div>
        <div className="settings">
          {[['invoice', 'Reports & exports'], ['box', 'Catalog & pricing'], ['pin', 'Locations & teams'], ['bell', 'Alerts'], ['user', 'Account']].map(([ic, l], i, a) => (
            <button key={l} className={'set-row' + (i === a.length - 1 ? ' last' : '')}>
              <span className="set-ic"><Icon name={ic} size={19} sw={1.8} stroke="#14503c" /></span>
              <span className="set-label">{l}</span>
              <Icon name="chevR" size={16} sw={2} stroke="#b9bdb2" />
            </button>
          ))}
        </div>
        <button className="signout">Sign out</button>
      </div>
    </div>
  );
}

function OwnerApp() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="app">
      <div className="app-body">
        {tab === 'overview' && <OverviewScreen onNav={setTab} />}
        {tab === 'locations' && <LocationsScreen />}
        {tab === 'production' && <ProductionScreen />}
        {tab === 'me' && <OwnerMe />}
      </div>
      <BottomTabs tabs={OWNER_TABS} active={tab} onChange={setTab} />
    </div>
  );
}

window.OwnerApp = OwnerApp;
