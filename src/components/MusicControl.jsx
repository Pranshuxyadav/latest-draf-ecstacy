import { useState } from 'react';
import { music, useMusic } from '../lib/music.js';
import { useMedia } from '../lib/useMedia.js';
import './MusicControl.css';

const Icon = {
  prev: <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M6 5h2v14H6zM20 5v14L9 12z" /></svg>,
  next: <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M16 5h2v14h-2zM4 5l11 7L4 19z" /></svg>,
  play: <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M7 4l13 8-13 8z" /></svg>,
  pause: <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>,
  note: <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3z" /></svg>
};

function Panel({ m, mobile }) {
  const [showList, setShowList] = useState(!mobile);
  return (
    <div className="mc-panel">
      <div className="mc-now">
        <div className={`mc-disc${m.playing ? ' spin' : ''}`} />
        <div className="mc-meta">
          <span className="mc-label">{m.playing ? 'Now playing' : 'Paused'}</span>
          <span className="mc-title">{m.title || 'Pick your soundtrack'}</span>
        </div>
      </div>

      <div className="mc-row">
        <button className="mc-btn" onClick={music.prev} aria-label="Previous song">{Icon.prev}</button>
        <button className="mc-btn main" onClick={music.toggle}>
          {m.playing ? Icon.pause : Icon.play}
          <span>{m.playing ? 'Pause' : 'Resume'}</span>
        </button>
        <button className="mc-btn" onClick={music.next} aria-label="Next song">{Icon.next}</button>
      </div>

      <label className="mc-vol">
        <span>Volume</span>
        <input type="range" min="0" max="100" value={m.volume} onChange={e => music.setVolume(+e.target.value)} />
      </label>

      <button className="mc-songs" onClick={() => setShowList(v => !v)}>
        Songs {m.tracks.length ? `(${m.tracks.length})` : ''} {showList ? '▴' : '▾'}
      </button>
      {showList && (
        <ul className="mc-list">
          {m.tracks.length === 0 && <li className="mc-empty">Loading songs…</li>}
          {m.tracks.map((t, i) => (
            <li key={t.id + i} className={i === m.index ? 'cur' : ''} onClick={() => music.playAt(i)}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <span className="t">{t.title}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function MusicControl() {
  const m = useMusic();
  const mobile = useMedia('(max-width: 760px)');
  const [open, setOpen] = useState(false);

  // Laptop: always-open card, top-left.
  if (!mobile) {
    return (
      <aside className="mc mc-desktop">
        <Panel m={m} mobile={false} />
      </aside>
    );
  }

  // Phone: small round button that opens the controls.
  return (
    <aside className="mc mc-mobile">
      <button className={`mc-fab${m.playing ? ' spin' : ''}`} onClick={() => setOpen(v => !v)} aria-label="Music controls" aria-expanded={open}>
        {Icon.note}
      </button>
      {open && (
        <>
          <div className="mc-backdrop" onClick={() => setOpen(false)} />
          <div className="mc-pop">
            <Panel m={m} mobile />
          </div>
        </>
      )}
    </aside>
  );
}
