const ASSET_VERSION = '20270102v50matteangle';
const CACHE_NAME = 'rooton-pro-studio-v50-matteangle';

const SHELL_ASSETS = [
  './',
  './index.html',
  './legal.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  `./images/posture_side_before.webp?v=${ASSET_VERSION}`,
  `./images/posture_side_after.webp?v=${ASSET_VERSION}`,
  `./images/posture_front_before.webp?v=${ASSET_VERSION}`,
  `./images/posture_front_after.webp?v=${ASSET_VERSION}`,
  `./js/brand-store.js?v=${ASSET_VERSION}`,
  `./js/posture-studio.js?v=${ASSET_VERSION}`,
  `./js/karte-counseling.js?v=${ASSET_VERSION}`,
];

// Complete 30 motions (18 core + 12 PRO-exclusive; balanced 10 x 3 categories)
const MOTION_KEYS = [
  // 首・肩・呼吸 (10: 基本6 + PRO4)
  'desk',
  'rounded_shoulder',
  'neck_crick',
  'frozen_shoulder',
  'jaw_breath',
  'wrist_forearm',
  'back_hand',
  'rib_flare',
  'overhead_arch',
  'side_sleep',
  // 腰・骨盤 (10: 基本6 + PRO4)
  'swayback',
  'forward_bend',
  'sofa_slouch',
  'sitting',
  'side_carry',
  'trunk_twist',
  'heavy_lift',
  'chair_stand',
  'supine_gap',
  'golf_swing',
  // 股関節・膝・足 (10: 基本6 + PRO4)
  'sciatica',
  'hip_pinch',
  'agura_hip',
  'knee_in',
  'cramp',
  'flat_foot',
  'squat_valgus',
  'runner_knee',
  'o_x_leg',
  'heel_toe',
];

const POSTER_ASSETS = MOTION_KEYS.flatMap((k) => [`./videos/${k}_poster.webp?v=${ASSET_VERSION}`, `./videos/${k}_alt_poster.webp?v=${ASSET_VERSION}`]);
const VIDEO_ASSETS = MOTION_KEYS.flatMap((k) => [`./videos/${k}.mp4?v=${ASSET_VERSION}`, `./videos/${k}_alt.mp4?v=${ASSET_VERSION}`]);

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll([...SHELL_ASSETS, ...POSTER_ASSETS]);
      await Promise.allSettled(
        VIDEO_ASSETS.map((url) =>
          cache.add(url).catch(() => {})
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
