import { CFG } from '../config.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
export const withTimeout = (p, ms, fallback) => Promise.race([p, sleep(ms).then(() => fallback)]);

const candidates = id => [
  `https://drive.google.com/thumbnail?id=${id}&sz=w2000`,
  `https://lh3.googleusercontent.com/d/${id}=w2000`,
  `https://drive.google.com/uc?export=view&id=${id}`
];

function loadFirstWorking(urls) {
  return new Promise(resolve => {
    let i = 0;
    const next = () => {
      if (i >= urls.length) return resolve(null);
      const url = urls[i++];
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = async () => {
        try {
          await img.decode();
        } catch {}
        resolve(url);
      };
      img.onerror = next;
      img.src = url;
    };
    next();
  });
}

/** Resolves to the list of photo URLs that actually loaded (browser cache is now warm). */
export async function preloadPhotos() {
  const all = await Promise.all(CFG.driveIds.map(id => withTimeout(loadFirstWorking(candidates(id)), 20000, null)));
  return all.filter(Boolean);
}

export async function preloadFonts() {
  if (!document.fonts?.load) return;
  await withTimeout(
    Promise.all([document.fonts.load(`800 100px Montserrat`, CFG.siteName), document.fonts.ready]),
    8000
  );
}
