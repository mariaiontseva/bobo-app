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
          Owners see the whole operation at a glance; locations place a weekly order from the kitchen and
          bakery; couriers run the morning route with photo proof. All three prototypes below are live — tap around.
        </p>
      </div>
      <div className="phones">
        <div className="phone-wrap">
          <IOSDevice><OwnerApp /></IOSDevice>
          <div className="cap-role">Owner · Dashboard</div>
        </div>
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
