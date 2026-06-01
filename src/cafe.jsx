// ─────────────────────────────────────────────────────────────
// BOBO — Café / Location app
// ─────────────────────────────────────────────────────────────
const CAFE_TABS = [
  { id: 'order', label: 'Order', icon: 'home' },
  { id: 'deliveries', label: 'Deliveries', icon: 'truck' },
  { id: 'invoices', label: 'Invoices', icon: 'invoice' },
  { id: 'me', label: 'Me', icon: 'user' },
];

function useCafeState() {
  const [data, setData] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem('bobo_cafe_v3'));
      if (s) return s;
    } catch (e) {}
    return { order: SEED_ORDER, notes: SEED_NOTES, confirmed: false };
  });
  useEffect(() => { localStorage.setItem('bobo_cafe_v3', JSON.stringify(data)); }, [data]);

  const qty = (day, id) => (data.order[day] && data.order[day][id]) || 0;
  const setQty = (day, id, v) => setData(d => {
    const dayObj = { ...(d.order[day] || {}) };
    if (v > 0) dayObj[id] = v; else delete dayObj[id];
    return { ...d, order: { ...d.order, [day]: dayObj }, confirmed: false };
  });
  const note = (day, id) => data.notes[day + '_' + id] || '';
  const setNote = (day, id, v) => setData(d => ({ ...d, notes: { ...d.notes, [day + '_' + id]: v } }));
  const setConfirmed = (v) => setData(d => ({ ...d, confirmed: v }));
  return { data, qty, setQty, note, setNote, setConfirmed };
}

function dayStats(state, day) {
  const o = state.data.order[day] || {};
  let lines = 0, total = 0, units = 0;
  for (const id in o) {
    const item = CATALOG_BY_ID[id]; if (!item) continue;
    lines++; total += o[id] * item.price; units += o[id];
  }
  return { lines, total, units };
}

// ── Order screen ──
function OrderScreen({ state }) {
  const [day, setDay] = useState('mon');
  const [filter, setFilter] = useState('all');
  const stats = dayStats(state, day);
  const dayMeta = DAYS.find(d => d.id === day);
  const cats = filter === 'all' ? CAT_ORDER : [filter];

  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd">
          <div className="eyebrow">BOBO Shoreditch · Café</div>
          <h1 className="display">Weekly order</h1>
        </header>

        {/* week selector */}
        <div className="week-sel">
          <button className="wk-arrow" onClick={() => {}}><Icon name="chevL" size={20} sw={2.2} /></button>
          <div className="wk-label"><strong>Week 23</strong><span>Jun 2 – 8</span></div>
          <button className="wk-arrow" onClick={() => {}}><Icon name="chevR" size={20} sw={2.2} /></button>
        </div>

        {/* day chips */}
        <div className="days">
          {DAYS.map(d => {
            const s = dayStats(state, d.id);
            return (
              <button key={d.id} className={'day' + (day === d.id ? ' on' : '')} onClick={() => setDay(d.id)}>
                <span className="day-s">{d.short}</span>
                <span className="day-n">{d.date}</span>
                {s.lines > 0 && <span className="day-dot" />}
              </button>
            );
          })}
        </div>

        {/* status banner */}
        {state.data.confirmed ? (
          <div className="banner ok">
            <span className="bnr-ic"><Icon name="check" size={16} sw={2.4} stroke="#14503c" /></span>
            <div><strong>Week confirmed.</strong> The bakery has your order. Changes reopen the draft.</div>
          </div>
        ) : (
          <div className="banner draft">
            <span className="bnr-ic"><Icon name="hourglass" size={15} sw={2} stroke="#6e5b2e" /></span>
            <div><strong>Draft from the bakery.</strong> Confirm or adjust before Fri, 6:00 PM.</div>
          </div>
        )}

        {/* category filter */}
        <div className="seg">
          {[['all', 'All'], ['bread', 'Bread'], ['smoked', 'Smoked'], ['pastry', 'Pastry']].map(([k, l]) => (
            <button key={k} className={'seg-i' + (filter === k ? ' on' : '')} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>

        {/* product sections */}
        {cats.map(catId => {
          const cat = CATS[catId];
          const items = CATALOG.filter(i => i.cat === catId);
          return (
            <section key={catId} className="cat">
              <div className="cat-hd">
                <span className="cat-name">{cat.label}</span>
                <span className="cat-from">from {cat.from === 'kitchen' ? 'the kitchen' : 'the bakery'}</span>
              </div>
              <div className="cat-list">
                {items.map(item => {
                  const v = state.qty(day, item.id);
                  return (
                    <div key={item.id} className={'prow' + (v > 0 ? ' has' : '')}>
                      <div className="prow-main">
                        <Thumb item={item} />
                        <div className="prow-txt">
                          <div className="prow-name">{item.short}</div>
                          <div className="prow-sub">{fmtGBP(item.price)} · {item.unit === 'kg' ? 'per kg' : 'each'}</div>
                        </div>
                        <Stepper item={item} value={v} onChange={nv => state.setQty(day, item.id, nv)} />
                      </div>
                      {item.note && v > 0 && (
                        <input
                          className="prow-note"
                          placeholder="Add a note (e.g. cornichons, pink onions)…"
                          value={state.note(day, item.id)}
                          onChange={e => state.setNote(day, item.id, e.target.value)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
        <div style={{ height: 12 }} />
      </div>

      {/* sticky action */}
      <div className="actionbar">
        <button
          className={'cta' + (state.data.confirmed ? ' done' : '')}
          onClick={() => state.setConfirmed(!state.data.confirmed)}
        >
          {state.data.confirmed
            ? (<><Icon name="check" size={20} sw={2.4} stroke="#fff" /> Week confirmed</>)
            : 'Confirm week'}
        </button>
        <div className="actionbar-sub">
          {stats.lines} {stats.lines === 1 ? 'line' : 'lines'} · {dayMeta.long} total {fmtGBP(stats.total)}
        </div>
      </div>
    </div>
  );
}

// ── Deliveries screen ──
function DeliveriesScreen({ state }) {
  const rows = DAYS.map(d => ({ d, s: dayStats(state, d.id) })).filter(r => r.s.lines > 0);
  const statusFor = (i) => i === 0 ? 'delivered' : i === 1 ? 'enroute' : 'pending';
  const timeFor = (i) => i === 0 ? 'Delivered 06:42' : i === 1 ? 'Out for delivery · ETA 07:55' : 'Scheduled · early AM';
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">BOBO Shoreditch · Café</div><h1 className="display">Deliveries</h1></header>
        <div className="banner ok" style={{ marginTop: 4 }}>
          <span className="bnr-ic"><Icon name="box" size={15} sw={1.8} stroke="#14503c" /></span>
          <div><strong>This week.</strong> Smoked &amp; baked goods arrive each morning before open.</div>
        </div>
        <div className="cat-list" style={{ marginTop: 16 }}>
          {rows.map((r, i) => (
            <div key={r.d.id} className="dcard">
              <div className="dcard-top">
                <div>
                  <div className="dcard-day">{r.d.long} {r.d.date} Jun</div>
                  <div className="dcard-sub">{r.s.lines} lines · {Math.round(r.s.units)} items</div>
                </div>
                <StatusPill kind={statusFor(i)} />
              </div>
              <div className="dcard-foot">
                <Icon name="clock" size={15} sw={1.8} stroke="#80847a" />
                <span>{timeFor(i)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Invoices screen ──
function InvoicesScreen({ state }) {
  const wk = dayStats(state, 'mon');
  const list = [
    { wk: 'Week 23', range: 'Jun 2 – 8', amount: null, status: 'draft' },
    { wk: 'Week 22', range: 'May 26 – Jun 1', amount: 1184.20, status: 'due' },
    { wk: 'Week 21', range: 'May 19 – 25', amount: 1342.60, status: 'paid' },
    { wk: 'Week 20', range: 'May 12 – 18', amount: 1097.40, status: 'paid' },
    { wk: 'Week 19', range: 'May 5 – 11', amount: 1265.00, status: 'paid' },
  ];
  const outstanding = list.filter(l => l.status === 'due').reduce((a, b) => a + b.amount, 0);
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">BOBO Shoreditch · Café</div><h1 className="display">Invoices</h1></header>
        <div className="bigstat">
          <div className="bigstat-lab">Outstanding</div>
          <div className="bigstat-val">{fmtGBP(outstanding)}</div>
          <div className="bigstat-sub">1 invoice due · auto-charged Friday</div>
        </div>
        <div className="cat-list" style={{ marginTop: 16 }}>
          {list.map(l => (
            <div key={l.wk} className="inv-row">
              <div>
                <div className="inv-wk">{l.wk}</div>
                <div className="inv-range">{l.range}</div>
              </div>
              <div className="inv-right">
                <div className="inv-amt">{l.amount == null ? '—' : fmtGBP(l.amount)}</div>
                <StatusPill kind={l.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Me screen ──
function MeScreen() {
  const rows = [
    ['pin', 'Location & address'],
    ['clock', 'Order deadline · Fri 6:00 PM'],
    ['bell', 'Notifications'],
    ['invoice', 'Payment & billing'],
    ['user', 'Team & access'],
  ];
  return (
    <div className="screen">
      <div className="hd-scroll">
        <header className="hd"><div className="eyebrow">BOBO Shoreditch · Café</div><h1 className="display">Me</h1></header>
        <div className="profile">
          <div className="profile-av">SH</div>
          <div>
            <div className="profile-name">BOBO Shoreditch</div>
            <div className="profile-sub">5 Rivington St, EC2A · Café</div>
          </div>
        </div>
        <div className="settings">
          {rows.map(([ic, label], i) => (
            <button key={label} className={'set-row' + (i === rows.length - 1 ? ' last' : '')}>
              <span className="set-ic"><Icon name={ic} size={19} sw={1.8} stroke="#14503c" /></span>
              <span className="set-label">{label}</span>
              <Icon name="chevR" size={16} sw={2} stroke="#b9bdb2" />
            </button>
          ))}
        </div>
        <button className="signout">Sign out</button>
      </div>
    </div>
  );
}

function CafeApp() {
  const state = useCafeState();
  const [tab, setTab] = useState('order');
  return (
    <div className="app">
      <div className="app-body">
        {tab === 'order' && <OrderScreen state={state} />}
        {tab === 'deliveries' && <DeliveriesScreen state={state} />}
        {tab === 'invoices' && <InvoicesScreen state={state} />}
        {tab === 'me' && <MeScreen />}
      </div>
      <BottomTabs tabs={CAFE_TABS} active={tab} onChange={setTab} />
    </div>
  );
}

window.CafeApp = CafeApp;
