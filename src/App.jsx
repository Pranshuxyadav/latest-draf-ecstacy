import { useEffect, useState } from 'react';
import ParticleRays from './components/ParticleRays.jsx';
import NeonLogo from './components/NeonLogo.jsx';
import CircularCarousel from './components/CircularCarousel.jsx';
import MusicControl from './components/MusicControl.jsx';
import { CFG } from './config.js';
import { preloadPhotos, preloadFonts } from './lib/assets.js';
import { initMusic, music } from './lib/music.js';
import { useMedia } from './lib/useMedia.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const TOTAL = 3; // photos, fonts, music player

export default function App() {
  const [stage, setStage] = useState('loading'); // loading -> dark -> logo -> site
  const [photos, setPhotos] = useState([]);
  const [done, setDone] = useState(0);
  const [logoGone, setLogoGone] = useState(false);
  const mobile = useMedia('(max-width: 760px)');

  // Everything loads in the background while the particle rays play.
  useEffect(() => {
    const tick = () => setDone(d => d + 1);
    preloadPhotos().then(setPhotos).finally(tick);
    preloadFonts().finally(tick);
    initMusic(CFG.playlistId).finally(tick);
  }, []);

  useEffect(() => {
    if (stage !== 'site') return undefined;
    const t = setTimeout(() => setLogoGone(true), 1300);
    return () => clearTimeout(t);
  }, [stage]);

  const ready = done >= TOTAL;

  async function begin() {
    if (!ready || stage !== 'loading') return;
    music.play(); // must happen inside the click so the browser allows audio
    setStage('dark');
    await sleep(1700); // ~1s of full darkness after the fade
    setStage('logo');
    await sleep(CFG.logoHoldMs);
    setStage('site');
  }

  const items = photos.map((src, i) => ({
    src,
    alt: `${CFG.siteName} photo ${i + 1}`,
    title: CFG.siteName,
    subtitle: `Shot ${String(i + 1).padStart(2, '0')}`
  }));

  return (
    <>
      {/* Wallpaper: always on. Sits above the carousel so the light falls onto it. */}
      <div className="rays">
        <ParticleRays
          color="#3b82f6"
          particleColor="#a855f7"
          angle={0}
          spread={1}
          particleCount={mobile ? 9000 : 16500}
          sparkle={1}
          rippleStrength={1}
          intro={true}
        />
      </div>

      {(stage === 'loading' || stage === 'dark') && (
        <div className="loader">
          <div className="bar" style={{ opacity: ready ? 0 : 1 }}>
            <i style={{ width: `${(done / TOTAL) * 100}%` }} />
          </div>
          <button className={`begin${ready ? ' ready' : ''}`} disabled={!ready} onClick={begin}>
            Let's begin
          </button>
        </div>
      )}

      <div className={`blackout${stage === 'dark' ? ' on' : ''}`} />

      {(stage === 'logo' || (stage === 'site' && !logoGone)) && (
        <div className={`logo-stage${stage === 'site' ? ' out' : ''}`}>
          <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <NeonLogo
              text={CFG.siteName}
              fontFamily={CFG.logoFont}
              fontWeight={800}
              scale={mobile ? 0.9 : 0.7}
              colors={['#ffc9f4', '#ea6fe0', '#d351b6', '#a6f3fa', '#6fd6f7', '#5aaef0', '#2b4bb8', '#121646']}
              baseColor="#a855f7"
              heat={0.5}
              radius={1.5}
              softness={0.25}
              swell={0.1}
              idle="drift"
              speed={2}
              igniteOnClick={true}
            />
          </div>
          <div className="logo-hint">{mobile ? 'touch the sign' : 'move over the sign · click to ignite'}</div>
        </div>
      )}

      {stage === 'site' && (
        <main className="site">
          <MusicControl />
          <div className="top-right">
            {CFG.instagramUrl && (
              <a className="ig" href={CFG.instagramUrl} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            )}
            <span className="brand">{CFG.siteName}</span>
          </div>
          <div className="carousel-wrap">
            <CircularCarousel
              items={items}
              preset="cylinder"
              intro="rise"
              cardWidth={mobile ? 168 : 270}
              aspectRatio={0.8}
              speed={14}
              captions
            />
          </div>
        </main>
      )}
    </>
  );
}
