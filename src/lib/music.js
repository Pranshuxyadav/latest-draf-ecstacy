import { useSyncExternalStore } from 'react';

// Tiny store around the YouTube IFrame player so any component can read/control it.
let player = null;
let started = false;
let state = { ready: false, playing: false, title: '', index: 0, tracks: [], volume: 70 };
const subs = new Set();
const set = patch => {
  state = { ...state, ...patch };
  subs.forEach(f => f());
};
const subscribe = f => {
  subs.add(f);
  return () => subs.delete(f);
};
const getState = () => state;
export const useMusic = () => useSyncExternalStore(subscribe, getState);

const sleep = ms => new Promise(r => setTimeout(r, ms));
const safe = fn => {
  try {
    return fn();
  } catch {
    return undefined;
  }
};

function syncNowPlaying() {
  const data = safe(() => player.getVideoData());
  const index = safe(() => player.getPlaylistIndex()) ?? 0;
  if (!data?.title) return;
  const tracks = state.tracks.slice();
  if (tracks[index]) tracks[index] = { ...tracks[index], title: data.title };
  set({ title: data.title, index, tracks });
}

async function buildTracks() {
  let ids = [];
  for (let i = 0; i < 30 && !ids.length; i++) {
    ids = safe(() => player.getPlaylist()) || [];
    if (!ids.length) await sleep(500);
  }
  set({ tracks: ids.map((id, i) => ({ id, title: `Track ${i + 1}` })) });
  ids.forEach((id, i) => {
    fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}&format=json`)
      .then(r => r.json())
      .then(j => {
        if (!j?.title) return;
        const tracks = state.tracks.slice();
        if (tracks[i]) tracks[i] = { ...tracks[i], title: j.title };
        set({ tracks });
      })
      .catch(() => {});
  });
}

/** Starts loading the player. Resolves when ready (or after 12s so music never blocks the site). */
export function initMusic(playlistId) {
  if (started) return Promise.resolve();
  started = true;
  return new Promise(resolve => {
    const done = () => resolve();
    const create = () => {
      const vars = { listType: 'playlist', list: playlistId, controls: 0, disablekb: 1, playsinline: 1, rel: 0, modestbranding: 1 };
      if (location.protocol.startsWith('http')) vars.origin = location.origin;
      player = new window.YT.Player('yt-host', {
        width: '200',
        height: '200',
        playerVars: vars,
        events: {
          onReady: () => {
            safe(() => player.setLoop(true));
            safe(() => player.setVolume(state.volume));
            set({ ready: true });
            buildTracks();
            done();
          },
          onStateChange: e => {
            set({ playing: e.data === 1 || e.data === 3 });
            if (e.data === 1 || e.data === 3) syncNowPlaying();
          },
          onError: () => safe(() => player.nextVideo())
        }
      });
    };
    if (window.YT?.Player) create();
    else {
      window.onYouTubeIframeAPIReady = create;
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = done;
      document.head.appendChild(s);
    }
    setTimeout(done, 12000);
  });
}

export const music = {
  play: () => safe(() => player.playVideo()),
  pause: () => safe(() => player.pauseVideo()),
  toggle: () => (state.playing ? music.pause() : music.play()),
  next: () => safe(() => player.nextVideo()),
  prev: () => safe(() => player.previousVideo()),
  playAt: i => safe(() => player.playVideoAt(i)),
  setVolume: v => {
    safe(() => player.setVolume(v));
    set({ volume: v });
  }
};
