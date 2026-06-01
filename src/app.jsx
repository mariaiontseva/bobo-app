// ─────────────────────────────────────────────────────────────
// BOBO — stage: both apps live, side by side, in iOS frames
// ─────────────────────────────────────────────────────────────
function Stage() {
  return (
    <div className="stage">
      <div className="page-head">
        <div className="page-eyebrow">BOBO · Ordering &amp; Delivery</div>
        <h1 className="page-title">One bakery. Seven cafés. One app.</h1>
        <p className="page-sub">
          Locations place a weekly order from the production kitchen and the bakery; couriers run the
          morning route with photo proof. Both prototypes below are live — tap around.
        </p>
      </div>
      <div className="phones">
        <div className="phone-wrap">
          <IOSDevice><CafeApp /></IOSDevice>
          <div className="cap-role">Location · Café</div>
        </div>
        <div className="phone-wrap">
          <IOSDevice><CourierApp /></IOSDevice>
          <div className="cap-role">Courier · Delivery</div>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Stage />);
