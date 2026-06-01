// ─────────────────────────────────────────────────────────────
// BOBO — Courier app
// ─────────────────────────────────────────────────────────────
const COURIER_TABS = [
  { id: 'route', label: 'Route', icon: 'route' },
  { id: 'map', label: 'Map', icon: 'pin' },
  { id: 'history', label: 'History', icon: 'clock' },
  { id: 'me', label: 'Me', icon: 'user' },
];

// deterministic mock line-items per stop
const STOP_LINES = {
  1: [['Croissants', 20], ['Pain au Choc', 15], ['Smoked Brisket', '2.5 kg'], ['Sourdough', 6], ['Almond Croissant', 8]],
  2: [['Croissants', 24], ['Pain au Choc', 18], ['Smoked Chicken', '3 kg'], ['Focaccia', 10], ['Honey Cake', 4]],
  3: [['Croissants', 14], ['Brownie', 10], ['Halal Sausage', '2 kg'], ['Burger Bun', 12]],
  4: [['Croissants', 16], ['Pain au Choc', 10], ['Smoked Lamb', '2 kg'], ['Apple Tart', 6]],
  5: [['Croissants', 12], ['Choco Cookies', 8], ['Pickled Goods', '1 kg']],
};

function useRouteState() {
  const [stops, setStops] = useState(() => {
    try { const s = JSON.parse(localStorage.getItem('bobo_route_v3')); if (s) return s; } catch (e) {}
    return ROUTE.map(r => ({ ...r }));
  });
  useEffect(() => { localStorage.setItem('bobo_route_v3', JSON.stringify(stops)); }, [stops]);

  const confirmCurrent = () => setStops(prev => {
    const next = prev.map(s => ({ ...s }));
    const i = next.findIndex(s => s.status === 'enroute');
    if (i === -1) return next;
    const now = new Date();
    next[i].status = 'delivered';
    next[i].time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    next[i].proof = true;
    const j = next.findIndex(s => s.status === 'pending');
    if (j !== -1) next[j].status = 'enroute';
    return next;
  });
  const reset = () => setStops(ROUTE.map(r => ({ ...r })));
  return { stops, confirmCurrent, reset };
}

function StopCard({ stop, expanded, onToggle }) {
  const badgeCls = stop.status === 'delivered' ? 'sb-done' : stop.status === 'enroute' ? 'sb-now' : 'sb-wait';
  return (
    <div className={'scard' + (stop.status === 'enroute' ? ' now' : '') + (expanded ? ' open' : '')}>
      <button className="scard-hd" onClick={onToggle}>
        <span className={'sbadge ' + badgeCls}>{stop.status === 'delivered' ? <Icon name="check" size={16} sw={2.6} stroke="#fff" /> : stop.n}</span>
        <div className="scard-txt">
          <div className="scard-name">BOBO {stop.loc}</div>
          <div className="scard-addr">{stop.addr}</div>
        </div>
        <StatusPill kind={stop.status} />
      </button>
      <div className="scard-meta">
        <span>{stop.items} items · {stop.lines} lines</span>
        {stop.status === 'delivered'
          ? <span className="meta-proof"><Icon name="camera" size={14} sw={1.8} stroke="#14503c" /> proof · {stop.time}</span>
          : <span className="meta-open" onClick={onToggle}>{expanded ? 'Hide items' : 'View items'}</span>}
      </div>
      {expanded && (
        <div className="scard-lines">
          {(STOP_LINES[stop.n] || []).map(([n, q], k) => (
            <div key={k} className="sline"><span>{n}</span><span className="sline-q">{q}</span></div>
          ))}
        </div>
      )}
    </div>
  );
}

function RouteScreen({ route }) {
  const [open, setOpen] = useState(null);
  const delivered = route.stops.filter(s => s.status === 'delivered').length;
  const current = route.stops.find(s => s.status === 'enroute');
  const allDone = delivered === route.stops.length;
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">Carl · Courier</div><h1 className="display">Route · today</h1></header>
        <div className="banner ok" style={{ marginTop: 4 }}>
          <span className="bnr-ic"><Icon name="box" size={15} sw={1.8} stroke="#14503c" /></span>
          <div><strong>{route.stops.length} stops · {delivered} delivered.</strong> Pickup at the bakery confirmed 06:10 AM.</div>
        </div>
        <div className="cat-list" style={{ marginTop: 16 }}>
          {route.stops.map(s => (
            <StopCard key={s.n} stop={s} expanded={open === s.n} onToggle={() => setOpen(open === s.n ? null : s.n)} />
          ))}
        </div>
        <div style={{ height: 8 }} />
      </div>
      <div className="actionbar">
        <button className={'cta' + (allDone ? ' done' : '')} onClick={() => allDone ? route.reset() : route.confirmCurrent()}>
          {allDone ? (<><Icon name="check" size={20} sw={2.4} stroke="#fff" /> Route complete · restart</>) : 'Confirm delivery'}
        </button>
        <div className="actionbar-sub">
          {allDone ? 'All stops delivered' : current ? `Stop ${current.n} of ${route.stops.length} · BOBO ${current.loc}` : `${delivered} of ${route.stops.length}`}
        </div>
      </div>
    </div>
  );
}

function MapScreen({ route }) {
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">Carl · Courier</div><h1 className="display">Map</h1></header>
        <div className="mapbox">
          <div className="map-grid" />
          <svg className="map-path" viewBox="0 0 300 360" preserveAspectRatio="none">
            <path d="M40 60 C120 90 90 180 180 200 S150 300 250 320" fill="none" stroke="#14503c" strokeWidth="2.4" strokeDasharray="2 7" strokeLinecap="round" opacity="0.55" />
          </svg>
          {route.stops.map((s, i) => {
            const pos = [[40, 60], [120, 130], [180, 200], [210, 270], [250, 320]][i];
            const cls = s.status === 'delivered' ? 'mp-done' : s.status === 'enroute' ? 'mp-now' : 'mp-wait';
            return <span key={s.n} className={'mpin ' + cls} style={{ left: pos[0], top: pos[1] }}>{s.status === 'delivered' ? '✓' : s.n}</span>;
          })}
          <div className="map-legend">East London · 5 stops</div>
        </div>
        <div className="map-next">
          <Icon name="pin" size={18} sw={1.9} stroke="#14503c" />
          <div>
            <div className="mn-lab">Next stop</div>
            <div className="mn-name">{(route.stops.find(s => s.status === 'enroute') || route.stops[route.stops.length - 1]).loc} · {(route.stops.find(s => s.status === 'enroute') || route.stops[route.stops.length - 1]).addr}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HistoryScreen() {
  const days = [
    { d: 'Fri 30 May', stops: 5, items: 241 },
    { d: 'Thu 29 May', stops: 5, items: 198 },
    { d: 'Wed 28 May', stops: 4, items: 176 },
    { d: 'Tue 27 May', stops: 5, items: 220 },
  ];
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">Carl · Courier</div><h1 className="display">History</h1></header>
        <div className="cat-list" style={{ marginTop: 4 }}>
          {days.map(x => (
            <div key={x.d} className="dcard">
              <div className="dcard-top">
                <div><div className="dcard-day">{x.d}</div><div className="dcard-sub">{x.stops} stops · {x.items} items</div></div>
                <StatusPill kind="delivered" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CourierMe() {
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">Carl · Courier</div><h1 className="display">Me</h1></header>
        <div className="profile">
          <div className="profile-av">CA</div>
          <div><div className="profile-name">Carl</div><div className="profile-sub">Courier · East London route</div></div>
        </div>
        <div className="settings">
          {[['truck', 'Vehicle & route'], ['bell', 'Notifications'], ['clock', 'Shift · 06:00 – 11:00'], ['user', 'Account']].map(([ic, l], i, a) => (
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

function CourierApp() {
  const route = useRouteState();
  const [tab, setTab] = useState('route');
  return (
    <div className="app">
      <div className="app-body">
        {tab === 'route' && <RouteScreen route={route} />}
        {tab === 'map' && <MapScreen route={route} />}
        {tab === 'history' && <HistoryScreen />}
        {tab === 'me' && <CourierMe />}
      </div>
      <BottomTabs tabs={COURIER_TABS} active={tab} onChange={setTab} />
    </div>
  );
}

window.CourierApp = CourierApp;
