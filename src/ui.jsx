// ─────────────────────────────────────────────────────────────
// BOBO — shared UI primitives + line icons
// ─────────────────────────────────────────────────────────────

function Icon({ name, size = 24, stroke = 'currentColor', sw = 1.8, fill = 'none' }) {
  const p = { fill: 'none', stroke, strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const paths = {
    home:    <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" {...p} />,
    list:    <g {...p}><path d="M4 7h16M4 12h16M4 17h16" /></g>,
    invoice: <g {...p}><path d="M6 3h9l3 3v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M8.5 11h7M8.5 15h5" /></g>,
    user:    <g {...p}><circle cx="12" cy="8" r="3.4" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></g>,
    route:   <g {...p}><circle cx="6" cy="6" r="2" /><circle cx="18" cy="18" r="2" /><path d="M8 6h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7" /></g>,
    pin:     <g {...p}><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" /><circle cx="12" cy="10" r="2.4" /></g>,
    clock:   <g {...p}><circle cx="12" cy="12" r="8.4" /><path d="M12 7.5V12l3 1.8" /></g>,
    check:   <path d="M5 12.5 10 17.5 19.5 7" {...p} />,
    chevR:   <path d="M9 5l7 7-7 7" {...p} />,
    chevL:   <path d="M15 5l-7 7 7 7" {...p} />,
    plus:    <g {...p}><path d="M12 6v12M6 12h12" /></g>,
    minus:   <path d="M6 12h12" {...p} />,
    camera:  <g {...p}><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><circle cx="12" cy="12.5" r="3.2" /></g>,
    box:     <g {...p}><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5 12 12l9-4.5M12 12v9" /></g>,
    hourglass: <g {...p}><path d="M7 4h10M7 20h10M8 4c0 4 8 4 8 8s-8 4-8 8M16 4c0 4-8 4-8 8s8 4 8 8" /></g>,
    note:    <g {...p}><path d="M5 4h14v16l-3-2-2 2-2-2-2 2-2-2-3 2z" /><path d="M8.5 9h7M8.5 13h4" /></g>,
    bell:    <g {...p}><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7z" /><path d="M10 20a2 2 0 0 0 4 0" /></g>,
    truck:   <g {...p}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z" /><circle cx="7" cy="18" r="1.6" /><circle cx="17.5" cy="18" r="1.6" /></g>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>{paths[name]}</svg>;
}

// Quantity stepper — handles per-item (1) and per-kg (0.25)
function Stepper({ item, value, onChange }) {
  const step = item.unit === 'kg' ? 0.25 : 1;
  const dec = () => onChange(Math.max(0, +(value - step).toFixed(2)));
  const inc = () => onChange(+(value + step).toFixed(2));
  const active = value > 0;
  return (
    <div className={'stepper' + (active ? ' on' : '')}>
      <button className="stp-btn" onClick={dec} disabled={value <= 0} aria-label="decrease">
        <Icon name="minus" size={18} sw={2.2} />
      </button>
      <div className="stp-val">{active ? fmtQty(item, value) : (item.unit === 'kg' ? '0 kg' : '0')}</div>
      <button className="stp-btn" onClick={inc} aria-label="increase">
        <Icon name="plus" size={18} sw={2.2} />
      </button>
    </div>
  );
}

// Product thumbnail — tap to upload a real photo; persists (downscaled) in localStorage.
const PROD_IMG_KEY = 'bobo_prod_imgs_v2';
function loadImgs() { try { return JSON.parse(localStorage.getItem(PROD_IMG_KEY)) || {}; } catch (e) { return {}; } }
function saveImgs(o) { localStorage.setItem(PROD_IMG_KEY, JSON.stringify(o)); window.dispatchEvent(new Event('bobo-imgs')); }

function Thumb({ item, size = 46 }) {
  const c = CATS[item.cat];
  const [img, setImg] = useState(() => loadImgs()[item.id] || null);
  const inputRef = useRef(null);
  useEffect(() => {
    const h = () => setImg(loadImgs()[item.id] || null);
    window.addEventListener('bobo-imgs', h);
    return () => window.removeEventListener('bobo-imgs', h);
  }, [item.id]);

  const pick = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const im = new Image();
      im.onload = () => {
        const max = 180;
        const scale = Math.min(1, max / Math.max(im.width, im.height));
        const w = Math.round(im.width * scale), hgt = Math.round(im.height * scale);
        const cv = document.createElement('canvas'); cv.width = w; cv.height = hgt;
        cv.getContext('2d').drawImage(im, 0, 0, w, hgt);
        const data = cv.toDataURL('image/jpeg', 0.82);
        const all = loadImgs(); all[item.id] = data;
        try { saveImgs(all); setImg(data); } catch (err) { alert('Storage full — remove a photo or two.'); }
      };
      im.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const initial = item.short.replace(/[^A-Za-z]/, '').charAt(0).toUpperCase() || 'B';
  const src = img || photoUrl(item);
  return (
    <button type="button" className="thumb" aria-label={'Upload photo for ' + item.short}
      style={{ width: size, height: size, background: src ? '#fff' : c.tile, color: c.ink }}
      onClick={() => inputRef.current && inputRef.current.click()}>
      {src ? <img src={src} alt="" loading="lazy" /> : <span style={{ fontSize: size * 0.46 }}>{initial}</span>}
      <span className="thumb-cam"><Icon name="camera" size={11} sw={2} stroke="#fff" /></span>
      <input ref={inputRef} type="file" accept="image/*" onChange={pick} style={{ display: 'none' }} />
    </button>
  );
}

function StatusPill({ kind }) {
  const map = {
    delivered: { t: 'Delivered', cls: 'pill-green' },
    enroute:   { t: 'En route',  cls: 'pill-amber' },
    pending:   { t: 'Pending',   cls: 'pill-grey' },
    confirmed: { t: 'Confirmed', cls: 'pill-green' },
    draft:     { t: 'Draft',     cls: 'pill-amber' },
    paid:      { t: 'Paid',      cls: 'pill-green' },
    due:       { t: 'Due',       cls: 'pill-grey' },
  };
  const m = map[kind] || map.pending;
  return <span className={'pill ' + m.cls}>{m.t}</span>;
}

function BottomTabs({ tabs, active, onChange }) {
  return (
    <nav className="tabbar">
      {tabs.map(t => (
        <button key={t.id} className={'tab' + (active === t.id ? ' on' : '')} onClick={() => onChange(t.id)}>
          <Icon name={t.icon} size={24} sw={active === t.id ? 2.1 : 1.7} />
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

Object.assign(window, { Icon, Stepper, Thumb, StatusPill, BottomTabs });
