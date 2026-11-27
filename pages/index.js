import { useEffect, useRef, useState } from 'react';

const api = async (url, opts) => {
  const r = await fetch(url, opts);
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(body.error || 'Request failed'), { status: r.status });
  return body;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function App() {
  const [tab, setTab] = useState('discover');
  return (
    <div className="app">
      <main>{tab === 'discover' ? <Discover /> : tab === 'matches' ? <Matches /> : null /* Home is intentionally blank */}</main>
      <nav>
        {['home', 'discover', 'matches'].map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </nav>
      <style jsx global>{`
        :root { --ink:#2a1a22; --wine:#7a1f3d; --blush:#fbe9ee; --like:#1f9d6b; --nope:#d6455d; }
        * { box-sizing: border-box; }
        html, body, #__next { height: 100%; margin: 0; }
        body { font-family: 'Trebuchet MS', 'Segoe UI', sans-serif; background: var(--blush); color: var(--ink); }
        .app { max-width: 460px; height: 100%; margin: 0 auto; display: flex; flex-direction: column; background: #fff; }
        main { flex: 1; position: relative; overflow: hidden; display: flex; flex-direction: column; }
        nav { display: flex; border-top: 1px solid #eadde2; padding-bottom: env(safe-area-inset-bottom); }
        nav button { flex: 1; padding: 16px 0; border: 0; background: none; font: inherit; color: #8a7a82; cursor: pointer; }
        nav button.on { color: var(--wine); font-weight: 700; box-shadow: inset 0 -3px var(--wine); }
        .stack { flex: 1; position: relative; margin: 16px 16px 8px; }
        .card { position: absolute; inset: 0; border-radius: 22px; overflow: hidden; background: #ddd; touch-action: none; user-select: none; box-shadow: 0 8px 24px rgba(42,26,34,.2); }
        .card.back { transform: scale(.95) translateY(10px); filter: brightness(.9); }
        .card img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
        .info { position: absolute; left: 0; right: 0; bottom: 0; padding: 60px 18px 18px; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,.8)); }
        .info h2 { margin: 0; font-size: 26px; }
        .info p { margin: 4px 0 8px; }
        .chips span { display: inline-block; margin: 0 6px 6px 0; padding: 3px 10px; border-radius: 99px; background: rgba(255,255,255,.22); font-size: 13px; }
        .stamp { position: absolute; top: 28px; padding: 4px 14px; border: 4px solid; border-radius: 8px; font-size: 28px; font-weight: 800; }
        .stamp.like { left: 22px; color: var(--like); transform: rotate(-14deg); }
        .stamp.pass { right: 22px; color: var(--nope); transform: rotate(14deg); }
        .actions { display: flex; justify-content: center; gap: 36px; padding: 8px 0 18px; }
        .actions button { width: 64px; height: 64px; border-radius: 50%; border: 2px solid; background: #fff; font-size: 26px; cursor: pointer; transition: transform .1s; }
        .actions button:active { transform: scale(.9); }
        .actions .x { color: var(--nope); border-color: var(--nope); }
        .actions .h { color: var(--like); border-color: var(--like); }
        .center { flex: 1; display: grid; place-content: center; text-align: center; padding: 32px; gap: 8px; }
        .overlay { position: absolute; inset: 0; z-index: 5; background: rgba(122,31,61,.96); color: #fff; display: grid; place-content: center; text-align: center; gap: 12px; animation: pop .35s ease-out; }
        .overlay img { width: 140px; height: 140px; border-radius: 50%; object-fit: cover; border: 4px solid #fff; margin: 0 auto; }
        .overlay h1 { margin: 0; font-size: 34px; }
        .overlay button { margin: 6px auto 0; padding: 12px 28px; border-radius: 99px; border: 0; background: #fff; color: var(--wine); font: inherit; font-weight: 700; cursor: pointer; }
        @keyframes pop { from { transform: scale(.85); opacity: 0; } to { transform: none; opacity: 1; } }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 16px; overflow-y: auto; }
        .grid .m { position: relative; aspect-ratio: 3/4; border-radius: 16px; overflow: hidden; }
        .grid .m img { width: 100%; height: 100%; object-fit: cover; }
        .grid .m div { position: absolute; bottom: 0; left: 0; right: 0; padding: 24px 10px 8px; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,.75)); font-weight: 700; }
        @media (prefers-reduced-motion: reduce) { .overlay { animation: none; } }
      `}</style>
    </div>
  );
}

function Discover() {
  const [queue, setQueue] = useState(null);
  const [match, setMatch] = useState(null);
  const [drag, setDrag] = useState({ x: 0, y: 0, on: false });
  const start = useRef(null);
  const busy = useRef(false);

  useEffect(() => { api('/api/feed').then(setQueue).catch(() => setQueue([])); }, []);

  async function swipe(action) {
    if (busy.current || !queue?.length) return;
    busy.current = true;
    const p = queue[0];
    setDrag({ x: action === 'like' ? 700 : -700, y: 0, on: false }); // fly off-screen
    try {
      const [res] = await Promise.all([
        api('/api/swipe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profileId: p.id, action }) })
          .catch((e) => { if (e.status === 409) return { match: false }; throw e; }),
        sleep(250),
      ]);
      if (res.match) setMatch(res.profile);
      setQueue((q) => q.filter((x) => x.id !== p.id));
      setDrag({ x: 0, y: 0, on: false });
    } catch {
      setDrag({ x: 0, y: 0, on: false }); // network error: snap card back
    }
    busy.current = false;
  }

  const down = (e) => { if (busy.current) return; e.currentTarget.setPointerCapture(e.pointerId); start.current = { x: e.clientX, y: e.clientY }; setDrag({ x: 0, y: 0, on: true }); };
  const move = (e) => { if (start.current) setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, on: true }); };
  const up = () => {
    if (!start.current) return;
    start.current = null;
    if (Math.abs(drag.x) > 110) swipe(drag.x > 0 ? 'like' : 'pass');
    else setDrag({ x: 0, y: 0, on: false });
  };

  if (!queue) return <div className="center">Loading…</div>;
  if (!queue.length) return (
    <div className="center"><h2>You&apos;re all caught up</h2><p>No more profiles right now. Check your Matches or come back later.</p>{match && <MatchScreen p={match} onClose={() => setMatch(null)} />}</div>
  );

  const [top, next] = queue;
  const o = Math.min(Math.abs(drag.x) / 100, 1);
  return (
    <>
      <div className="stack">
        {next && <Card p={next} className="back" />}
        <Card
          key={top.id} p={top}
          style={{ transform: `translate(${drag.x}px, ${drag.y * 0.3}px) rotate(${drag.x / 18}deg)`, transition: drag.on ? 'none' : 'transform .25s ease-out', cursor: 'grab' }}
          handlers={{ onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up }}
        >
          <div className="stamp like" style={{ opacity: drag.x > 0 ? o : 0 }}>LIKE</div>
          <div className="stamp pass" style={{ opacity: drag.x < 0 ? o : 0 }}>PASS</div>
        </Card>
      </div>
      <div className="actions">
        <button className="x" aria-label="Pass" onClick={() => swipe('pass')}>✕</button>
        <button className="h" aria-label="Like" onClick={() => swipe('like')}>♥</button>
      </div>
      {match && <MatchScreen p={match} onClose={() => setMatch(null)} />}
    </>
  );
}

function Card({ p, className = '', style, handlers, children }) {
  return (
    <div className={`card ${className}`} style={style} {...handlers}>
      <img src={p.photo} alt={p.name} draggable={false} />
      {children}
      <div className="info">
        <h2>{p.name}, {p.age}</h2>
        <p>{p.place} · {p.bio}</p>
        <div className="chips">{p.interests.map((i) => <span key={i}>{i}</span>)}</div>
      </div>
    </div>
  );
}

function MatchScreen({ p, onClose }) {
  return (
    <div className="overlay">
      <img src={p.photo} alt={p.name} />
      <h1>It&apos;s a match!</h1>
      <p>You and {p.name} liked each other.</p>
      <button onClick={onClose}>Keep swiping</button>
    </div>
  );
}

function Matches() {
  const [list, setList] = useState(null);
  useEffect(() => { api('/api/matches').then(setList).catch(() => setList([])); }, []);
  if (!list) return <div className="center">Loading…</div>;
  if (!list.length) return <div className="center"><h2>No matches yet</h2><p>Matches show up here when you and someone else like each other.</p></div>;
  return (
    <div className="grid">
      {list.map((p) => (
        <div className="m" key={p.id}><img src={p.photo} alt={p.name} /><div>{p.name}, {p.age}</div></div>
      ))}
    </div>
  );
}
