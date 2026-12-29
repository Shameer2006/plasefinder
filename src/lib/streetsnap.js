/**
 * Shared StreetSnap helpers: categories, scoring, client-side EXIF-strip +
 * WebP compression, localStorage helpers for login-free play, and curated
 * showcase snaps used on Street TV / initial feed before user uploads exist.
 */

export const STREETSNAP_CATEGORIES = [
  { id: 'tea-stall', label: 'Tea Stall & Cafe' },
  { id: 'street-corner', label: 'Street Corner' },
  { id: 'campus', label: 'Campus & School' },
  { id: 'landmark', label: 'Landmark' },
  { id: 'viewpoint', label: 'Viewpoint' },
  { id: 'then-now', label: 'Then & Now' },
];

export const CATEGORY_LABEL = Object.fromEntries(
  STREETSNAP_CATEGORIES.map((c) => [c.id, c.label])
);

export function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function scoreMapGuess(distanceMeters, privacyRadiusMeters = 0) {
  const effectiveDist = Math.max(0, distanceMeters - (privacyRadiusMeters || 0));
  if (effectiveDist <= 50) return 5000;
  const km = effectiveDist / 1000;
  return Math.max(0, Math.round(5000 * Math.exp(-km / 1800)));
}

export function formatDistance(meters) {
  if (meters == null || Number.isNaN(meters)) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(meters < 10000 ? 1 : 0)} km`;
}

/**
 * Redraws any user image through a canvas to strip ALL EXIF/GPS metadata
 * and compresses it to WebP (<= ~200 KB target, max 1080px longest edge).
 */
export async function compressAndStripExif(file, maxEdge = 1080, targetBytes = 200 * 1024) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file.'));
    el.src = dataUrl;
  });

  const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  let quality = 0.82;
  let output = canvas.toDataURL('image/webp', quality);
  while (output.length * 0.75 > targetBytes && quality > 0.35) {
    quality -= 0.1;
    output = canvas.toDataURL('image/webp', quality);
  }
  return output;
}

// Local browser helpers for zero-login experience
const LIKED_KEY = 'ls_streetsnap_likes_v1';
const MY_SNAPS_KEY = 'ls_streetsnap_mine_v1';
const ANON_ID_KEY = 'ls_streetsnap_anon_id_v1';
const HANDLE_KEY = 'ls_streetsnap_handle_v1';

const HANDLE_PREFIXES = [
  'Compass', 'Atlas', 'Rover', 'Nomad', 'Scout', 'Wayfarer',
  'Horizon', 'Polar', 'Meridian', 'Summit', 'Harbor', 'Lantern',
  'Canyon', 'Breeze', 'Trail', 'Voyage', 'Beacon', 'Vector',
];

const HANDLE_NOUNS = [
  'Fox', 'Owl', 'Panda', 'Falcon', 'Otter', 'Lynx',
  'Koala', 'Heron', 'Wolf', 'Robin', 'Tiger', 'Bison',
  'Finch', 'Marten', 'Badger', 'Jay', 'Hawk', 'Seal',
];

export function generateRandomExplorerName() {
  const pre = HANDLE_PREFIXES[Math.floor(Math.random() * HANDLE_PREFIXES.length)];
  const noun = HANDLE_NOUNS[Math.floor(Math.random() * HANDLE_NOUNS.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `${pre}${noun}${num}`;
}

export function getOrCreateExplorerName() {
  if (typeof window === 'undefined') return 'CompassFox42';
  let name = localStorage.getItem(HANDLE_KEY);
  if (!name) {
    name = generateRandomExplorerName();
    localStorage.setItem(HANDLE_KEY, name);
  }
  return name;
}

export function saveExplorerName(name) {
  if (typeof window === 'undefined') return;
  const clean = String(name || '').trim().slice(0, 28);
  if (clean) localStorage.setItem(HANDLE_KEY, clean);
}

/**
 * Compresses an HTMLCanvasElement (e.g. from live camera capture) directly
 * to WebP <= ~200 KB. Canvas captures contain zero EXIF/GPS metadata.
 */
export function compressCanvasToWebP(sourceCanvas, maxEdge = 1080, targetBytes = 200 * 1024) {
  const scale = Math.min(1, maxEdge / Math.max(sourceCanvas.width, sourceCanvas.height));
  const w = Math.max(1, Math.round(sourceCanvas.width * scale));
  const h = Math.max(1, Math.round(sourceCanvas.height * scale));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  ctx.drawImage(sourceCanvas, 0, 0, w, h);

  let quality = 0.82;
  let dataUrl = out.toDataURL('image/webp', quality);
  while (dataUrl.length * 0.75 > targetBytes && quality > 0.35) {
    quality -= 0.1;
    dataUrl = out.toDataURL('image/webp', quality);
  }
  return dataUrl;
}

/**
 * Applies a random privacy offset up to radiusMeters so exact home/school
 * coordinates are never exposed.
 */
export function fuzzCoordinates(lat, lng, radiusMeters = 250) {
  if (!radiusMeters || radiusMeters <= 0) {
    return { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
  }
  const r = (Math.sqrt(Math.random()) * radiusMeters) / 111320;
  const theta = Math.random() * 2 * Math.PI;
  const dLat = r * Math.sin(theta);
  const dLng = (r * Math.cos(theta)) / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
  return {
    lat: Number((lat + dLat).toFixed(5)),
    lng: Number((lng + dLng).toFixed(5)),
  };
}

const DISTRACTOR_CITIES = [
  'Lisbon, Portugal', 'Kyoto, Japan', 'Prague, Czechia', 'Cusco, Peru',
  'Oaxaca, Mexico', 'Krakow, Poland', 'Chiang Mai, Thailand', 'Fez, Morocco',
  'Bergen, Norway', 'Busan, South Korea', 'Porto, Portugal', 'Tbilisi, Georgia',
  'Ghent, Belgium', 'Salzburg, Austria', 'Valparaiso, Chile', 'Penang, Malaysia',
  'Lyon, France', 'Kochi, India', 'Jaipur, India', 'Mysuru, India',
  'Galle, Sri Lanka', 'Hoi An, Vietnam', 'Savannah, USA', 'Quebec City, Canada',
  'Edinburgh, UK', 'Dubrovnik, Croatia', 'Sienna, Italy', 'Granada, Spain',
  'Cape Town, South Africa', 'Queenstown, New Zealand', 'Hobart, Australia', 'Nairobi, Kenya',
  'Cartagena, Colombia', 'Quito, Ecuador', 'Tallinn, Estonia', 'Riga, Latvia',
  'Osaka, Japan', 'Florence, Italy', 'Vancouver, Canada', 'Auckland, New Zealand',
];

/**
 * Auto-generates 4 shuffled quiz options with the detected place as the
 * correct answer + 3 distinct distractors.
 */
export function generateQuizOptionsForPlace(correctLabel) {
  const cleanCorrect = String(correctLabel || 'Unknown Place').trim().slice(0, 48);
  const lower = cleanCorrect.toLowerCase();
  const pool = DISTRACTOR_CITIES.filter((c) => {
    const cl = c.toLowerCase();
    return cl !== lower && !cl.includes(lower) && !lower.includes(cl.split(',')[0].trim());
  });
  // Shuffle pool
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picks = [cleanCorrect, ...pool.slice(0, 3)];
  // Shuffle final 4 choices while tracking correctOptionIndex
  const tagged = picks.map((text, idx) => ({ text, isCorrect: idx === 0 }));
  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }
  return {
    options: tagged.map((t) => t.text),
    correctOptionIndex: tagged.findIndex((t) => t.isCorrect),
  };
}

/**
 * Reverse-geocodes coordinates using OpenStreetMap Nominatim (no API key).
 * Uses zoom=12 so we intentionally keep labels at city/district level for privacy.
 */
export async function reverseGeocodeCoords(lat, lng) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=12&addressdetails=1`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error('Geocode lookup failed');
    const data = await res.json();
    const addr = data?.address || {};
    const city = addr.city || addr.town || addr.municipality || addr.village || addr.county || addr.state_district || '';
    const state = addr.state || addr.region || '';
    const country = addr.country || '';
    const displayLabel = [city || state, country].filter(Boolean).join(', ') || data?.display_name?.split(',').slice(0, 2).join(', ').trim() || `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
    const captionPool = [
      `Mystery snap spotted in ${country || 'this city'}`,
      `Where in the world is this corner?`,
      `Street view moment from a real explorer`,
      `Can you pinpoint where this photo was taken?`,
    ];
    return {
      city,
      state,
      country,
      displayLabel: displayLabel.slice(0, 48),
      captionSuggestion: captionPool[Math.floor(Math.random() * captionPool.length)],
    };
  } finally {
    clearTimeout(timer);
  }
}

export function getLocalAnonId() {
  if (typeof window === 'undefined') return 'server';
  let id = localStorage.getItem(ANON_ID_KEY);
  if (!id) {
    id = 'anon_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem(ANON_ID_KEY, id);
  }
  return id;
}

export function getLocalLikes() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(LIKED_KEY) || '{}');
  } catch {
    return {};
  }
}

export function setLocalLike(snapId, liked) {
  if (typeof window === 'undefined') return;
  const map = getLocalLikes();
  if (liked) map[snapId] = true;
  else delete map[snapId];
  localStorage.setItem(LIKED_KEY, JSON.stringify(map));
}

export function getLocalDeleteTokens() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(MY_SNAPS_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveLocalDeleteToken(snapId, token) {
  if (typeof window === 'undefined') return;
  const map = getLocalDeleteTokens();
  map[snapId] = token;
  localStorage.setItem(MY_SNAPS_KEY, JSON.stringify(map));
}

export function removeLocalDeleteToken(snapId) {
  if (typeof window === 'undefined') return;
  const map = getLocalDeleteTokens();
  delete map[snapId];
  localStorage.setItem(MY_SNAPS_KEY, JSON.stringify(map));
}

export const TARGET_FEED_SIZE = 20;

/**
 * 20 temporary royalty-free mobile-style street Polaroids.
 * As real approved community snaps arrive, GET /api/streetsnap gradually
 * phases these out (TARGET_FEED_SIZE - realCount) until 0 remain.
 */
export const STARTER_SNAPS = [
  {
    id: 'starter-01',
    imageUrl: '/images/streetsnap/snap-01.webp',
    caption: 'Narrow neon alley after dusk — which city is this?',
    category: 'street-corner',
    hint: 'Right next to vending machines and izakaya lanterns in Japan.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['Tokyo, Japan', 'Seoul, South Korea', 'Taipei, Taiwan', 'Bangkok, Thailand'],
    correctOptionIndex: 0,
    lat: 35.6938,
    lng: 139.7034,
    privacyRadiusMeters: 500,
    likesCount: 44,
    correctCount: 31,
    wrongCount: 12,
    playsCount: 43,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'starter-02',
    imageUrl: '/images/streetsnap/snap-02.webp',
    caption: 'Bright yellow tram climbing a steep cobbled street',
    category: 'landmark',
    hint: 'Famous Route 28 rolling through Europe’s sunniest western capital.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 38.7117,
    lng: -9.1303,
    privacyRadiusMeters: 500,
    likesCount: 58,
    correctCount: 28,
    wrongCount: 9,
    playsCount: 37,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'starter-03',
    imageUrl: '/images/streetsnap/snap-03.webp',
    caption: 'Quiet coastal heritage lane with old trading facades',
    category: 'street-corner',
    hint: 'Known for Chinese fishing nets along the Malabar coast.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['Kochi, India', 'Goa, India', 'Galle, Sri Lanka', 'Penang, Malaysia'],
    correctOptionIndex: 0,
    lat: 9.9658,
    lng: 76.2421,
    privacyRadiusMeters: 500,
    likesCount: 39,
    correctCount: 19,
    wrongCount: 14,
    playsCount: 33,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-03T10:00:00.000Z',
  },
  {
    id: 'starter-04',
    imageUrl: '/images/streetsnap/snap-04.webp',
    caption: 'Blue-painted alley tucked in the Rif Mountains',
    category: 'viewpoint',
    hint: 'Famous North African town where almost every wall is painted indigo.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 35.1688,
    lng: -5.2636,
    privacyRadiusMeters: 500,
    likesCount: 61,
    correctCount: 34,
    wrongCount: 7,
    playsCount: 41,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-04T10:00:00.000Z',
  },
  {
    id: 'starter-05',
    imageUrl: '/images/streetsnap/snap-05.webp',
    caption: 'Classic red double-decker cruising down a busy avenue',
    category: 'street-corner',
    hint: 'Left-hand traffic under overcast skies in the UK.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['London, UK', 'Dublin, Ireland', 'Edinburgh, UK', 'Manchester, UK'],
    correctOptionIndex: 0,
    lat: 51.5072,
    lng: -0.1276,
    privacyRadiusMeters: 500,
    likesCount: 35,
    correctCount: 42,
    wrongCount: 5,
    playsCount: 47,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'starter-06',
    imageUrl: '/images/streetsnap/snap-06.webp',
    caption: 'Warm glowing silk lanterns hanging over an old town lane',
    category: 'landmark',
    hint: 'Central Vietnam riverside town famous for night lantern walks.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 15.8801,
    lng: 108.338,
    privacyRadiusMeters: 500,
    likesCount: 49,
    correctCount: 22,
    wrongCount: 11,
    playsCount: 33,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-06T10:00:00.000Z',
  },
  {
    id: 'starter-07',
    imageUrl: '/images/streetsnap/snap-07.webp',
    caption: 'Colorful hillside homes stacked above steep port streets',
    category: 'viewpoint',
    hint: 'Pacific port city in Chile known for funiculars and street art.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['Valparaiso, Chile', 'Lima, Peru', 'Porto, Portugal', 'Salvador, Brazil'],
    correctOptionIndex: 0,
    lat: -33.0472,
    lng: -71.6127,
    privacyRadiusMeters: 500,
    likesCount: 29,
    correctCount: 15,
    wrongCount: 16,
    playsCount: 31,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-07T10:00:00.000Z',
  },
  {
    id: 'starter-08',
    imageUrl: '/images/streetsnap/snap-08.webp',
    caption: 'Bicycles lined along an arched brick canal bridge',
    category: 'street-corner',
    hint: 'Flat cycling capital woven with concentric waterways.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 52.3676,
    lng: 4.9041,
    privacyRadiusMeters: 500,
    likesCount: 47,
    correctCount: 36,
    wrongCount: 6,
    playsCount: 42,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-08T10:00:00.000Z',
  },
  {
    id: 'starter-09',
    imageUrl: '/images/streetsnap/snap-09.webp',
    caption: 'Honeycomb pink sandstone facade towering over traffic',
    category: 'landmark',
    hint: 'Also called the Palace of Winds in Rajasthan, India.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['Jaipur, India', 'Agra, India', 'Jodhpur, India', 'Udaipur, India'],
    correctOptionIndex: 0,
    lat: 26.9239,
    lng: 75.8267,
    privacyRadiusMeters: 500,
    likesCount: 52,
    correctCount: 38,
    wrongCount: 8,
    playsCount: 46,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-09T10:00:00.000Z',
  },
  {
    id: 'starter-10',
    imageUrl: '/images/streetsnap/snap-10.webp',
    caption: 'Buzzing street-food carts glowing under market tarps',
    category: 'tea-stall',
    hint: 'Look for Thai script and bright neon signs in Southeast Asia.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 13.7563,
    lng: 100.5018,
    privacyRadiusMeters: 500,
    likesCount: 33,
    correctCount: 21,
    wrongCount: 13,
    playsCount: 34,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 'starter-11',
    imageUrl: '/images/streetsnap/snap-11.webp',
    caption: 'Cobblestone old-town lane lined with cafe umbrellas',
    category: 'street-corner',
    hint: 'Central European capital famous for its Astronomical Clock.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['Prague, Czechia', 'Vienna, Austria', 'Krakow, Poland', 'Budapest, Hungary'],
    correctOptionIndex: 0,
    lat: 50.0875,
    lng: 14.4214,
    privacyRadiusMeters: 500,
    likesCount: 28,
    correctCount: 24,
    wrongCount: 10,
    playsCount: 34,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-11T10:00:00.000Z',
  },
  {
    id: 'starter-12',
    imageUrl: '/images/streetsnap/snap-12.webp',
    caption: 'Carved wooden temples beside a bustling square',
    category: 'landmark',
    hint: 'Gateway city to the Himalayas in Nepal.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 27.7042,
    lng: 85.3075,
    privacyRadiusMeters: 500,
    likesCount: 31,
    correctCount: 18,
    wrongCount: 12,
    playsCount: 30,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-12T10:00:00.000Z',
  },
  {
    id: 'starter-13',
    imageUrl: '/images/streetsnap/snap-13.webp',
    caption: 'Yellow-green tram crossing past a grand corner station',
    category: 'street-corner',
    hint: 'Home to the world’s largest urban tram network in Australia.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['Melbourne, Australia', 'Sydney, Australia', 'Auckland, New Zealand', 'Toronto, Canada'],
    correctOptionIndex: 0,
    lat: -37.8183,
    lng: 144.9671,
    privacyRadiusMeters: 500,
    likesCount: 26,
    correctCount: 20,
    wrongCount: 9,
    playsCount: 29,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-13T10:00:00.000Z',
  },
  {
    id: 'starter-14',
    imageUrl: '/images/streetsnap/snap-14.webp',
    caption: 'Downtown crosswalk beneath elevated steel train tracks',
    category: 'street-corner',
    hint: 'Known as the Windy City on the shore of Lake Michigan.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 41.8781,
    lng: -87.6298,
    privacyRadiusMeters: 500,
    likesCount: 24,
    correctCount: 17,
    wrongCount: 11,
    playsCount: 28,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-14T10:00:00.000Z',
  },
  {
    id: 'starter-15',
    imageUrl: '/images/streetsnap/snap-15.webp',
    caption: 'Harbor boardwalk with a dramatic flat-topped mountain behind',
    category: 'viewpoint',
    hint: 'Southern tip of Africa right beneath Table Mountain.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['Cape Town, South Africa', 'Rio de Janeiro, Brazil', 'Hobart, Australia', 'San Diego, USA'],
    correctOptionIndex: 0,
    lat: -33.9036,
    lng: 18.4205,
    privacyRadiusMeters: 500,
    likesCount: 37,
    correctCount: 26,
    wrongCount: 8,
    playsCount: 34,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-15T10:00:00.000Z',
  },
  {
    id: 'starter-16',
    imageUrl: '/images/streetsnap/snap-16.webp',
    caption: 'Packed shopping street glowing with Hangul signage',
    category: 'street-corner',
    hint: 'Famous beauty & street-snack district in South Korea.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 37.5636,
    lng: 126.9826,
    privacyRadiusMeters: 500,
    likesCount: 30,
    correctCount: 19,
    wrongCount: 12,
    playsCount: 31,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-16T10:00:00.000Z',
  },
  {
    id: 'starter-17',
    imageUrl: '/images/streetsnap/snap-17.webp',
    caption: 'Pastel half-timbered houses mirroring into a quiet canal',
    category: 'viewpoint',
    hint: 'Storybook Alsace town in northeastern France.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['Colmar, France', 'Bruges, Belgium', 'Ghent, Belgium', 'Salzburg, Austria'],
    correctOptionIndex: 0,
    lat: 48.0794,
    lng: 7.3585,
    privacyRadiusMeters: 500,
    likesCount: 41,
    correctCount: 23,
    wrongCount: 11,
    playsCount: 34,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-17T10:00:00.000Z',
  },
  {
    id: 'starter-18',
    imageUrl: '/images/streetsnap/snap-18.webp',
    caption: 'Lanterns, carpets, and arches inside a historic market street',
    category: 'landmark',
    hint: 'Bridges Europe and Asia across the Bosphorus Strait.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 41.0107,
    lng: 28.9681,
    privacyRadiusMeters: 500,
    likesCount: 36,
    correctCount: 25,
    wrongCount: 9,
    playsCount: 34,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-18T10:00:00.000Z',
  },
  {
    id: 'starter-19',
    imageUrl: '/images/streetsnap/snap-19.webp',
    caption: 'Wooden lakeside pier looking out toward alpine peaks',
    category: 'viewpoint',
    hint: 'Adventure capital on New Zealand’s South Island.',
    hintCost: 15,
    guessMode: 'quiz',
    quizOptions: ['Queenstown, New Zealand', 'Banff, Canada', 'Interlaken, Switzerland', 'Bariloche, Argentina'],
    correctOptionIndex: 0,
    lat: -45.0312,
    lng: 168.6626,
    privacyRadiusMeters: 500,
    likesCount: 43,
    correctCount: 27,
    wrongCount: 10,
    playsCount: 37,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-19T10:00:00.000Z',
  },
  {
    id: 'starter-20',
    imageUrl: '/images/streetsnap/snap-20.webp',
    caption: 'Bright colonial balconies overflowing with bougainvillea',
    category: 'street-corner',
    hint: 'Historic walled Caribbean city on Colombia’s northern coast.',
    hintCost: 15,
    guessMode: 'map',
    quizOptions: null,
    correctOptionIndex: null,
    lat: 10.4236,
    lng: -75.5494,
    privacyRadiusMeters: 500,
    likesCount: 38,
    correctCount: 16,
    wrongCount: 15,
    playsCount: 31,
    status: 'approved',
    isStarter: true,
    createdAt: '2026-12-20T10:00:00.000Z',
  },
];

export function stripAnswerFields(snap) {
  const {
    correctOptionIndex,
    lat,
    lng,
    deleteTokenHash,
    ipHash,
    authorName,
    ...safe
  } = snap;
  return {
    ...safe,
    correctCount: Number(safe.correctCount || 0),
    wrongCount: Number(safe.wrongCount || 0),
    likesCount: Number(safe.likesCount || 0),
  };
}
